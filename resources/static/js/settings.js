(function () {
  'use strict';

  function initSettingsPage() {
    document.querySelectorAll('.js-settings-form').forEach(form => {
      form.addEventListener('submit', () => {
        const btn = form.querySelector('button[type="submit"]');
        if (btn) {
          btn.disabled = true;
          btn.textContent = btn.getAttribute('data-loading-text') || 'Saving...';
        }
      });
    });

    const deleteForm = document.getElementById('delete-account-form');
    if (deleteForm) {
      deleteForm.addEventListener('submit', e => {
        if (deleteForm.dataset.swalConfirmed === 'true') return;
        const confirmInput = document.getElementById('delete-confirm-text');
        if (confirmInput && confirmInput.value.trim() === 'DELETE') {
          e.preventDefault();
          const proceed = () => {
            const btn = document.getElementById('delete-account-submit-btn');
            if (btn) {
              btn.disabled = true;
              btn.textContent = 'Deleting...';
            }
            deleteForm.dataset.swalConfirmed = 'true';
            HTMLFormElement.prototype.submit.call(deleteForm);
          };

          if (window.FCAlert) {
            window.FCAlert.confirm({
              title: 'Permanently delete account?',
              text: 'Your account will be permanently anonymized and deactivated. You will be signed out immediately.',
              icon: 'error',
              confirmText: 'Delete permanently',
              cancelText: 'Keep account',
              confirmDanger: true
            }).then(ok => { if (ok) proceed(); });
          } else if (window.confirm('Are you sure you want to permanently anonymize and deactivate your account? You will be signed out immediately.')) {
            proceed();
          }
        }
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSettingsPage);
  } else {
    initSettingsPage();
  }
})();
