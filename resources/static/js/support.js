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
        btn.textContent = btn.getAttribute('data-loading-text') || 'Submitting...';
      }
    });
  }

  function initSupportPage() {
    const modal = document.getElementById('ticket-modal');
    const form = document.getElementById('ticket-form');
    const subjectInput = document.getElementById('ticket-subject');
    let lastFocused = null;

    if (modal && form) {
      function openModal(trigger) {
        lastFocused = trigger || document.activeElement;
        modal.classList.add('is-open');
        modal.setAttribute('aria-hidden', 'false');
        if (subjectInput) subjectInput.focus();
      }

      function closeModal() {
        modal.classList.remove('is-open');
        modal.setAttribute('aria-hidden', 'true');
        if (lastFocused && typeof lastFocused.focus === 'function') {
          lastFocused.focus();
        }
      }

      const newBtn = document.getElementById('open-new-ticket-btn');
      if (newBtn) newBtn.addEventListener('click', () => openModal(newBtn));
      document.querySelectorAll('.btn-open-new-ticket').forEach(btn => {
        btn.addEventListener('click', () => openModal(btn));
      });
      document.querySelectorAll('.btn-close-ticket-modal').forEach(btn => {
        btn.addEventListener('click', closeModal);
      });
      modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
      modal.addEventListener('keydown', e => trapFocus(modal, e));
      document.addEventListener('keydown', e => {
        if (e.key === 'Escape' && modal.classList.contains('is-open')) closeModal();
      });

      applyLoadingState(form);
      if (modal.getAttribute('data-open-on-load') === 'true') {
        openModal(newBtn);
      }
    }

    document.querySelectorAll('.js-loading-form').forEach(applyLoadingState);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSupportPage);
  } else {
    initSupportPage();
  }
})();
