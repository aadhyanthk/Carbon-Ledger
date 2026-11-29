/**
 * CarbonLedger — Streaks & Achievements Component
 */
import {
  getStreak,
  getAchievements,
  getTickets,
  getActivities,
} from '../services/storage.js';
import { fireConfetti } from '../utils/confetti.js';
import { playSound } from '../utils/audio.js';
import { escapeHtml } from '../utils/sanitize.js';
import { icon } from '../utils/icons.js';

// Pre-defined achievements
const BADGES = [
  {
    id: 'first_log',
    icon: 'sprout',
    name: 'First Log',
    desc: 'Log your very first carbon activity.',
  },
  {
    id: 'streak_3',
    icon: 'flame',
    name: '3-Day Streak',
    desc: 'Stay under budget for 3 days in a row.',
  },
  {
    id: 'streak_7',
    icon: 'bolt',
    name: '7-Day Streak',
    desc: 'A full week under budget!',
  },
  {
    id: 'streak_30',
    icon: 'star',
    name: '30-Day Streak',
    desc: 'A full month under budget.',
  },
  {
    id: 'budget_master',
    icon: 'target',
    name: 'Budget Master',
    desc: 'Finish a week exactly on budget.',
  },
  {
    id: 'ton_saved',
    icon: 'recycle',
    name: '1 Ton Saved',
    desc: 'Accumulate 1,000 kg of CO₂ savings.',
  },
  {
    id: 'green_warrior',
    icon: 'shield',
    name: 'Green Warrior',
    desc: 'Complete 3 challenge packs.',
  },
  {
    id: 'forest_guard',
    icon: 'paw',
    name: 'Forest Guardian',
    desc: 'Unlock all forest animals.',
  },
  {
    id: 'lucky_draw',
    icon: 'ticket',
    name: 'Lucky Winner',
    desc: 'Win a reward from the daily lottery.',
  },
];

/**
 * Render the streaks and achievements page.
 * @returns {Promise<string>}
 */
export async function render() {
  const [streak, achievements, tickets, activities] = await Promise.all([
    getStreak(),
    getAchievements(),
    getTickets(),
    getActivities(),
  ]);

  // Check simple achievements on render
  checkAchievements(streak, activities, achievements);

  return `
    <div class="page-header">
      <button type="button" id="btn-streaks-back" class="back-btn tab-only" aria-label="Go back">
        ${icon('back', 18)}
      </button>
      <h1>Achievements</h1>
    </div>

    <div class="achievements-wrap page-body stack fade-in">

      <div class="card stat-grid">
        <div>
          <div class="hint">Current streak</div>
          <div class="stat-value">${streak.current}</div>
          <div class="hint">days</div>
        </div>
        <div>
          <div class="hint">Longest streak</div>
          <div class="stat-value">${streak.longest}</div>
          <div class="hint">days</div>
        </div>
        <div>
          <div class="hint">Streak freezes</div>
          <div class="stat-value">${streak.freezes}</div>
          <div class="hint">available</div>
        </div>
      </div>

      <div class="card">
        <div class="card-head">
          <div class="section-title">Daily lottery</div>
          <span class="hint">${tickets.count} ${tickets.count === 1 ? 'ticket' : 'tickets'}</span>
        </div>
        <p class="hint mb-16">
          Earn 1 green ticket every day you stay under budget. Spend them for a chance to win streak freezes.
        </p>
        <button type="button" class="btn btn-secondary btn-full" id="btn-lottery" ${tickets.count === 0 ? 'disabled' : ''}>
          ${tickets.count === 0 ? 'No tickets yet' : 'Spin the lottery (1 ticket)'}
        </button>
      </div>

      <div>
        <div class="section-title">Trophy wall</div>
        <div class="badge-grid">
          ${BADGES.map((badge) => {
            const isUnlocked = achievements.includes(badge.id);
            return `
              <div class="badge-card ${isUnlocked ? '' : 'locked'}">
                <div class="tile ${isUnlocked ? 'positive' : ''}">${icon(isUnlocked ? badge.icon : 'lock')}</div>
                <div class="badge-name">${escapeHtml(badge.name)}<span class="sr-only">${isUnlocked ? ' (unlocked)' : ' (locked)'}</span></div>
                <div class="badge-desc">${escapeHtml(badge.desc)}</div>
              </div>
            `;
          }).join('')}
        </div>
      </div>

    </div>
  `;
}

/**
 * Simple passive checks for achievements.
 * @param {import('../services/storage.js').Streak} streak
 * @param {import('../services/storage.js').Activity[]} activities
 * @param {string[]} unlockedList
 */
async function checkAchievements(streak, activities, unlockedList) {
  import('../services/storage.js').then(async ({ unlockAchievement }) => {
    if (activities.length > 0 && !unlockedList.includes('first_log')) {
      if (await unlockAchievement('first_log')) {
        playSound('fanfare');
        fireConfetti();
        window.showToast('Achievement Unlocked: First Log', 'success');
      }
    }
    if (streak.current >= 3 && !unlockedList.includes('streak_3')) {
      if (await unlockAchievement('streak_3')) {
        playSound('fanfare');
        fireConfetti();
        window.showToast('Achievement Unlocked: 3-Day Streak', 'success');
      }
    }
    if (streak.current >= 7 && !unlockedList.includes('streak_7')) {
      if (await unlockAchievement('streak_7')) {
        playSound('fanfare');
        fireConfetti();
        window.showToast('Achievement Unlocked: 7-Day Streak', 'success');
      }
    }
    if (streak.current >= 30 && !unlockedList.includes('streak_30')) {
      if (await unlockAchievement('streak_30')) {
        playSound('fanfare');
        fireConfetti();
        window.showToast('Achievement Unlocked: 30-Day Streak', 'success');
      }
    }
  });
}

/**
 * Initializes streak and achievement event handlers.
 */
export function init() {
  const btnLottery = document.getElementById('btn-lottery');
  const backBtn = document.getElementById('btn-streaks-back');

  if (backBtn) {
    backBtn.addEventListener('click', () => window.carbonNavigate('/'));
  }

  if (btnLottery) {
    btnLottery.addEventListener('click', async () => {
      const { spendTicket, setStreak, getStreak, unlockAchievement } =
        await import('../services/storage.js');
      const success = await spendTicket();

      if (success) {
        // Lottery spin visual
        btnLottery.disabled = true;
        btnLottery.textContent = 'Spinning…';
        playSound('spin');

        setTimeout(async () => {
          // 30% chance to win a freeze
          if (Math.random() < 0.3) {
            const streak = await getStreak();
            streak.freezes += 1;
            await setStreak(streak);
            playSound('fanfare');
            fireConfetti();
            window.showToast('You won a streak freeze!', 'success');
            await unlockAchievement('lucky_draw');
          } else {
            window.showToast('No luck this time! Try again tomorrow.', 'info');
          }
          // Re-render
          window.carbonNavigate('/achievements');
        }, 1500);
      }
    });
  }
}
