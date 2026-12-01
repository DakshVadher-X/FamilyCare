(function () {
  'use strict';

  const TYPE_CONFIG = {
    BP: { label: 'Systolic (mmHg)', unit: 'mmHg', min: 50, max: 300, showV2: true },
    GLUCOSE: { label: 'Glucose level (mg/dL)', unit: 'mg/dL', min: 20, max: 800, showV2: false },
    HEART_RATE: { label: 'Heart rate (bpm)', unit: 'bpm', min: 20, max: 250, showV2: false },
    SPO2: { label: 'Oxygen saturation (%)', unit: '%', min: 50, max: 100, showV2: false },
    WEIGHT: { label: 'Weight (kg)', unit: 'kg', min: 1, max: 400, showV2: false }
  };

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

  function initChartTabs() {
    const tabs = document.querySelectorAll('.vital-page-tab');
    const panels = document.querySelectorAll('.vital-page-panel');
    if (!tabs.length) return;

    function activateTab(tab) {
      tabs.forEach(t => {
        t.classList.remove('is-active');
        t.setAttribute('aria-selected', 'false');
      });
      panels.forEach(p => p.classList.remove('is-active'));
      tab.classList.add('is-active');
      tab.setAttribute('aria-selected', 'true');
      const targetId = tab.getAttribute('data-target');
      const panel = document.getElementById(targetId);
      if (panel) panel.classList.add('is-active');
    }

    tabs.forEach((tab, idx) => {
      tab.addEventListener('click', () => activateTab(tab));
      tab.addEventListener('keydown', e => {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          const next = tabs[(idx + 1) % tabs.length];
          next.focus();
          activateTab(next);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          const prev = tabs[(idx - 1 + tabs.length) % tabs.length];
          prev.focus();
          activateTab(prev);
        }
      });
    });
  }

  function initVitalsPage() {
    initChartTabs();

    const modal = document.getElementById('vital-modal');
    const form = document.getElementById('vital-form');
    const typeSelect = document.getElementById('vital-type');
    const v1Label = document.getElementById('vital-value1-label');
    const v1Input = document.getElementById('vital-value1');
    const v2Group = document.getElementById('vital-value2-group');
    const v2Input = document.getElementById('vital-value2');
    const recordedAtInput = document.getElementById('vital-recorded-at');

    const deleteModal = document.getElementById('vital-delete-modal');
    const deleteForm = document.getElementById('vital-delete-form');
    const deleteNameEl = document.getElementById('vital-delete-name');
    const deleteCancelBtn = document.getElementById('vital-delete-cancel-btn');

    if (!modal || !form || !typeSelect) return;

    let lastFocused = null;
    const nowIso = modal.getAttribute('data-now-iso') || '';

    function syncTypeFields() {
      const cfg = TYPE_CONFIG[typeSelect.value] || TYPE_CONFIG.BP;
      if (v1Label) v1Label.textContent = cfg.label;
      if (v1Input) {
        v1Input.min = String(cfg.min);
        v1Input.max = String(cfg.max);
      }
      if (v2Group && v2Input) {
        v2Group.classList.toggle('hidden-field', !cfg.showV2);
        v2Input.disabled = !cfg.showV2;
        v2Input.required = cfg.showV2;
        if (!cfg.showV2) v2Input.value = '';
      }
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

    function openLogModal(trigger) {
      lastFocused = trigger || document.activeElement;
      form.querySelectorAll('.field-error').forEach(el => el.remove());
      form.querySelectorAll('.is-invalid').forEach(el => {
        el.classList.remove('is-invalid');
        el.removeAttribute('aria-invalid');
      });
      if (recordedAtInput && !recordedAtInput.value && nowIso) {
        recordedAtInput.value = nowIso;
      }
      syncTypeFields();
      openModal(modal, typeSelect);
    }

    typeSelect.addEventListener('change', syncTypeFields);
    syncTypeFields();

    const addBtn = document.getElementById('open-log-vital-btn');
    if (addBtn) addBtn.addEventListener('click', () => openLogModal(addBtn));
    document.querySelectorAll('.btn-open-log-vital').forEach(btn => {
      btn.addEventListener('click', () => openLogModal(btn));
    });
    document.querySelectorAll('.btn-close-vital-modal').forEach(btn => {
      btn.addEventListener('click', () => closeModal(modal));
    });

    modal.addEventListener('click', e => { if (e.target === modal) closeModal(modal); });
    modal.addEventListener('keydown', e => trapFocus(modal, e));

    if (deleteModal && deleteForm) {
      document.querySelectorAll('.btn-delete-vital').forEach(btn => {
        btn.addEventListener('click', () => {
          lastFocused = btn;
          deleteForm.setAttribute('action', btn.getAttribute('data-delete-url'));
          deleteNameEl.textContent = btn.getAttribute('data-vital-label') || 'this reading';
          openModal(deleteModal, deleteCancelBtn);
        });
      });
      document.querySelectorAll('.btn-close-vital-delete-modal').forEach(btn => {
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
      openModal(modal, v1Input);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initVitalsPage);
  } else {
    initVitalsPage();
  }
})();
