(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    const form = document.getElementById('portal-settings-form');
    const familyToggle = document.getElementById('family-enabled-toggle');
    const staffToggle = document.getElementById('staff-enabled-toggle');
    const familyChip = document.getElementById('family-status-chip');
    const staffChip = document.getElementById('staff-status-chip');
    const openBothBtn = document.getElementById('open-both-btn');
    const closeBothBtn = document.getElementById('close-both-btn');

    if (!form || !familyToggle || !staffToggle) return;

    const initialFamily = form.getAttribute('data-initial-family') === 'true';
    const initialStaff = form.getAttribute('data-initial-staff') === 'true';

    function updateChip(toggle, chip) {
      if (!chip) return;
      const isOn = !!toggle.checked;
      chip.textContent = isOn ? 'ON' : 'OFF';
      chip.classList.toggle('badge-active', isOn);
      chip.classList.toggle('badge-priority-low', !isOn);
    }

    familyToggle.addEventListener('change', function () {
      updateChip(familyToggle, familyChip);
    });

    staffToggle.addEventListener('change', function () {
      updateChip(staffToggle, staffChip);
    });

    if (openBothBtn) {
      openBothBtn.addEventListener('click', function () {
        familyToggle.checked = true;
        staffToggle.checked = true;
        updateChip(familyToggle, familyChip);
        updateChip(staffToggle, staffChip);
      });
    }

    if (closeBothBtn) {
      closeBothBtn.addEventListener('click', function () {
        familyToggle.checked = false;
        staffToggle.checked = false;
        updateChip(familyToggle, familyChip);
        updateChip(staffToggle, staffChip);
      });
    }

    form.addEventListener('submit', function (e) {
      if (form.dataset.swalConfirmed === 'true') return;
      const turningOff = (initialFamily && !familyToggle.checked)
        || (initialStaff && !staffToggle.checked);
      if (turningOff) {
        e.preventDefault();
        if (window.FCAlert) {
          window.FCAlert.confirm({
            title: 'Disable portal access?',
            text: 'Active family or staff sessions in disabled portals will be signed out on their next click.',
            icon: 'warning',
            confirmText: 'Apply changes',
            confirmDanger: true
          }).then(function (ok) {
            if (ok) {
              form.dataset.swalConfirmed = 'true';
              HTMLFormElement.prototype.submit.call(form);
            }
          });
        } else if (window.confirm('Family users will be signed out on their next click.')) {
          form.dataset.swalConfirmed = 'true';
          HTMLFormElement.prototype.submit.call(form);
        }
      }
    });
  });
})();
