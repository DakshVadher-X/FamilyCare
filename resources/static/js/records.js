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

  function initRecordsPage() {
    const modal = document.getElementById('record-modal');
    const form = document.getElementById('record-form');
    const titleEl = document.getElementById('record-modal-title');
    const submitBtn = document.getElementById('record-submit-btn');

    const recTitleInput = document.getElementById('rec-title');
    const recMemberInput = document.getElementById('rec-member');
    const recTypeInput = document.getElementById('rec-type');
    const recDateInput = document.getElementById('rec-date');
    const recFacilityInput = document.getElementById('rec-facility');
    const recNotesInput = document.getElementById('rec-notes');
    const recFileInput = document.getElementById('rec-file');

    const deleteModal = document.getElementById('record-delete-modal');
    const deleteForm = document.getElementById('record-delete-form');
    const deleteNameEl = document.getElementById('record-delete-name');
    const deleteCancelBtn = document.getElementById('record-delete-cancel-btn');

    if (!modal || !form) return;

    let lastFocused = null;
    const createUrl = modal.getAttribute('data-create-url') || '/app/records';
    const todayIso = modal.getAttribute('data-today-iso') || '';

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
      titleEl.textContent = 'Add health record';
      if (submitBtn) submitBtn.textContent = 'Save record';
      const filterMember = document.getElementById('rec-filter-member');
      recMemberInput.value = filterMember && filterMember.value ? filterMember.value : '';
      recTitleInput.value = '';
      recTypeInput.value = 'LAB_REPORT';
      recDateInput.value = todayIso;
      recFacilityInput.value = '';
      recNotesInput.value = '';
      if (recFileInput) recFileInput.value = '';
      openModal(modal, recTitleInput);
    }

    function openEditModal(btn) {
      lastFocused = btn;
      clearErrors();
      form.setAttribute('action', btn.getAttribute('data-update-url'));
      titleEl.textContent = 'Edit health record';
      if (submitBtn) submitBtn.textContent = 'Save changes';
      recMemberInput.value = btn.getAttribute('data-member-id') || '';
      recTitleInput.value = btn.getAttribute('data-title') || '';
      recTypeInput.value = btn.getAttribute('data-type') || 'OTHER';
      recDateInput.value = btn.getAttribute('data-date') || todayIso;
      recFacilityInput.value = btn.getAttribute('data-facility') || '';
      recNotesInput.value = btn.getAttribute('data-notes') || '';
      if (recFileInput) recFileInput.value = '';
      openModal(modal, recTitleInput);
    }

    const addBtn = document.getElementById('open-add-record-btn');
    if (addBtn) addBtn.addEventListener('click', () => openAddModal(addBtn));
    document.querySelectorAll('.btn-open-add-record').forEach(btn => {
      btn.addEventListener('click', () => openAddModal(btn));
    });
    document.querySelectorAll('.btn-edit-record').forEach(btn => {
      btn.addEventListener('click', () => openEditModal(btn));
    });
    document.querySelectorAll('.btn-close-record-modal').forEach(btn => {
      btn.addEventListener('click', () => closeModal(modal));
    });

    modal.addEventListener('click', e => { if (e.target === modal) closeModal(modal); });
    modal.addEventListener('keydown', e => trapFocus(modal, e));

    if (deleteModal && deleteForm) {
      document.querySelectorAll('.btn-delete-record').forEach(btn => {
        btn.addEventListener('click', () => {
          lastFocused = btn;
          deleteForm.setAttribute('action', btn.getAttribute('data-delete-url'));
          deleteNameEl.textContent = btn.getAttribute('data-record-title') || 'this record';
          openModal(deleteModal, deleteCancelBtn);
        });
      });
      document.querySelectorAll('.btn-close-rec-delete-modal').forEach(btn => {
        btn.addEventListener('click', () => closeModal(deleteModal));
      });
      deleteModal.addEventListener('click', e => { if (e.target === deleteModal) closeModal(deleteModal); });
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

    if (modal.getAttribute('data-open-on-load') === 'true') {
      openModal(modal, recTitleInput);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initRecordsPage);
  } else {
    initRecordsPage();
  }
})();
