(function () {
  'use strict';

  function trapFocus(modal, e) {
    if (e.key !== 'Tab') return;
    const focusables = modal.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])');
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  function applyLoadingState(form) {
    if (!form) return;
    form.addEventListener('submit', function () {
      const btn = form.querySelector('button[type="submit"]');
      if (btn) {
        btn.disabled = true;
        btn.textContent = btn.getAttribute('data-loading-text') || 'Saving...';
      }
    });
  }

  function initLiveLowStockSync() {
    document.querySelectorAll('.med-stock-count').forEach(stockEl => {
      const observer = new MutationObserver(() => {
        const threshold = parseInt(stockEl.getAttribute('data-low-threshold') || '5', 10);
        const match = (stockEl.textContent || '').match(/\d+/);
        if (!match) return;
        const count = parseInt(match[0], 10);
        const isLow = count <= threshold;
        stockEl.classList.toggle('low-stock', isLow);
        const badgesRow = stockEl.closest('.med-badges-row');
        if (!badgesRow) return;
        let lowBadge = badgesRow.querySelector('.med-low-badge');
        if (isLow && !lowBadge) {
          lowBadge = document.createElement('span');
          lowBadge.className = 'med-tag low-stock med-low-badge';
          lowBadge.textContent = 'Low stock';
          badgesRow.appendChild(lowBadge);
        } else if (!isLow && lowBadge) {
          lowBadge.remove();
        }
      });
      observer.observe(stockEl, { childList: true, characterData: true, subtree: true });
    });
  }

  function initMedicinesPage() {
    const modal = document.getElementById('medicine-modal');
    const form = document.getElementById('medicine-form');
    const titleEl = document.getElementById('medicine-modal-title');
    const submitBtn = document.getElementById('medicine-submit-btn');

    const memberInput = document.getElementById('med-family-member');
    const nameInput = document.getElementById('med-name');
    const dosageInput = document.getElementById('med-dosage');
    const timeInput = document.getElementById('med-time-of-day');
    const stockInput = document.getElementById('med-stock-count');
    const thresholdInput = document.getElementById('med-low-threshold');

    const deleteModal = document.getElementById('medicine-delete-modal');
    const deleteForm = document.getElementById('medicine-delete-form');
    const deleteNameEl = document.getElementById('medicine-delete-name');
    const deleteHistoryNoteEl = document.getElementById('medicine-delete-history-note');
    const deleteCancelBtn = document.getElementById('medicine-delete-cancel-btn');

    if (!modal || !form) return;

    let lastFocused = null;
    const createUrl = modal.getAttribute('data-create-url') || '/app/medicines';

    function clearErrors() {
      form.querySelectorAll('.field-error').forEach(el => el.remove());
      form.querySelectorAll('.is-invalid').forEach(el => {
        el.classList.remove('is-invalid');
        el.removeAttribute('aria-invalid');
      });
    }

    function openModal(targetModal, focusTarget) {
      targetModal.classList.add('is-open');
      targetModal.setAttribute('aria-hidden', 'false');
      if (focusTarget) focusTarget.focus();
    }

    function closeModal(targetModal) {
      targetModal.classList.remove('is-open');
      targetModal.setAttribute('aria-hidden', 'true');
      if (lastFocused && typeof lastFocused.focus === 'function') {
        lastFocused.focus();
      }
    }

    function openAddModal(trigger) {
      lastFocused = trigger || document.activeElement;
      clearErrors();
      form.setAttribute('action', createUrl);
      titleEl.textContent = 'Add medicine';
      if (submitBtn) submitBtn.textContent = 'Save medicine';
      const filterMember = document.getElementById('filter-member-id');
      memberInput.value = filterMember && filterMember.value ? filterMember.value : '';
      nameInput.value = '';
      dosageInput.value = '';
      timeInput.value = '08:00 AM';
      stockInput.value = '0';
      thresholdInput.value = '5';
      openModal(modal, nameInput);
    }

    function openEditModal(btn) {
      lastFocused = btn;
      clearErrors();
      form.setAttribute('action', btn.getAttribute('data-update-url'));
      titleEl.textContent = 'Edit medicine';
      if (submitBtn) submitBtn.textContent = 'Save changes';
      memberInput.value = btn.getAttribute('data-member-id') || '';
      nameInput.value = btn.getAttribute('data-name') || '';
      dosageInput.value = btn.getAttribute('data-dosage') || '';
      timeInput.value = btn.getAttribute('data-time-of-day') || '08:00 AM';
      stockInput.value = btn.getAttribute('data-stock-count') || '0';
      thresholdInput.value = btn.getAttribute('data-low-threshold') || '5';
      openModal(modal, nameInput);
    }

    const addBtn = document.getElementById('open-add-medicine-btn');
    if (addBtn) {
      addBtn.addEventListener('click', () => openAddModal(addBtn));
    }
    document.querySelectorAll('.btn-open-add-medicine').forEach(btn => {
      btn.addEventListener('click', () => openAddModal(btn));
    });

    document.querySelectorAll('.btn-edit-medicine').forEach(btn => {
      btn.addEventListener('click', () => openEditModal(btn));
    });

    document.querySelectorAll('.btn-close-medicine-modal').forEach(btn => {
      btn.addEventListener('click', () => closeModal(modal));
    });

    modal.addEventListener('click', e => {
      if (e.target === modal) closeModal(modal);
    });
    modal.addEventListener('keydown', e => trapFocus(modal, e));

    if (deleteModal && deleteForm) {
      document.querySelectorAll('.btn-delete-medicine').forEach(btn => {
        btn.addEventListener('click', () => {
          lastFocused = btn;
          deleteForm.setAttribute('action', btn.getAttribute('data-delete-url'));
          deleteNameEl.textContent = btn.getAttribute('data-med-name') || 'this medicine';
          const historyCount = parseInt(btn.getAttribute('data-history-count') || '0', 10);
          if (historyCount > 0) {
            deleteHistoryNoteEl.textContent = `This medicine has ${historyCount} logged dose(s). To preserve dose history, it will be deactivated instead of permanently deleted.`;
          } else {
            deleteHistoryNoteEl.textContent = 'This medicine has no logged dose history and will be permanently deleted.';
          }
          openModal(deleteModal, deleteCancelBtn);
        });
      });

      document.querySelectorAll('.btn-close-med-delete-modal').forEach(btn => {
        btn.addEventListener('click', () => closeModal(deleteModal));
      });
      deleteModal.addEventListener('click', e => {
        if (e.target === deleteModal) closeModal(deleteModal);
      });
      deleteModal.addEventListener('keydown', e => trapFocus(deleteModal, e));
    }

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        if (modal.classList.contains('is-open')) closeModal(modal);
        if (deleteModal && deleteModal.classList.contains('is-open')) closeModal(deleteModal);
      }
    });

    applyLoadingState(form);
    applyLoadingState(deleteForm);
    document.querySelectorAll('.js-loading-form').forEach(applyLoadingState);
    initLiveLowStockSync();

    if (modal.getAttribute('data-open-on-load') === 'true') {
      openModal(modal, nameInput);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initMedicinesPage);
  } else {
    initMedicinesPage();
  }
})();
