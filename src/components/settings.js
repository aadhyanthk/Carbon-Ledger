/**
 * CarbonLedger — Settings / Profile Component
 */
import { clearAllData, getProfile } from '../services/storage.js';
import { icon } from '../utils/icons.js';

/**
 * Render the settings and profile page.
 * @returns {Promise<string>}
 */
export async function render() {
  const profile = await getProfile();

  return `
    <div class="page-header">
      <button type="button" id="btn-settings-back" class="back-btn tab-only" aria-label="Go back">
        ${icon('back', 18)}
      </button>
      <h1>Profile & Settings</h1>
    </div>

    <div class="settings-wrap page-body stack fade-in">

      <div class="card profile-card">
        <div class="profile-avatar" id="profile-avatar">${profile.avatar || '🌍'}</div>
        <div class="profile-meta">
          <h3>Your profile</h3>
          <p class="hint">Member since ${new Date(profile?.createdAt || Date.now()).toLocaleDateString()}</p>
        </div>
        <button type="button" class="btn btn-secondary btn-sm" id="btn-edit-profile">Edit avatar</button>
        <div class="profile-stats">
          <div>
            <div class="hint">Daily baseline</div>
            <div class="stat-value">${profile?.baseline?.toFixed(1) || '--'} kg</div>
          </div>
          <div>
            <div class="hint">Reduction goal</div>
            <div class="stat-value">${profile?.goalPercent || 0}%</div>
          </div>
        </div>
      </div>

      <div>
        <div class="section-title">Preferences</div>
        <div class="list">
          <button type="button" class="theme-toggle" id="btn-theme-toggle" role="switch" aria-checked="false">
            <span class="theme-toggle-label">Dark mode</span>
            <span class="theme-toggle-switch" id="theme-switch"></span>
          </button>
        <button type="button" class="settings-row" id="btn-recalibrate" aria-label="Recalibrate Baseline">
          <span>Recalibrate baseline</span>
          <span class="row-chevron">${icon('chevron', 18)}</span>
        </button>
        <button type="button" class="settings-row" id="btn-invite-friends" aria-label="Invite Friends">
          <span>Invite friends</span>
          <span class="row-chevron">${icon('chevron', 18)}</span>
        </button>
        </div>
      </div>

      <div>
        <div class="section-title">Data</div>
        <div class="list">
        <button type="button" class="settings-row" id="btn-export-data" aria-label="Export Data">
          <span>Export data (JSON)</span>
          <span class="row-chevron">${icon('chevron', 18)}</span>
        </button>
        <button type="button" class="settings-row danger" id="btn-clear-data" aria-label="Delete Account & Data">
          <span>Delete account & data</span>
          <span class="row-chevron">${icon('chevron', 18)}</span>
        </button>
        </div>
      </div>

      <p class="text-center hint">CarbonLedger v1.0.0 · Open source</p>

    </div>

    <!-- Profile Edit Modal -->
    <div id="modal-profile" class="modal hidden" role="dialog" aria-modal="true" aria-label="Choose avatar">
      <div class="card">
        <h3>Choose avatar</h3>
        <div class="avatar-grid">
          ${['🌍', '🍁', '🌲', '🌸', '🍄', '🦊', '🦉', '🐝', '🧑‍🌾']
            .map(
              (emoji) => `
            <button type="button" class="btn btn-secondary btn-avatar-pick ${profile.avatar === emoji ? 'picked' : ''}" data-emoji="${emoji}">
              ${emoji}
            </button>
          `
            )
            .join('')}
        </div>
        <div class="text-center">
          <button class="btn btn-ghost btn-sm" id="btn-close-modal">Cancel</button>
        </div>
      </div>
    </div>
  `;
}

/**
 * Initializes settings event handlers.
 */
export function init() {
  const modal = document.getElementById('modal-profile');
  const backBtn = document.getElementById('btn-settings-back');

  if (backBtn) {
    backBtn.addEventListener('click', () => window.carbonNavigate('/'));
  }

  // Dark mode toggle
  const themeSwitch = document.getElementById('theme-switch');
  const isDark = () =>
    document.documentElement.getAttribute('data-theme') === 'dark';

  function syncToggleUI() {
    const dark = isDark();
    themeSwitch?.classList.toggle('on', dark);
    document
      .getElementById('btn-theme-toggle')
      ?.setAttribute('aria-checked', String(dark));
  }
  syncToggleUI();

  document.getElementById('btn-theme-toggle')?.addEventListener('click', () => {
    window.toggleTheme();
    syncToggleUI();
  });

  document.getElementById('btn-edit-profile')?.addEventListener('click', () => {
    modal.classList.remove('hidden');
  });

  document.getElementById('btn-close-modal')?.addEventListener('click', () => {
    modal.classList.add('hidden');
  });

  document.querySelectorAll('.btn-avatar-pick').forEach((btn) => {
    btn.addEventListener('click', async (e) => {
      const picked = e.currentTarget;
      const emoji = picked.dataset.emoji;
      const { getProfile, setProfile } = await import('../services/storage.js');
      const p = await getProfile();
      p.avatar = emoji;
      await setProfile(p);

      document.getElementById('profile-avatar').textContent = emoji;
      modal.classList.add('hidden');
      window.showToast('Avatar updated!', 'success');

      // Update styling to reflect active pick
      document
        .querySelectorAll('.btn-avatar-pick')
        .forEach((b) => b.classList.toggle('picked', b === picked));
    });
  });
  document.getElementById('btn-recalibrate')?.addEventListener('click', () => {
    if (
      confirm(
        'This will restart the onboarding quiz to set a new baseline. Your logged activities and streaks will be kept. Continue?'
      )
    ) {
      window.carbonNavigate('/onboarding');
    }
  });

  document
    .getElementById('btn-invite-friends')
    ?.addEventListener('click', async () => {
      const SHARE_TEXT = `I'm tracking my carbon footprint on CarbonLedger to help the planet. Join me and let's grow a forest together! Try it free: https://co-ledger.vercel.app/`;
      if (navigator.share) {
        try {
          await navigator.share({
            title: 'CarbonLedger',
            text: SHARE_TEXT,
            url: 'https://co-ledger.vercel.app/',
          });
        } catch (e) {
          if (e.name !== 'AbortError') fallback();
        }
      } else {
        fallback();
      }
      function fallback() {
        navigator.clipboard.writeText(SHARE_TEXT).then(() => {
          window.showToast('Link copied to clipboard!', 'success');
        });
      }
    });

  document
    .getElementById('btn-export-data')
    ?.addEventListener('click', async () => {
      const { getAllData } = await import('../services/storage.js');
      const data = await getAllData();
      const blob = new Blob([JSON.stringify(data, null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `carbon_ledger_backup_${Date.now()}.json`;
      a.click();
      URL.revokeObjectURL(url);
      window.showToast('Data exported successfully', 'success');
    });

  document
    .getElementById('btn-clear-data')
    ?.addEventListener('click', async () => {
      if (
        confirm(
          'This will permanently delete all your logged activities, streaks, goals, and profile data from this device. This cannot be undone. Are you absolutely sure?'
        )
      ) {
        await clearAllData();
        window.showToast('All data cleared.', 'info');
        setTimeout(() => {
          window.location.hash = '/welcome';
          window.location.reload();
        }, 1000);
      }
    });
}
