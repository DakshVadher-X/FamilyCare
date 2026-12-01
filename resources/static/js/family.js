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

  function initFamilyPage() {
    const modal = document.getElementById('family-modal');
    const form = document.getElementById('family-member-form');
    const titleEl = document.getElementById('family-modal-title');
    const submitBtn = document.getElementById('family-submit-btn');

    const fullNameInput = document.getElementById('member-full-name');
    const relInput = document.getElementById('member-relationship');
    const dobInput = document.getElementById('member-dob');
    const bloodInput = document.getElementById('member-blood-type');
    const allergiesInput = document.getElementById('member-allergies');
    const conditionsInput = document.getElementById('member-conditions');

    const deleteModal = document.getElementById('family-delete-modal');
    const deleteForm = document.getElementById('family-delete-form');
    const deleteNameEl = document.getElementById('family-delete-name');
    const deleteLinkedNoteEl = document.getElementById('family-delete-linked-note');
    const deleteCancelBtn = document.getElementById('family-delete-cancel-btn');

    if (!modal || !form) return;

    let lastFocused = null;
    const createUrl = modal.getAttribute('data-create-url') || '/app/family';

    function clearErrors() {
      form.querySelectorAll('.field-error').forEach(el => el.remove());
      form.querySelectorAll('.is-invalid').forEach(el => {
        el.classList.remove('is-invalid');
        el.removeAttribute('aria-invalid');
      });
    }

    function openAddModal(trigger) {
      lastFocused = trigger || document.activeElement;
      clearErrors();
      form.setAttribute('action', createUrl);
      titleEl.textContent = 'Add family member';
      if (submitBtn) submitBtn.textContent = 'Save member';
      fullNameInput.value = '';
      relInput.value = '';
      dobInput.value = '';
      bloodInput.value = 'Unknown';
      allergiesInput.value = '';
      conditionsInput.value = '';
      openModal(modal, fullNameInput);
    }

    function openEditModal(btn) {
      lastFocused = btn;
      clearErrors();
      form.setAttribute('action', btn.getAttribute('data-update-url'));
      titleEl.textContent = 'Edit family member';
      if (submitBtn) submitBtn.textContent = 'Save changes';
      fullNameInput.value = btn.getAttribute('data-full-name') || '';
      relInput.value = btn.getAttribute('data-relationship') || '';
      dobInput.value = btn.getAttribute('data-dob') || '';
      bloodInput.value = btn.getAttribute('data-blood-type') || 'Unknown';
      allergiesInput.value = btn.getAttribute('data-allergies') || '';
      conditionsInput.value = btn.getAttribute('data-conditions') || '';
      openModal(modal, fullNameInput);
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

    const addBtn = document.getElementById('open-add-member-btn');
    if (addBtn) {
      addBtn.addEventListener('click', () => openAddModal(addBtn));
    }
    document.querySelectorAll('.btn-open-add-member').forEach(btn => {
      btn.addEventListener('click', () => openAddModal(btn));
    });

    document.querySelectorAll('.btn-edit-member').forEach(btn => {
      btn.addEventListener('click', () => openEditModal(btn));
    });

    document.querySelectorAll('.btn-close-family-modal').forEach(btn => {
      btn.addEventListener('click', () => closeModal(modal));
    });

    modal.addEventListener('click', e => {
      if (e.target === modal) closeModal(modal);
    });
    modal.addEventListener('keydown', e => trapFocus(modal, e));

    if (deleteModal && deleteForm) {
      document.querySelectorAll('.btn-delete-member').forEach(btn => {
        btn.addEventListener('click', () => {
          lastFocused = btn;
          deleteForm.setAttribute('action', btn.getAttribute('data-delete-url'));
          deleteNameEl.textContent = btn.getAttribute('data-member-name') || 'this member';
          const medCount = parseInt(btn.getAttribute('data-med-count') || '0', 10);
          const apptCount = parseInt(btn.getAttribute('data-appt-count') || '0', 10);
          const vitalCount = parseInt(btn.getAttribute('data-vital-count') || '0', 10);
          if (medCount + apptCount + vitalCount > 0) {
            deleteLinkedNoteEl.style.display = 'block';
            deleteLinkedNoteEl.textContent = `Note: This profile currently has ${medCount} medicine(s), ${apptCount} appointment(s), and ${vitalCount} vital reading(s) linked.`;
          } else {
            deleteLinkedNoteEl.style.display = 'none';
            deleteLinkedNoteEl.textContent = '';
          }
          openModal(deleteModal, deleteCancelBtn);
        });
      });

      document.querySelectorAll('.btn-close-delete-modal').forEach(btn => {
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

    if (modal.getAttribute('data-open-on-load') === 'true') {
      openModal(modal, fullNameInput);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initFamilyPage);
  } else {
    initFamilyPage();
  }
})();
