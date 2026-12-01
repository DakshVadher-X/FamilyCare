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

  function initEmergencyPage() {
    const contactModal = document.getElementById('contact-modal');
    const contactForm = document.getElementById('contact-form');
    const contactTitle = document.getElementById('contact-modal-title');
    const contactSubmitBtn = document.getElementById('contact-submit-btn');

    const nameInput = document.getElementById('contact-name');
    const phoneInput = document.getElementById('contact-phone');
    const relInput = document.getElementById('contact-relationship');
    const prioInput = document.getElementById('contact-priority');

    const deleteModal = document.getElementById('contact-delete-modal');
    const deleteForm = document.getElementById('contact-delete-form');
    const deleteName = document.getElementById('contact-delete-name');
    const deleteCancelBtn = document.getElementById('contact-delete-cancel-btn');

    const sosCancelModal = document.getElementById('sos-cancel-confirm-modal');
    const sosCancelForm = document.getElementById('sos-cancel-event-form');
    const sosCancelLabel = document.getElementById('sos-cancel-event-label');
    const sosCancelBackBtn = document.getElementById('sos-cancel-back-btn');

    let lastFocused = null;

    function openModal(modal, focusTarget) {
      if (!modal) return;
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      if (focusTarget) focusTarget.focus();
    }

    function closeModal(modal) {
      if (!modal) return;
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      if (lastFocused && typeof lastFocused.focus === 'function') {
        lastFocused.focus();
      }
    }

    if (contactModal && contactForm) {
      const createUrl = contactModal.getAttribute('data-create-url') || '/app/emergency/contacts';

      function clearErrors() {
        contactForm.querySelectorAll('.field-error').forEach(el => el.remove());
        contactForm.querySelectorAll('.is-invalid').forEach(el => {
          el.classList.remove('is-invalid');
          el.removeAttribute('aria-invalid');
        });
      }

      function openAddContact(trigger) {
        lastFocused = trigger || document.activeElement;
        clearErrors();
        contactForm.setAttribute('action', createUrl);
        contactTitle.textContent = 'Add emergency contact';
        if (contactSubmitBtn) contactSubmitBtn.textContent = 'Save contact';
        nameInput.value = '';
        phoneInput.value = '';
        relInput.value = 'Spouse';
        prioInput.value = '1';
        openModal(contactModal, nameInput);
      }

      function openEditContact(btn) {
        lastFocused = btn;
        clearErrors();
        contactForm.setAttribute('action', btn.getAttribute('data-update-url'));
        contactTitle.textContent = 'Edit emergency contact';
        if (contactSubmitBtn) contactSubmitBtn.textContent = 'Save changes';
        nameInput.value = btn.getAttribute('data-name') || '';
        phoneInput.value = btn.getAttribute('data-phone') || '';
        relInput.value = btn.getAttribute('data-relationship') || 'Spouse';
        prioInput.value = btn.getAttribute('data-priority') || '1';
        openModal(contactModal, nameInput);
      }

      const addBtn = document.getElementById('open-add-contact-btn');
      if (addBtn) addBtn.addEventListener('click', () => openAddContact(addBtn));
      document.querySelectorAll('.btn-open-add-contact').forEach(btn => {
        btn.addEventListener('click', () => openAddContact(btn));
      });
      document.querySelectorAll('.btn-edit-contact').forEach(btn => {
        btn.addEventListener('click', () => openEditContact(btn));
      });
      document.querySelectorAll('.btn-close-contact-modal').forEach(btn => {
        btn.addEventListener('click', () => closeModal(contactModal));
      });
      contactModal.addEventListener('click', e => { if (e.target === contactModal) closeModal(contactModal); });
      contactModal.addEventListener('keydown', e => trapFocus(contactModal, e));

      applyLoadingState(contactForm);
      if (contactModal.getAttribute('data-open-on-load') === 'true') {
        openModal(contactModal, nameInput);
      }
    }

    if (deleteModal && deleteForm) {
      document.querySelectorAll('.btn-delete-contact').forEach(btn => {
        btn.addEventListener('click', () => {
          lastFocused = btn;
          deleteForm.setAttribute('action', btn.getAttribute('data-delete-url'));
          deleteName.textContent = btn.getAttribute('data-contact-name') || 'this contact';
          openModal(deleteModal, deleteCancelBtn);
        });
      });
      document.querySelectorAll('.btn-close-contact-delete-modal').forEach(btn => {
        btn.addEventListener('click', () => closeModal(deleteModal));
      });
      deleteModal.addEventListener('click', e => { if (e.target === deleteModal) closeModal(deleteModal); });
      deleteModal.addEventListener('keydown', e => trapFocus(deleteModal, e));
      applyLoadingState(deleteForm);
    }

    if (sosCancelModal && sosCancelForm) {
      document.querySelectorAll('.btn-cancel-sos-event').forEach(btn => {
        btn.addEventListener('click', () => {
          lastFocused = btn;
          sosCancelForm.setAttribute('action', btn.getAttribute('data-cancel-url'));
          sosCancelLabel.textContent = '#' + (btn.getAttribute('data-event-id') || '');
          openModal(sosCancelModal, sosCancelBackBtn);
        });
      });
      document.querySelectorAll('.btn-close-sos-cancel-modal').forEach(btn => {
        btn.addEventListener('click', () => closeModal(sosCancelModal));
      });
      sosCancelModal.addEventListener('click', e => { if (e.target === sosCancelModal) closeModal(sosCancelModal); });
      sosCancelModal.addEventListener('keydown', e => trapFocus(sosCancelModal, e));
      applyLoadingState(sosCancelForm);
    }

    // Refresh emergency history when SOS modal closes after an alert was dispatched
    const layoutSosCancel = document.getElementById('cancel-sos-btn');
    const layoutSosTitle = document.getElementById('sos-modal-title');
    if (layoutSosCancel && layoutSosTitle) {
      layoutSosCancel.addEventListener('click', () => {
        if (layoutSosTitle.textContent === 'Alert recorded') {
          window.location.reload();
        }
      });
    }

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        if (contactModal && contactModal.classList.contains('is-open')) closeModal(contactModal);
        if (deleteModal && deleteModal.classList.contains('is-open')) closeModal(deleteModal);
        if (sosCancelModal && sosCancelModal.classList.contains('is-open')) closeModal(sosCancelModal);
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initEmergencyPage);
  } else {
    initEmergencyPage();
  }
})();
