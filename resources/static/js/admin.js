/**
 * FamilyCare - Admin Dashboard JavaScript
 * High-performance, zero-dependency inline SVG charts, interactive heatmaps,
 * gauge meters, SOS acknowledgment, and status management modals.
 */

document.addEventListener('DOMContentLoaded', function () {
  initPlatformDonutChart();
  initNewUsersStackedChart();
  initRetentionGauges();
  initLoginHeatmap();
  initFeatureUsageChart();
  initTopPagesChart();
  initRoleDonutChart();
  initSosAcknowledgeButtons();
  initStatusModals();
});

/**
 * 1. Active Users by Platform Donut Chart
 * Reads data-web, data-android, data-ios from #platform-donut-container.
 */
function initPlatformDonutChart() {
  const container = document.getElementById('platform-donut-container');
  if (!container) return;

  const web = parseInt(container.getAttribute('data-web') || '0', 10);
  const android = parseInt(container.getAttribute('data-android') || '0', 10);
  const ios = parseInt(container.getAttribute('data-ios') || '0', 10);
  const total = web + android + ios;

  const size = 150;
  const strokeWidth = 18;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  let svg = '';

  if (total === 0) {
    svg = `
      <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" role="img" aria-label="No active users recorded">
        <circle cx="${size / 2}" cy="${size / 2}" r="${radius}" fill="none" stroke="var(--surface-2)" stroke-width="${strokeWidth}" />
        <text x="${size / 2}" y="${size / 2 - 2}" text-anchor="middle" font-size="14" font-weight="700" fill="var(--muted)">0</text>
        <text x="${size / 2}" y="${size / 2 + 14}" text-anchor="middle" font-size="9" font-weight="600" fill="var(--muted)">Active</text>
      </svg>
    `;
  } else {
    const webDash = (circumference * web) / total;
    const androidDash = (circumference * android) / total;
    const iosDash = (circumference * ios) / total;

    const offsetWeb = 0;
    const offsetAndroid = -webDash;
    const offsetIos = -(webDash + androidDash);

    svg = `
      <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" role="img" aria-label="Active users platform distribution: ${web} web, ${android} android, ${ios} iOS">
        <circle cx="${size / 2}" cy="${size / 2}" r="${radius}" fill="none" stroke="var(--surface-2)" stroke-width="${strokeWidth}" />
        <g style="transform: rotate(-90deg); transform-origin: 50% 50%;">
          ${web > 0 ? `<circle cx="${size / 2}" cy="${size / 2}" r="${radius}" fill="none" stroke="var(--primary)" stroke-width="${strokeWidth}"
            stroke-dasharray="${webDash} ${circumference}" stroke-dashoffset="${offsetWeb}">
            <title>Web: ${web} active users (${Math.round((web / total) * 100)}%)</title>
          </circle>` : ''}
          ${android > 0 ? `<circle cx="${size / 2}" cy="${size / 2}" r="${radius}" fill="none" stroke="var(--secondary)" stroke-width="${strokeWidth}"
            stroke-dasharray="${androidDash} ${circumference}" stroke-dashoffset="${offsetAndroid}">
            <title>Android: ${android} active users (${Math.round((android / total) * 100)}%)</title>
          </circle>` : ''}
          ${ios > 0 ? `<circle cx="${size / 2}" cy="${size / 2}" r="${radius}" fill="none" stroke="#0284c7" stroke-width="${strokeWidth}"
            stroke-dasharray="${iosDash} ${circumference}" stroke-dashoffset="${offsetIos}">
            <title>iOS: ${ios} active users (${Math.round((ios / total) * 100)}%)</title>
          </circle>` : ''}
        </g>
        <text x="${size / 2}" y="${size / 2 - 2}" text-anchor="middle" font-size="18" font-weight="800" fill="var(--heading)">${total}</text>
        <text x="${size / 2}" y="${size / 2 + 14}" text-anchor="middle" font-size="9" font-weight="600" fill="var(--muted)">Active</text>
      </svg>
    `;
  }

  container.innerHTML = svg;
  container.classList.remove('skeleton');
}

/**
 * 2. New Users per Day Stacked by Platform Inline SVG Chart
 * Reads data-newusers JSON from #new-users-chart.
 */
function initNewUsersStackedChart() {
  const container = document.getElementById('new-users-chart');
  if (!container) return;

  const rawJson = container.getAttribute('data-newusers');
  let data = [];
  try {
    data = rawJson ? JSON.parse(rawJson) : [];
  } catch (e) {
    console.error('Failed to parse new users chart JSON', e);
  }

  container.classList.remove('skeleton');

  if (!data || data.length === 0) {
    container.innerHTML = '<div class="chart-empty-msg">No new user registrations recorded in this period.</div>';
    return;
  }

  const width = 560;
  const height = 190;
  const padding = { top: 25, right: 20, bottom: 35, left: 35 };

  const chartW = width - padding.left - padding.right;
  const chartH = height - padding.top - padding.bottom;

  const maxVal = Math.max(...data.map(d => d.total || 0), 4);

  // Y-axis grid lines
  let gridLines = '';
  const yTicks = 4;
  for (let t = 0; t <= yTicks; t++) {
    const val = Math.round((t / yTicks) * maxVal);
    const y = padding.top + chartH - (t / yTicks) * chartH;
    gridLines += `
      <line x1="${padding.left}" y1="${y}" x2="${width - padding.right}" y2="${y}" stroke="var(--border)" stroke-dasharray="3,3" />
      <text x="${padding.left - 8}" y="${y + 4}" font-size="9" fill="var(--muted)" text-anchor="end">${val}</text>
    `;
  }

  // Calculate bar width and spacing
  const stepX = chartW / data.length;
  const barWidth = Math.min(22, Math.max(6, stepX * 0.65));

  let bars = '';
  let xLabels = '';
  const labelInterval = Math.max(1, Math.floor(data.length / 7));

  data.forEach((d, i) => {
    const x = padding.left + i * stepX + (stepX - barWidth) / 2;
    const web = d.web || 0;
    const android = d.android || 0;
    const ios = d.ios || 0;
    const total = d.total || (web + android + ios);

    const webH = (web / maxVal) * chartH;
    const androidH = (android / maxVal) * chartH;
    const iosH = (ios / maxVal) * chartH;

    const yBase = padding.top + chartH;

    const yWeb = yBase - webH;
    const yAndroid = yWeb - androidH;
    const yIos = yAndroid - iosH;

    bars += `
      <g class="bar-group" tabindex="0" role="graphics-symbol" aria-label="${d.date}: ${total} new users">
        <title>${d.date}: ${total} total (${web} Web, ${android} Android, ${ios} iOS)</title>
        ${web > 0 ? `<rect x="${x}" y="${yWeb}" width="${barWidth}" height="${webH}" fill="var(--primary)" rx="2" />` : ''}
        ${android > 0 ? `<rect x="${x}" y="${yAndroid}" width="${barWidth}" height="${androidH}" fill="var(--secondary)" rx="2" />` : ''}
        ${ios > 0 ? `<rect x="${x}" y="${yIos}" width="${barWidth}" height="${iosH}" fill="#0284c7" rx="2" />` : ''}
      </g>
    `;

    if (i % labelInterval === 0 || i === data.length - 1) {
      xLabels += `<text x="${x + barWidth / 2}" y="${height - 10}" font-size="9" fill="var(--muted)" text-anchor="middle">${d.date}</text>`;
    }
  });

  const svg = `
    <svg viewBox="0 0 ${width} ${height}" width="100%" height="100%" style="overflow: visible;" role="img" aria-label="Stacked new users per day chart">
      <!-- Legend -->
      <g transform="translate(${width - 210}, 10)">
        <circle cx="5" cy="5" r="4" fill="var(--primary)" />
        <text x="13" y="8" font-size="9" fill="var(--muted)">Web</text>
        <circle cx="65" cy="5" r="4" fill="var(--secondary)" />
        <text x="73" y="8" font-size="9" fill="var(--muted)">Android</text>
        <circle cx="130" cy="5" r="4" fill="#0284c7" />
        <text x="138" y="8" font-size="9" fill="var(--muted)">iOS</text>
      </g>
      ${gridLines}
      ${bars}
      ${xLabels}
    </svg>
  `;

  container.innerHTML = svg;
}

/**
 * 3. Cohort Retention D1, D7, D30 Gauge Meters
 * Reads data-d1, data-d7, data-d30 from #retention-gauges.
 */
function initRetentionGauges() {
  const container = document.getElementById('retention-gauges');
  if (!container) return;

  const d1 = parseFloat(container.getAttribute('data-d1') || '0.0');
  const d7 = parseFloat(container.getAttribute('data-d7') || '0.0');
  const d30 = parseFloat(container.getAttribute('data-d30') || '0.0');

  function renderGauge(elementId, percent, strokeColor) {
    const el = document.getElementById(elementId);
    if (!el) return;

    const size = 80;
    const strokeWidth = 8;
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;

    const val = Math.min(100, Math.max(0, percent || 0));
    const dash = (val / 100) * circumference;

    el.innerHTML = `
      <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" role="img" aria-label="${val.toFixed(1)}% retention">
        <circle cx="${size / 2}" cy="${size / 2}" r="${radius}" fill="none" stroke="var(--border)" stroke-width="${strokeWidth}" />
        <circle cx="${size / 2}" cy="${size / 2}" r="${radius}" fill="none" stroke="${strokeColor}" stroke-width="${strokeWidth}"
          stroke-dasharray="${dash} ${circumference}" stroke-dashoffset="0"
          stroke-linecap="round"
          style="transform: rotate(-90deg); transform-origin: 50% 50%;" />
        <text x="${size / 2}" y="${size / 2 + 4}" text-anchor="middle" font-size="12" font-weight="800" fill="var(--heading)">
          ${val.toFixed(1)}%
        </text>
      </svg>
    `;
  }

  renderGauge('gauge-d1', d1, 'var(--primary)');
  renderGauge('gauge-d7', d7, 'var(--secondary)');
  renderGauge('gauge-d30', d30, '#0284c7');
}

/**
 * 4. Logins by Hour and Weekday Interactive Heatmap
 * Reads data-heatmap JSON from #heatmap-chart.
 */
function initLoginHeatmap() {
  const container = document.getElementById('heatmap-chart');
  if (!container) return;

  const rawJson = container.getAttribute('data-heatmap');
  let data = [];
  try {
    data = rawJson ? JSON.parse(rawJson) : [];
  } catch (e) {
    console.error('Failed to parse logins heatmap JSON', e);
  }

  container.classList.remove('skeleton');

  if (!data || data.length === 0) {
    container.innerHTML = '<div class="chart-empty-msg">No login activity recorded yet.</div>';
    return;
  }

  const width = 640;
  const height = 170;
  const padding = { top: 20, right: 10, bottom: 10, left: 45 };

  const chartW = width - padding.left - padding.right;
  const chartH = height - padding.top - padding.bottom;

  const cellW = (chartW / 24);
  const cellH = (chartH / 7);

  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  let dayLabels = '';
  days.forEach((day, idx) => {
    const y = padding.top + idx * cellH + cellH / 2 + 3;
    dayLabels += `<text x="${padding.left - 8}" y="${y}" font-size="9" font-weight="600" fill="var(--muted)" text-anchor="end">${day}</text>`;
  });

  let hourLabels = '';
  for (let h = 0; h < 24; h += 3) {
    const x = padding.left + h * cellW + cellW / 2;
    hourLabels += `<text x="${x}" y="${padding.top - 6}" font-size="9" fill="var(--muted)" text-anchor="middle">${h}:00</text>`;
  }

  // Render cells
  let cells = '';
  data.forEach(item => {
    const dayIdx = (item.dayOfWeek >= 1 && item.dayOfWeek <= 7) ? item.dayOfWeek - 1 : 0;
    const hour = item.hour >= 0 && item.hour < 24 ? item.hour : 0;
    const count = item.count || 0;

    const x = padding.left + hour * cellW;
    const y = padding.top + dayIdx * cellH;

    let fill = 'var(--surface-2)';
    let stroke = 'var(--border)';

    if (count > 0 && count <= 3) {
      fill = 'rgba(147, 51, 234, 0.28)';
      stroke = 'rgba(147, 51, 234, 0.4)';
    } else if (count > 3 && count <= 8) {
      fill = 'rgba(147, 51, 234, 0.62)';
      stroke = 'rgba(147, 51, 234, 0.8)';
    } else if (count > 8) {
      fill = 'rgba(147, 51, 234, 0.95)';
      stroke = '#9333ea';
    }

    cells += `
      <rect x="${x + 1}" y="${y + 1}" width="${cellW - 2}" height="${cellH - 2}" rx="3"
        fill="${fill}" stroke="${stroke}" stroke-width="0.7"
        tabindex="0" role="gridcell" aria-label="${item.dayName || days[dayIdx]} ${hour}:00, ${count} logins">
        <title>${item.dayName || days[dayIdx]} ${hour}:00 — ${count} login${count === 1 ? '' : 's'}</title>
      </rect>
    `;
  });

  const svg = `
    <svg viewBox="0 0 ${width} ${height}" width="100%" height="100%" style="overflow: visible;" role="grid" aria-label="Logins heatmap by day and hour">
      ${dayLabels}
      ${hourLabels}
      ${cells}
    </svg>
  `;

  container.innerHTML = svg;
}

/**
 * 5. Feature Usage per Day Chart
 * Reads data-features JSON from #feature-usage-chart.
 */
function initFeatureUsageChart() {
  const container = document.getElementById('feature-usage-chart');
  if (!container) return;

  const rawJson = container.getAttribute('data-features');
  let data = [];
  try {
    data = rawJson ? JSON.parse(rawJson) : [];
  } catch (e) {
    console.error('Failed to parse feature usage chart JSON', e);
  }

  container.classList.remove('skeleton');

  if (!data || data.length === 0) {
    container.innerHTML = '<div class="chart-empty-msg">No feature usage events recorded yet.</div>';
    return;
  }

  const width = 560;
  const height = 190;
  const padding = { top: 25, right: 20, bottom: 35, left: 35 };

  const chartW = width - padding.left - padding.right;
  const chartH = height - padding.top - padding.bottom;

  // Find max daily count sum
  const maxVal = Math.max(
    ...data.map(d => {
      const counts = d.featureCounts || {};
      return (counts['MEDICINE_TAKEN'] || 0) +
             (counts['EMERGENCY_SOS'] || 0) +
             (counts['APPOINTMENT'] || 0) +
             (counts['VITALS_LOGGED'] || 0);
    }),
    4
  );

  let gridLines = '';
  const yTicks = 4;
  for (let t = 0; t <= yTicks; t++) {
    const val = Math.round((t / yTicks) * maxVal);
    const y = padding.top + chartH - (t / yTicks) * chartH;
    gridLines += `
      <line x1="${padding.left}" y1="${y}" x2="${width - padding.right}" y2="${y}" stroke="var(--border)" stroke-dasharray="3,3" />
      <text x="${padding.left - 8}" y="${y + 4}" font-size="9" fill="var(--muted)" text-anchor="end">${val}</text>
    `;
  }

  const stepX = chartW / data.length;
  const barWidth = Math.min(22, Math.max(6, stepX * 0.65));

  let bars = '';
  let xLabels = '';
  const labelInterval = Math.max(1, Math.floor(data.length / 7));

  data.forEach((d, i) => {
    const x = padding.left + i * stepX + (stepX - barWidth) / 2;
    const counts = d.featureCounts || {};

    const med = counts['MEDICINE_TAKEN'] || 0;
    const sos = counts['EMERGENCY_SOS'] || 0;
    const appt = counts['APPOINTMENT'] || 0;
    const vitals = counts['VITALS_LOGGED'] || 0;
    const total = med + sos + appt + vitals;

    const medH = (med / maxVal) * chartH;
    const sosH = (sos / maxVal) * chartH;
    const apptH = (appt / maxVal) * chartH;
    const vitalsH = (vitals / maxVal) * chartH;

    const yBase = padding.top + chartH;

    const yMed = yBase - medH;
    const ySos = yMed - sosH;
    const yAppt = ySos - apptH;
    const yVitals = yAppt - vitalsH;

    bars += `
      <g class="feature-bar-group" tabindex="0" role="graphics-symbol" aria-label="${d.date}: ${total} feature actions">
        <title>${d.date}: ${total} total actions (${med} Meds, ${sos} SOS, ${appt} Appts, ${vitals} Vitals)</title>
        ${med > 0 ? `<rect x="${x}" y="${yMed}" width="${barWidth}" height="${medH}" fill="var(--primary)" rx="2" />` : ''}
        ${sos > 0 ? `<rect x="${x}" y="${ySos}" width="${barWidth}" height="${sosH}" fill="var(--danger, #dc2626)" rx="2" />` : ''}
        ${appt > 0 ? `<rect x="${x}" y="${yAppt}" width="${barWidth}" height="${apptH}" fill="var(--secondary)" rx="2" />` : ''}
        ${vitals > 0 ? `<rect x="${x}" y="${yVitals}" width="${barWidth}" height="${vitalsH}" fill="#0284c7" rx="2" />` : ''}
      </g>
    `;

    if (i % labelInterval === 0 || i === data.length - 1) {
      xLabels += `<text x="${x + barWidth / 2}" y="${height - 10}" font-size="9" fill="var(--muted)" text-anchor="middle">${d.date}</text>`;
    }
  });

  const svg = `
    <svg viewBox="0 0 ${width} ${height}" width="100%" height="100%" style="overflow: visible;" role="img" aria-label="Feature usage per day stacked chart">
      <!-- Legend -->
      <g transform="translate(${width - 290}, 10)">
        <circle cx="5" cy="5" r="4" fill="var(--primary)" />
        <text x="13" y="8" font-size="9" fill="var(--muted)">Meds</text>
        <circle cx="60" cy="5" r="4" fill="var(--danger, #dc2626)" />
        <text x="68" y="8" font-size="9" fill="var(--muted)">SOS</text>
        <circle cx="110" cy="5" r="4" fill="var(--secondary)" />
        <text x="118" y="8" font-size="9" fill="var(--muted)">Appts</text>
        <circle cx="170" cy="5" r="4" fill="#0284c7" />
        <text x="178" y="8" font-size="9" fill="var(--muted)">Vitals</text>
      </g>
      ${gridLines}
      ${bars}
      ${xLabels}
    </svg>
  `;

  container.innerHTML = svg;
}

/**
 * 6. Top Web Pages Chart Rendering
 * Reads data-pages JSON from #top-pages-chart and renders proportional bars.
 */
function initTopPagesChart() {
  const container = document.getElementById('top-pages-chart');
  if (!container) return;

  const rawJson = container.getAttribute('data-pages');
  let data = [];
  try {
    data = rawJson ? JSON.parse(rawJson) : [];
  } catch (e) {
    console.error('Failed to parse top pages chart JSON', e);
  }

  if (!data || data.length === 0) return;

  const maxVal = Math.max(...data.map(d => d.count || 0), 1);

  let html = '';
  data.forEach(p => {
    const percent = Math.round(((p.count || 0) / maxVal) * 100);
    html += `
      <div class="page-bar-row">
        <div class="page-bar-info">
          <span class="page-path" title="${p.path}">${p.path}</span>
          <span class="page-count">${p.count}</span>
        </div>
        <div class="page-bar-bg">
          <div class="page-bar-fill" style="width: ${percent}%;"></div>
        </div>
      </div>
    `;
  });

  container.innerHTML = html;
}

/**
 * 7. Household Role Donut Chart
 * Reads data-admin, data-member, data-caregiver from #role-donut-container.
 */
function initRoleDonutChart() {
  const container = document.getElementById('role-donut-container');
  if (!container) return;

  const adminPct = parseInt(container.getAttribute('data-admin') || '0', 10);
  const memberPct = parseInt(container.getAttribute('data-member') || '0', 10);
  const caregiverPct = parseInt(container.getAttribute('data-caregiver') || '0', 10);
  const total = adminPct + memberPct + caregiverPct;

  container.classList.remove('skeleton');

  if (total === 0) {
    container.innerHTML = `
      <div style="font-size:0.8rem; color:var(--muted); text-align:center;">
        No household role data available.
      </div>
    `;
    return;
  }

  const size = 150;
  const strokeWidth = 20;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  const adminDash = (circumference * adminPct) / 100;
  const memberDash = (circumference * memberPct) / 100;
  const caregiverDash = (circumference * caregiverPct) / 100;

  const offset1 = 0;
  const offset2 = -adminDash;
  const offset3 = -(adminDash + memberDash);

  const svg = `
    <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" role="img" aria-label="Role distribution: ${adminPct}% admin, ${memberPct}% member, ${caregiverPct}% caregiver">
      <circle cx="${size / 2}" cy="${size / 2}" r="${radius}" fill="none" stroke="var(--surface-2)" stroke-width="${strokeWidth}" />
      <g style="transform: rotate(-90deg); transform-origin: 50% 50%;">
        ${adminPct > 0 ? `<circle cx="${size / 2}" cy="${size / 2}" r="${radius}" fill="none" stroke="var(--primary)" stroke-width="${strokeWidth}"
          stroke-dasharray="${adminDash} ${circumference}" stroke-dashoffset="${offset1}" />` : ''}
        ${memberPct > 0 ? `<circle cx="${size / 2}" cy="${size / 2}" r="${radius}" fill="none" stroke="var(--secondary)" stroke-width="${strokeWidth}"
          stroke-dasharray="${memberDash} ${circumference}" stroke-dashoffset="${offset2}" />` : ''}
        ${caregiverPct > 0 ? `<circle cx="${size / 2}" cy="${size / 2}" r="${radius}" fill="none" stroke="var(--warning)" stroke-width="${strokeWidth}"
          stroke-dasharray="${caregiverDash} ${circumference}" stroke-dashoffset="${offset3}" />` : ''}
      </g>
    </svg>
  `;

  container.innerHTML = svg;
}

/**
 * 8. Emergency SOS Acknowledge Handler
 */
function initSosAcknowledgeButtons() {
  document.querySelectorAll('.btn-ack-sos').forEach(button => {
    button.addEventListener('click', async function (e) {
      e.preventDefault();
      const eventId = this.getAttribute('data-id');
      if (!eventId) return;

      const originalText = this.innerHTML;
      this.innerHTML = 'Acknowledging...';
      this.disabled = true;

      const csrfToken = document.querySelector('meta[name="_csrf"]')?.getAttribute('content');
      const csrfHeader = document.querySelector('meta[name="_csrf_header"]')?.getAttribute('content') || 'X-CSRF-TOKEN';

      try {
        const response = await fetch(`/admin/sos/${eventId}/ack`, {
          method: 'POST',
          headers: {
            [csrfHeader]: csrfToken || '',
            'X-Requested-With': 'XMLHttpRequest',
            'Accept': 'application/json'
          }
        });

        if (response.ok) {
          const row = this.closest('tr');
          if (row) {
            row.querySelector('.sos-pulse')?.remove();
            const statusCell = row.querySelector('.sos-status-cell');
            if (statusCell) {
              statusCell.innerHTML = '<span class="badge badge-active">ACKNOWLEDGED</span>';
            }
          }
          this.remove();
          if (window.FCAlert) {
            window.FCAlert.toast('SOS emergency alert marked as acknowledged.', 'success', 'SOS Acknowledged');
          }
        } else {
          this.disabled = false;
          this.innerHTML = originalText;
          if (window.FCAlert) {
            window.FCAlert.error('Acknowledgment failed', 'Could not acknowledge event. Permission denied or server error.');
          } else {
            alert('Could not acknowledge event. Permission denied or server error.');
          }
        }
      } catch (err) {
        this.disabled = false;
        this.innerHTML = originalText;
        console.error('Error acknowledging SOS event', err);
      }
    });
  });
}

/**
 * 9. Suspend / Activate Account Reason Modal
 */
function initStatusModals() {
  const modal = document.getElementById('status-modal');
  if (!modal) return;

  const modalTitle = document.getElementById('status-modal-title');
  const modalDesc = document.getElementById('status-modal-desc');
  const modalForm = document.getElementById('status-modal-form');
  const modalActionInput = document.getElementById('status-modal-action');
  const reasonTextarea = document.getElementById('status-reason-input');
  const confirmBtn = document.getElementById('status-modal-confirm-btn');

  document.querySelectorAll('.btn-open-status-modal').forEach(btn => {
    btn.addEventListener('click', function () {
      const action = this.getAttribute('data-action');
      const userId = this.getAttribute('data-user-id');
      const userName = this.getAttribute('data-user-name');

      if (modalActionInput) modalActionInput.value = action;
      if (modalForm) modalForm.action = `/admin/users/${userId}/status`;
      if (reasonTextarea) reasonTextarea.value = '';

      if (action === 'SUSPEND') {
        if (modalTitle) modalTitle.textContent = 'Suspend account';
        if (modalDesc) modalDesc.textContent = `Are you sure you want to suspend ${userName}? The user will be immediately logged out and unable to access their family portal.`;
        if (confirmBtn) {
          confirmBtn.textContent = 'Confirm suspension';
          confirmBtn.className = 'btn-sm btn-sm-danger';
        }
      } else {
        if (modalTitle) modalTitle.textContent = 'Reactivate account';
        if (modalDesc) modalDesc.textContent = `Are you sure you want to reactivate ${userName}? Access will be restored immediately.`;
        if (confirmBtn) {
          confirmBtn.textContent = 'Confirm reactivation';
          confirmBtn.className = 'btn-sm btn-sm-primary';
        }
      }

      modal.classList.add('active');
      modal.setAttribute('aria-hidden', 'false');
      if (reasonTextarea) reasonTextarea.focus();
    });
  });

  document.querySelectorAll('.btn-close-modal').forEach(btn => {
    btn.addEventListener('click', function () {
      modal.classList.remove('active');
      modal.setAttribute('aria-hidden', 'true');
    });
  });

  if (modalForm) {
    modalForm.addEventListener('submit', function (e) {
      if (!reasonTextarea.value || reasonTextarea.value.trim().length < 5) {
        e.preventDefault();
        if (window.FCAlert) {
          window.FCAlert.warning('Justification required', 'Please enter a reason of at least 5 characters for the audit record.').then(() => {
            reasonTextarea.focus();
          });
        } else {
          alert('Please enter a reason of at least 5 characters for the audit record.');
          reasonTextarea.focus();
        }
      }
    });
  }
}
