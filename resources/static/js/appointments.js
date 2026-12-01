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

  function initAppointmentsPage() {
    const modal = document.getElementById('appointment-modal');
    const form = document.getElementById('appointment-form');
    const titleEl = document.getElementById('appointment-modal-title');
    const submitBtn = document.getElementById('appt-submit-btn');

    const memberInput = document.getElementById('appt-member');
    const statusInput = document.getElementById('appt-status');
    const doctorInput = document.getElementById('appt-doctor');
    const specialtyInput = document.getElementById('appt-specialty');
    const dtInput = document.getElementById('appt-datetime');
    const notesInput = document.getElementById('appt-notes');

    const deleteModal = document.getElementById('appointment-delete-modal');
    const deleteForm = document.getElementById('appointment-delete-form');
    const deleteNameEl = document.getElementById('appt-delete-name');
    const deleteCancelBtn = document.getElementById('appt-delete-cancel-btn');

    if (!modal || !form) return;

    let lastFocused = null;
    const createUrl = modal.getAttribute('data-create-url') || '/app/appointments';
    const defaultDt = modal.getAttribute('data-default-dt') || '';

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
      titleEl.textContent = 'Book appointment';
      if (submitBtn) submitBtn.textContent = 'Save appointment';
      const filterMember = document.getElementById('appt-filter-member');
      memberInput.value = filterMember && filterMember.value ? filterMember.value : '';
      statusInput.value = 'SCHEDULED';
      doctorInput.value = '';
      specialtyInput.value = '';
      dtInput.value = defaultDt;
      notesInput.value = '';
      openModal(modal, doctorInput);
    }

    function openEditModal(btn) {
      lastFocused = btn;
      clearErrors();
      form.setAttribute('action', btn.getAttribute('data-update-url'));
      titleEl.textContent = 'Edit appointment';
      if (submitBtn) submitBtn.textContent = 'Save changes';
      memberInput.value = btn.getAttribute('data-member-id') || '';
      statusInput.value = btn.getAttribute('data-status') || 'SCHEDULED';
      doctorInput.value = btn.getAttribute('data-doctor') || '';
      specialtyInput.value = btn.getAttribute('data-specialty') || '';
      dtInput.value = btn.getAttribute('data-datetime') || defaultDt;
      notesInput.value = btn.getAttribute('data-notes') || '';
      openModal(modal, doctorInput);
    }

    const addBtn = document.getElementById('open-book-appt-btn');
    if (addBtn) addBtn.addEventListener('click', () => openAddModal(addBtn));
    document.querySelectorAll('.btn-open-book-appt').forEach(btn => {
      btn.addEventListener('click', () => openAddModal(btn));
    });
    document.querySelectorAll('.btn-edit-appt').forEach(btn => {
      btn.addEventListener('click', () => openEditModal(btn));
    });
    document.querySelectorAll('.btn-close-appt-modal').forEach(btn => {
      btn.addEventListener('click', () => closeModal(modal));
    });

    modal.addEventListener('click', e => { if (e.target === modal) closeModal(modal); });
    modal.addEventListener('keydown', e => trapFocus(modal, e));

    if (deleteModal && deleteForm) {
      document.querySelectorAll('.btn-delete-appt').forEach(btn => {
        btn.addEventListener('click', () => {
          lastFocused = btn;
          deleteForm.setAttribute('action', btn.getAttribute('data-delete-url'));
          deleteNameEl.textContent = btn.getAttribute('data-appt-label') || 'this appointment';
          openModal(deleteModal, deleteCancelBtn);
        });
      });
      document.querySelectorAll('.btn-close-appt-delete-modal').forEach(btn => {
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
    document.querySelectorAll('.js-loading-form').forEach(applyLoadingState);

    if (modal.getAttribute('data-open-on-load') === 'true') {
      openModal(modal, doctorInput);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAppointmentsPage);
  } else {
    initAppointmentsPage();
  }
})();
