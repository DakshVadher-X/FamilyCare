(function () {
  'use strict';

  function getCsrfHeaders() {
    const tokenMeta = document.querySelector('meta[name="_csrf"]');
    const headerMeta = document.querySelector('meta[name="_csrf_header"]');
    const headers = {
      Accept: 'application/json',
      'X-Requested-With': 'XMLHttpRequest'
    };
    if (tokenMeta && headerMeta && tokenMeta.content && headerMeta.content) {
      headers[headerMeta.content] = tokenMeta.content;
    }
    return headers;
  }

  function formatTime(isoStr) {
    if (!isoStr) return '';
    const d = new Date(isoStr);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  }

  function buildMessageNode(msg) {
    const article = document.createElement('article');
    article.className = 'chat-msg' + (msg.ownMessage ? ' chat-msg-own' : '');
    article.setAttribute('data-msg-id', String(msg.id));

    const header = document.createElement('div');
    header.className = 'chat-msg-header';

    const sender = document.createElement('span');
    sender.className = 'chat-msg-sender';
    sender.textContent = msg.senderName || 'Household member';

    const roleBadge = document.createElement('span');
    roleBadge.className = 'chat-role-badge';
    roleBadge.textContent = (msg.senderRole || 'MEMBER').replace('_', ' ');

    const time = document.createElement('span');
    time.className = 'chat-msg-time';
    time.textContent = formatTime(msg.createdAt);

    header.appendChild(sender);
    header.appendChild(roleBadge);
    header.appendChild(time);

    const body = document.createElement('p');
    body.className = 'chat-msg-body';
    // Strict plain text only; never innerHTML.
    body.textContent = msg.body || '';

    article.appendChild(header);
    article.appendChild(body);
    return article;
  }

  document.addEventListener('DOMContentLoaded', () => {
    const listEl = document.getElementById('chat-messages-list');
    const emptyEl = document.getElementById('chat-empty-state');
    const form = document.getElementById('chat-send-form');
    const input = document.getElementById('chat-body-input');
    const sendBtn = document.getElementById('chat-send-btn');
    const countEl = document.getElementById('chat-char-count');
    const errorEl = document.getElementById('chat-inline-error');
    const statusEl = document.getElementById('chat-poll-status');
    const pollUrl = listEl ? listEl.getAttribute('data-poll-url') : '/app/chat/messages';

    if (!listEl || !form || !input) return;

    let latestId = Number(listEl.getAttribute('data-latest-id') || '0') || 0;
    let polling = false;

    function scrollToBottom() {
      listEl.scrollTop = listEl.scrollHeight;
    }

    function showError(message) {
      if (!errorEl) return;
      errorEl.textContent = message;
      errorEl.hidden = false;
    }

    function clearError() {
      if (!errorEl) return;
      errorEl.textContent = '';
      errorEl.hidden = true;
    }

    function appendMessages(messages) {
      if (!Array.isArray(messages) || messages.length === 0) return;
      if (emptyEl) {
        emptyEl.hidden = true;
      }
      let added = false;
      messages.forEach((msg) => {
        if (!msg || msg.id == null) return;
        if (!listEl.querySelector('[data-msg-id="' + msg.id + '"]')) {
          listEl.appendChild(buildMessageNode(msg));
          added = true;
        }
        if (Number(msg.id) > latestId) {
          latestId = Number(msg.id);
        }
      });
      listEl.setAttribute('data-latest-id', String(latestId));
      if (added) {
        scrollToBottom();
      }
    }

    function clearSidebarUnreadBadge() {
      document.querySelectorAll('.nav-chat-unread').forEach((badge) => {
        badge.remove();
      });
    }

    async function pollNewMessages() {
      if (polling) return;
      polling = true;
      try {
        const url = latestId > 0
          ? pollUrl + '?after=' + encodeURIComponent(String(latestId))
          : pollUrl;
        const res = await fetch(url, {
          method: 'GET',
          headers: { Accept: 'application/json' },
          credentials: 'same-origin'
        });
        if (!res.ok) return;
        const data = await res.json();
        if (data && Array.isArray(data.messages) && data.messages.length > 0) {
          appendMessages(data.messages);
          clearSidebarUnreadBadge();
        }
        if (data && data.latestMessageId && Number(data.latestMessageId) > latestId) {
          latestId = Number(data.latestMessageId);
          listEl.setAttribute('data-latest-id', String(latestId));
        }
        if (statusEl) {
          statusEl.textContent = 'Connected • live updates every 5s';
        }
      } catch (err) {
        if (statusEl) {
          statusEl.textContent = 'Reconnecting...';
        }
      } finally {
        polling = false;
      }
    }

    function updateCounter() {
      if (countEl) {
        countEl.textContent = String(input.value.length) + ' / 1000';
      }
    }

    input.addEventListener('input', () => {
      updateCounter();
      clearError();
    });

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        form.requestSubmit();
      }
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      clearError();
      const text = input.value.trim();
      if (!text || text.length > 1000) {
        showError('Message must be between 1 and 1000 characters.');
        return;
      }

      if (sendBtn) {
        sendBtn.disabled = true;
        sendBtn.textContent = 'Sending...';
      }
      try {
        const headers = Object.assign({ 'Content-Type': 'application/json' }, getCsrfHeaders());
        const res = await fetch(form.action, {
          method: 'POST',
          headers,
          credentials: 'same-origin',
          body: JSON.stringify({ body: text })
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          showError(data.error || 'Could not send message.');
          return;
        }
        appendMessages([data]);
        input.value = '';
        updateCounter();
        clearSidebarUnreadBadge();
        input.focus();
      } catch (err) {
        showError('Unable to reach server. Please try again.');
      } finally {
        if (sendBtn) {
          sendBtn.disabled = false;
          sendBtn.textContent = 'Send';
        }
      }
    });

    updateCounter();
    scrollToBottom();
    clearSidebarUnreadBadge();
    window.pollNewMessages = pollNewMessages;
    window.setInterval(pollNewMessages, 5000);
  });
})();
