/**
 * FamilyCare - SweetAlert & Enhanced Toast Engine (sweet-alert.js)
 * Zero-dependency, WCAG-accessible, animated modal dialogs & toast notifications.
 */
(function () {
  'use strict';

  const ICON_TITLES = {
    success: 'Success',
    error: 'Action Needed',
    danger: 'Alert',
    warning: 'Please Check',
    info: 'Notice',
    question: 'Confirm Action'
  };

  function escapeHtml(str) {
    if (str == null) return '';
    return String(str).replace(/[&<>"']/g, function (m) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[m];
    });
  }

  function getSvgIcon(type, large) {
    const size = large ? 34 : 18;
    const strokeW = large ? 2.5 : 2.5;
    if (type === 'success') {
      return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + strokeW + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<polyline class="fc-swal-stroke-draw" points="20 6 9 17 4 12"></polyline></svg>';
    }
    if (type === 'error' || type === 'danger') {
      return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + strokeW + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<line class="fc-swal-stroke-draw" x1="18" y1="6" x2="6" y2="18"></line>' +
        '<line class="fc-swal-stroke-draw" x1="6" y1="6" x2="18" y2="18"></line></svg>';
    }
    if (type === 'warning') {
      return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + strokeW + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path>' +
        '<line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>';
    }
    if (type === 'question') {
      return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + strokeW + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<circle cx="12" cy="12" r="10"></circle>' +
        '<path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"></path>' +
        '<line x1="12" y1="17" x2="12.01" y2="17"></line></svg>';
    }
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + strokeW + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<circle cx="12" cy="12" r="10"></circle>' +
      '<line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>';
  }

  let activeBackdrop = null;

  function fire(rawOptions) {
    const opts = typeof rawOptions === 'string' ? { title: rawOptions } : (rawOptions || {});
    const icon = (opts.icon || 'info').toLowerCase();
    const normalizedIcon = icon === 'danger' ? 'error' : icon;
    const title = opts.title || ICON_TITLES[normalizedIcon] || 'Notice';
    const text = opts.text || '';
    const showCancel = Boolean(opts.showCancelButton || opts.showCancel);
    const confirmText = opts.confirmButtonText || opts.confirmText || 'OK';
    const cancelText = opts.cancelButtonText || opts.cancelText || 'Cancel';
    const confirmDanger = Boolean(opts.confirmDanger || normalizedIcon === 'error' || opts.confirmButtonColor === 'danger');

    if (activeBackdrop) {
      try { activeBackdrop.remove(); } catch (e) {}
      activeBackdrop = null;
    }

    const previousFocus = document.activeElement;

    return new Promise(function (resolve) {
      const backdrop = document.createElement('div');
      backdrop.className = 'fc-swal-backdrop';
      backdrop.setAttribute('role', 'alertdialog');
      backdrop.setAttribute('aria-modal', 'true');
      backdrop.setAttribute('aria-labelledby', 'fc-swal-title');
      if (text) backdrop.setAttribute('aria-describedby', 'fc-swal-desc');

      const confirmClass = confirmDanger ? 'btn btn-danger' : 'btn btn-primary';
      const cancelBtnHtml = showCancel
        ? '<button type="button" class="btn btn-secondary" data-swal-action="cancel">' + escapeHtml(cancelText) + '</button>'
        : '';

      backdrop.innerHTML =
        '<div class="fc-swal-dialog">' +
          '<div class="fc-swal-icon-ring ' + escapeHtml(normalizedIcon) + '">' +
            getSvgIcon(normalizedIcon, true) +
          '</div>' +
          '<h2 id="fc-swal-title" class="fc-swal-title">' + escapeHtml(title) + '</h2>' +
          (text ? '<p id="fc-swal-desc" class="fc-swal-text">' + escapeHtml(text) + '</p>' : '<div style="height:12px;"></div>') +
          '<div class="fc-swal-actions">' +
            cancelBtnHtml +
            '<button type="button" class="' + confirmClass + '" data-swal-action="confirm">' + escapeHtml(confirmText) + '</button>' +
          '</div>' +
        '</div>';

      document.body.appendChild(backdrop);
      activeBackdrop = backdrop;

      requestAnimationFrame(function () {
        backdrop.classList.add('is-visible');
      });

      const confirmBtn = backdrop.querySelector('[data-swal-action="confirm"]');
      const cancelBtn = backdrop.querySelector('[data-swal-action="cancel"]');
      const focusTarget = (confirmDanger && cancelBtn) ? cancelBtn : confirmBtn;
      if (focusTarget) setTimeout(function () { focusTarget.focus(); }, 20);

      let closed = false;
      function close(result) {
        if (closed) return;
        closed = true;
        document.removeEventListener('keydown', onKeyDown);
        backdrop.classList.remove('is-visible');
        setTimeout(function () {
          backdrop.remove();
          if (activeBackdrop === backdrop) activeBackdrop = null;
          if (previousFocus && typeof previousFocus.focus === 'function') {
            try { previousFocus.focus(); } catch (e) {}
          }
          resolve(result);
        }, 190);
      }

      function onKeyDown(e) {
        if (e.key === 'Escape') {
          e.preventDefault();
          close({ isConfirmed: false, isDismissed: true });
        } else if (e.key === 'Tab') {
          const btns = backdrop.querySelectorAll('button:not([disabled])');
          if (!btns.length) return;
          const first = btns[0];
          const last = btns[btns.length - 1];
          if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
          } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
      }

      document.addEventListener('keydown', onKeyDown);

      backdrop.addEventListener('click', function (e) {
        if (e.target === backdrop) {
          close({ isConfirmed: false, isDismissed: true });
        }
      });

      if (confirmBtn) {
        confirmBtn.addEventListener('click', function () {
          close({ isConfirmed: true, isDismissed: false });
        });
      }
      if (cancelBtn) {
        cancelBtn.addEventListener('click', function () {
          close({ isConfirmed: false, isDismissed: true });
        });
      }

      if (opts.timer && opts.timer > 0) {
        setTimeout(function () {
          close({ isConfirmed: false, isDismissed: true });
        }, opts.timer);
      }
    });
  }

  function confirmDialog(optionsOrText) {
    const opts = typeof optionsOrText === 'string'
      ? { title: 'Confirm action', text: optionsOrText }
      : (optionsOrText || {});
    return fire({
      title: opts.title || 'Are you sure?',
      text: opts.text || '',
      icon: opts.icon || (opts.confirmDanger ? 'warning' : 'question'),
      showCancel: true,
      confirmText: opts.confirmText || 'Yes, proceed',
      cancelText: opts.cancelText || 'Cancel',
      confirmDanger: Boolean(opts.confirmDanger)
    }).then(function (res) {
      return Boolean(res && res.isConfirmed);
    });
  }

  function toast(message, type, title) {
    if (!message) return;
    const normType = (type === 'danger' ? 'error' : (type || 'success')).toLowerCase();
    let container = document.getElementById('fc-toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'fc-toast-container';
      container.className = 'fc-toast-container';
      container.setAttribute('aria-live', 'polite');
      document.body.appendChild(container);
    }

    // Keep stack clean (max 4 visible toasts)
    while (container.children.length >= 4) {
      container.firstElementChild.remove();
    }

    const toastEl = document.createElement('div');
    toastEl.className = 'fc-toast fc-toast-' + normType;
    toastEl.setAttribute('role', 'status');

    const resolvedTitle = title || ICON_TITLES[normType] || 'Update';
    toastEl.innerHTML =
      '<div class="fc-toast-icon">' + getSvgIcon(normType, false) + '</div>' +
      '<div class="fc-toast-body">' +
        '<div class="fc-toast-title">' + escapeHtml(resolvedTitle) + '</div>' +
        '<div class="fc-toast-msg">' + escapeHtml(message) + '</div>' +
      '</div>' +
      '<button type="button" class="fc-toast-close" aria-label="Dismiss notification">&times;</button>' +
      '<div class="fc-toast-progress" aria-hidden="true"></div>';

    container.appendChild(toastEl);
    requestAnimationFrame(function () {
      toastEl.classList.add('is-visible');
    });

    let remaining = 4000;
    let startedAt = Date.now();
    let timerId = null;

    function dismiss() {
      if (timerId) clearTimeout(timerId);
      toastEl.classList.add('is-leaving');
      setTimeout(function () { toastEl.remove(); }, 230);
    }

    function startTimer() {
      startedAt = Date.now();
      timerId = setTimeout(dismiss, remaining);
    }

    toastEl.addEventListener('mouseenter', function () {
      if (timerId) clearTimeout(timerId);
      remaining = Math.max(400, remaining - (Date.now() - startedAt));
    });
    toastEl.addEventListener('mouseleave', startTimer);

    const closeBtn = toastEl.querySelector('.fc-toast-close');
    if (closeBtn) closeBtn.addEventListener('click', dismiss);

    startTimer();
  }

  function initDeclarativeHooks() {
    // 1. Declarative sweet-confirm forms ([data-confirm-message])
    document.querySelectorAll('form[data-confirm-message]').forEach(function (form) {
      if (form.dataset.swalBound === 'true') return;
      form.dataset.swalBound = 'true';

      form.addEventListener('submit', function (e) {
        if (form.dataset.swalConfirmed === 'true') {
          return;
        }
        e.preventDefault();
        const msg = form.getAttribute('data-confirm-message') || 'Proceed with this action?';
        const title = form.getAttribute('data-confirm-title') || 'Confirm action';
        const danger = form.getAttribute('data-confirm-danger') === 'true';
        const confirmLabel = form.getAttribute('data-confirm-btn') || 'Confirm';

        confirmDialog({
          title: title,
          text: msg,
          icon: danger ? 'warning' : 'question',
          confirmText: confirmLabel,
          confirmDanger: danger
        }).then(function (ok) {
          if (ok) {
            form.dataset.swalConfirmed = 'true';
            HTMLFormElement.prototype.submit.call(form);
          }
        });
      });
    });

    // 2. Enhance visible server-rendered flash banners with SweetAlert toast + close control
    const flashSelectors = [
      '.app-alert-success:not([hidden])',
      '.app-alert-danger:not([hidden])',
      '.app-alert-info:not([hidden])',
      '.admin-alert-success:not([hidden])',
      '.admin-alert-danger:not([hidden])'
    ];
    document.querySelectorAll(flashSelectors.join(',')).forEach(function (banner) {
      if (banner.hasAttribute('data-no-toast') || banner.closest('[aria-hidden="true"]')) return;
      const text = (banner.textContent || '').trim();
      if (!text) return;

      const isDanger = banner.classList.contains('app-alert-danger') || banner.classList.contains('admin-alert-danger');
      const isInfo = banner.classList.contains('app-alert-info');
      const type = isDanger ? 'error' : (isInfo ? 'info' : 'success');

      if (!banner.dataset.toastFired) {
        banner.dataset.toastFired = 'true';
        toast(text, type);
      }

      if (!banner.querySelector('.fc-flash-dismiss')) {
        banner.style.position = 'relative';
        banner.style.paddingRight = '38px';
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'fc-flash-dismiss';
        btn.setAttribute('aria-label', 'Dismiss alert');
        btn.innerHTML = '&times;';
        btn.style.cssText = 'position:absolute;right:10px;top:50%;transform:translateY(-50%);background:transparent;border:none;color:inherit;font-size:1.15rem;cursor:pointer;opacity:0.7;padding:2px 6px;border-radius:6px;';
        btn.addEventListener('click', function () {
          banner.style.transition = 'opacity 0.2s ease, transform 0.2s ease';
          banner.style.opacity = '0';
          banner.style.transform = 'translateY(-4px)';
          setTimeout(function () { banner.style.display = 'none'; }, 200);
        });
        banner.appendChild(btn);
      }
    });
  }

  window.FCAlert = {
    fire: fire,
    confirm: confirmDialog,
    toast: toast,
    success: function (title, text) { return fire({ title: title, text: text, icon: 'success' }); },
    error: function (title, text) { return fire({ title: title, text: text, icon: 'error' }); },
    warning: function (title, text) { return fire({ title: title, text: text, icon: 'warning' }); },
    info: function (title, text) { return fire({ title: title, text: text, icon: 'info' }); }
  };

  window.Swal = {
    fire: fire
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initDeclarativeHooks);
  } else {
    initDeclarativeHooks();
  }
})();
