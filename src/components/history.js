/**
 * CarbonLedger — Activity History
 */
import { getTodayActivities, deleteActivity } from '../services/storage.js';
import { escapeHtml } from '../utils/sanitize.js';
import { icon, categoryIcon } from '../utils/icons.js';

/**
 * Render the activity history page.
 * @returns {Promise<string>}
 */
export async function render() {
  const activities = await getTodayActivities();

  return `
    <div class="page-header">
      <button type="button" id="btn-history-back" class="back-btn" aria-label="Go back">
        ${icon('back', 18)}
      </button>
      <h1>Today's activity</h1>
    </div>

    <div class="history-wrap page-body fade-in">
      ${
        activities.length === 0
          ? `
        <div class="empty-state">
          <div class="tile">${icon('leaf')}</div>
          <p>No activities logged today.</p>
        </div>
      `
          : `
        <div class="list">
          <ul class="activity-list">
            ${activities
              .map(
                (a) => `
              <li class="activity-item" id="act-${a.id}">
                <div class="tile">${categoryIcon(a.category, 18)}</div>
                <div class="activity-main">
                  <div class="activity-label">${escapeHtml(a.label)}</div>
                  <div class="activity-time">${new Date(a.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                </div>
                <div class="activity-co2">${a.kgCO2.toFixed(1)} kg</div>
                <button type="button" class="btn-delete" data-id="${escapeHtml(a.id)}" aria-label="Delete Activity">${icon('trash', 18)}</button>
              </li>
            `
              )
              .join('')}
          </ul>
        </div>
      `
      }
    </div>
  `;
}

/**
 * Initializes history event handlers.
 */
export function init() {
  const wrap = document.querySelector('.history-wrap');
  const backBtn = document.getElementById('btn-history-back');

  if (backBtn) {
    backBtn.addEventListener('click', () => window.carbonNavigate('/'));
  }

  if (!wrap) return;

  wrap.addEventListener('click', async (e) => {
    const btn = e.target.closest('.btn-delete');
    if (btn) {
      if (confirm('Are you sure you want to delete this activity?')) {
        const id = btn.dataset.id;
        await deleteActivity(id);

        // Remove from UI immediately
        const li = document.getElementById(`act-${id}`);
        if (li) {
          li.style.opacity = '0';
          setTimeout(() => li.remove(), 300);
        }
        window.showToast('Activity deleted', 'info');
      }
    }
  });
}
