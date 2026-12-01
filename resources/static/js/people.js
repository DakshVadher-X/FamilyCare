(function () {
  'use strict';

  function bindModal(modalId, closeSelector) {
    const modal = document.getElementById(modalId);
    if (!modal) return null;

    let lastTrigger = null;

    function open(triggerEl) {
      lastTrigger = triggerEl || document.activeElement;
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      const focusTarget = modal.querySelector('select, textarea, input[type="text"], button');
      if (focusTarget) {
        setTimeout(() => focusTarget.focus(), 40);
      }
    }

    function close() {
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      if (lastTrigger && typeof lastTrigger.focus === 'function') {
        lastTrigger.focus();
      }
    }

    modal.querySelectorAll(closeSelector).forEach((btn) => {
      btn.addEventListener('click', close);
    });

    modal.addEventListener('click', (e) => {
      if (e.target === modal) close();
    });

    return { modal, open, close };
  }

  document.addEventListener('DOMContentLoaded', () => {
    const roleModalCtrl = bindModal('change-role-modal', '.btn-close-role-modal');
    const removeModalCtrl = bindModal('remove-member-modal', '.btn-close-remove-modal');

    // Change Role modal open
    if (roleModalCtrl) {
      const form = document.getElementById('change-role-form');
      const nameSpan = document.getElementById('role-member-name');
      const roleSelect = document.getElementById('role-select');
      const reasonInput = document.getElementById('role-reason');
      const confirmCheck = document.getElementById('role-confirmed');

      document.querySelectorAll('.btn-open-role-modal').forEach((btn) => {
        btn.addEventListener('click', () => {
          form.action = btn.getAttribute('data-action-url');
          if (nameSpan) nameSpan.textContent = btn.getAttribute('data-member-name') || 'this account';
          if (roleSelect) roleSelect.value = btn.getAttribute('data-current-role') || 'FAMILY_MEMBER';
          if (reasonInput) reasonInput.value = '';
          if (confirmCheck) confirmCheck.checked = false;
          roleModalCtrl.open(btn);
        });
      });
    }

    // Remove Member modal open
    if (removeModalCtrl) {
      const form = document.getElementById('remove-member-form');
      const nameSpan = document.getElementById('remove-member-name');
      const reasonInput = document.getElementById('remove-reason');
      const confirmCheck = document.getElementById('remove-confirmed');

      document.querySelectorAll('.btn-open-remove-modal').forEach((btn) => {
        btn.addEventListener('click', () => {
          form.action = btn.getAttribute('data-action-url');
          if (nameSpan) nameSpan.textContent = btn.getAttribute('data-member-name') || 'this member';
          if (reasonInput) reasonInput.value = '';
          if (confirmCheck) confirmCheck.checked = false;
          removeModalCtrl.open(btn);
        });
      });
    }

    // Confirm revoke forms (SweetAlert dialog)
    document.querySelectorAll('.revoke-invite-form').forEach((form) => {
      form.addEventListener('submit', (e) => {
        if (form.dataset.swalConfirmed === 'true') return;
        e.preventDefault();
        const email = form.getAttribute('data-invite-email') || 'this user';
        if (window.FCAlert) {
          window.FCAlert.confirm({
            title: 'Revoke invitation?',
            text: 'Revoke the pending household invitation for ' + email + '?',
            icon: 'warning',
            confirmText: 'Revoke invite',
            confirmDanger: true
          }).then((ok) => {
            if (ok) {
              form.dataset.swalConfirmed = 'true';
              HTMLFormElement.prototype.submit.call(form);
            }
          });
        } else if (window.confirm('Revoke pending invitation for ' + email + '?')) {
          form.dataset.swalConfirmed = 'true';
          HTMLFormElement.prototype.submit.call(form);
        }
      });
    });

    // Copy invite link helper
    const copyBtn = document.getElementById('copy-invite-link-btn');
    const linkInput = document.getElementById('new-invite-url');
    if (copyBtn && linkInput) {
      copyBtn.addEventListener('click', async () => {
        const fullUrl = linkInput.value.startsWith('http')
          ? linkInput.value
          : window.location.origin + linkInput.value;
        try {
          await navigator.clipboard.writeText(fullUrl);
          copyBtn.textContent = 'Copied';
          if (window.FCAlert) window.FCAlert.toast('Invite link copied to clipboard', 'success');
          setTimeout(() => { copyBtn.textContent = 'Copy link'; }, 2000);
        } catch (err) {
          linkInput.select();
        }
      });
    }

    // Loading state on form submission
    document.querySelectorAll('.people-action-form').forEach((form) => {
      form.addEventListener('submit', () => {
        const btn = form.querySelector('button[type="submit"]');
        if (btn && !btn.disabled) {
          btn.disabled = true;
        }
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (roleModalCtrl && roleModalCtrl.modal.classList.contains('is-open')) roleModalCtrl.close();
        if (removeModalCtrl && removeModalCtrl.modal.classList.contains('is-open')) removeModalCtrl.close();
      }
    });
  });
})();
