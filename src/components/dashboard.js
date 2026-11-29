/**
 * CarbonLedger — Dashboard Component
 */
import { initForest, cleanupForest } from './forest.js';
import {
  getProfile,
  getTodayTotal,
  getTodayActivities,
  getStreak,
  getGoals,
} from '../services/storage.js';
import { getDailyBudget } from '../services/carbon-data.js';
import { escapeHtml } from '../utils/sanitize.js';
import { icon, categoryIcon } from '../utils/icons.js';

let profile, budget, todayTotal, streak, goals;

/**
 * @param {number} pctUsed
 * @returns {string}
 */
function getBarClass(pctUsed) {
  let barClass = 'budget-bar-fill';
  if (pctUsed > 100) barClass += ' danger';
  else if (pctUsed > 80) barClass += ' warn';
  return barClass;
}

/**
 * @param {number} pctUsed
 * @param {number} currentStreak
 * @param {number} completedGoals
 * @returns {number}
 */
function calculateHealthScore(pctUsed, currentStreak, completedGoals) {
  let healthScore = 1 - pctUsed / 100;
  if (healthScore < 0) healthScore = 0;
  return Math.min(1, healthScore + currentStreak * 0.05 + completedGoals * 0.1);
}

/**
 * Plain-language reading of the forest, so the colour change is explained.
 * @param {number} health 0 to 1
 */
function forestState(health) {
  if (health >= 0.7) {
    return { label: 'Thriving', tone: '', note: 'Your forest is green and lively.' };
  }
  if (health >= 0.35) {
    return { label: 'Under pressure', tone: 'warn', note: 'Colours fade as you use up your budget.' };
  }
  return { label: 'Struggling', tone: 'danger', note: 'Lower-carbon days help it recover.' };
}

/** @returns {number} Forest health from 0 to 1 */
function currentHealth() {
  const pctUsed = Math.min((todayTotal / budget) * 100, 100);
  const completedGoals = goals.filter((g) => g.completed).length;
  return calculateHealthScore(pctUsed, streak.current, completedGoals);
}

/** @returns {string} */
function renderHeader() {
  const today = new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
  return `
    <header class="dash-header">
      <div>
        <div class="dash-date">${today}</div>
        <h1>Overview</h1>
      </div>
      <button type="button" id="btn-settings-nav" class="icon-btn avatar-btn" aria-label="Settings">
        ${escapeHtml(profile.avatar || '🌍')}
      </button>
    </header>
  `;
}

/** @returns {string} */
function renderForest() {
  const state = forestState(currentHealth());
  return `
    <section class="card forest-card">
      <div class="forest-container">
        <canvas id="forest-canvas" role="img" aria-label="Living forest visualization reflecting your carbon health: ${state.label}"></canvas>
      </div>
      <div class="forest-caption">
        <span class="forest-state ${state.tone}">${state.label}</span>
        <span>${state.note}</span>
      </div>
    </section>
  `;
}

/**
 * @param {number} pctUsed
 * @param {string} barClass
 * @returns {string}
 */
function renderBudgetCard(pctUsed, barClass) {
  const diff = budget - todayTotal;
  const remaining =
    diff >= 0
      ? `${diff.toFixed(1)} kg left today`
      : `${Math.abs(diff).toFixed(1)} kg over budget`;
  return `
    <section class="card budget-card">
      <div class="section-title">Today's Budget</div>
      <div class="budget-numbers">
        <div class="budget-used">${todayTotal.toFixed(1)} <span>kg</span></div>
        <div class="budget-total">Target: <strong>${budget.toFixed(1)} kg</strong></div>
      </div>
      <div class="budget-bar-wrap">
        <div class="${barClass}" style="width: ${pctUsed}%"></div>
      </div>
      <div class="budget-foot">
        <span class="budget-remaining">${remaining}</span>
        <button type="button" class="btn btn-primary btn-sm" id="btn-fab-log">${icon('plus', 16)} Log activity</button>
      </div>
    </section>
  `;
}

/** @returns {string} */
function renderStreakCard() {
  return `
    <section class="card streak-row">
      <div class="tile positive">${icon(streak.current > 0 ? 'flame' : 'snow')}</div>
      <div class="streak-main">
        <div class="section-title">Current streak</div>
        <div class="streak-badge" aria-live="polite">${streak.current} <small>${streak.current === 1 ? 'day' : 'days'}</small></div>
      </div>
      <button type="button" class="btn btn-secondary btn-sm" id="btn-share-impact" aria-label="Share your carbon impact streak">
        ${icon('share', 15)} Share
      </button>
    </section>
  `;
}

/**
 * @param {import('../services/storage.js').Activity[]} activities
 * @returns {string}
 */
function renderActivityCard(activities) {
  const content =
    activities.length === 0
      ? `<div class="empty-state">
          <div class="tile">${icon('leaf')}</div>
          <p>No activity logged yet today.</p>
         </div>`
      : `<ul class="activity-list">
          ${activities
            .slice(0, 5)
            .map(
              (a) => `
            <li class="activity-item">
              <div class="tile">${categoryIcon(a.category, 18)}</div>
              <div class="activity-label">${escapeHtml(a.label)}</div>
              <div class="activity-co2">${a.kgCO2.toFixed(1)} kg</div>
            </li>
          `
            )
            .join('')}
         </ul>`;

  return `
    <section class="card">
      <div class="card-head">
        <div class="section-title">Today's activity</div>
        <a href="#/history" class="link" aria-label="See all activities">See all</a>
      </div>
      ${content}
    </section>
  `;
}

/** @returns {string} */
function renderQuickScenarios() {
  const annual = Math.round(budget * 365);
  const slider = ([id, iconName, label, valId, initial, max, saving, aria]) => `
      <div class="sim-slider-wrap">
        <label for="${id}" class="sim-slider-label"><span>${icon(iconName, 16)} ${label}</span><span class="sim-val" id="${valId}">${initial}</span></label>
        <input type="range" id="${id}" min="0" max="${max}" value="0" data-saving="${saving}" aria-label="${aria}">
      </div>`;
  const sliders = [
    ['sim-transit', 'bike', 'Transit or bike', 'val-transit', '0 days/wk', 7, 3.84, 'Transit or bike days per week'],
    ['sim-meat', 'leaf', 'Meat-free', 'val-meat', '0 days/wk', 7, 5.23, 'Meat-free days per week'],
    ['sim-thermo', 'snow', 'Lower thermostat', 'val-thermo', '0°C', 5, 0.86, 'Degrees to lower thermostat'],
  ];
  return `
    <section class="card">
      <div class="section-title">What would change your year?</div>
      <p class="hint mb-16">Move the sliders to project your annual footprint.</p>
      ${sliders.map(slider).join('')}

      <div class="sim-comparison">
        <div class="sim-row">
          <div class="sim-row-label">Current</div>
          <div class="sim-bar-wrap"><div class="sim-bar-fill current" style="width:100%"></div></div>
          <div class="sim-val-right">${annual} kg</div>
        </div>
        <div class="sim-row">
          <div class="sim-row-label">Projected</div>
          <div class="sim-bar-wrap"><div class="sim-bar-fill projected" id="sim-bar" style="width:100%"></div></div>
          <div class="sim-val-right text-green" id="sim-total-val" aria-live="polite">${annual} kg</div>
        </div>
      </div>

      <div class="equivalents-row">
        <div class="equivalent-chip" aria-label="Trees planted equivalent"><span class="eq-val" id="eq-trees">0</span><span class="eq-label">trees planted</span></div>
        <div class="equivalent-chip" aria-label="Flights offset equivalent"><span class="eq-val" id="eq-flights">0</span><span class="eq-label">flights offset</span></div>
      </div>
    </section>
  `;
}

/** @returns {string} */
function renderAskAI() {
  return `
    <section class="card">
      <div class="section-title">Ask about a scenario</div>
      <p class="hint mb-16">Describe a change and AI will estimate its impact.</p>
      <div class="ai-input-wrap">
        <label for="whatif-text" class="sr-only">Ask AI anything about your carbon footprint</label>
        <textarea id="whatif-text" class="text-input" placeholder="What if I installed solar panels?" rows="2"></textarea>
        <button type="button" class="ai-send-btn" id="whatif-submit" aria-label="Calculate Scenario">${icon('arrow', 18)}</button>
      </div>
      <div id="whatif-loading" class="hidden mt-16 text-center text-muted" aria-live="polite"><div class="spinner"></div><div class="mt-8">Calculating impact...</div></div>
      <div id="whatif-result" class="mt-16" aria-live="polite"></div>
    </section>
  `;
}

/**
 * Renders the full dashboard view.
 * @returns {Promise<string>}
 */
export async function render() {
  profile = await getProfile();
  todayTotal = await getTodayTotal();
  streak = await getStreak();
  goals = await getGoals();

  if (!profile) return '<div>Error loading profile</div>';

  budget = getDailyBudget(profile);
  const pctUsed = Math.min((todayTotal / budget) * 100, 100);
  // Uncapped, so that going over budget turns the bar red.
  const barClass = getBarClass((todayTotal / budget) * 100);
  const activities = await getTodayActivities();

  return `
    <div class="dashboard-wrap page-enter">
      ${renderHeader()}
      <div class="columns">
        <div class="stack forest-column">
          ${renderForest()}
        </div>
        <div class="stack">
          ${renderBudgetCard(pctUsed, barClass)}
          ${renderStreakCard()}
        </div>
        <div class="stack">
          ${renderActivityCard(activities)}
          ${renderAskAI()}
        </div>
        <div class="stack">
          ${renderQuickScenarios()}
        </div>
      </div>
    </div>
  `;
}

/**
 * Initializes dashboard interactions.
 */
export function init() {
  const canvas = document.getElementById('forest-canvas');
  if (canvas) {
    initForest(canvas, currentHealth(), streak.current);
  }

  initSimulator();
  initShareButton();
  initNavigation();
}

/**
 * Setup navigation handlers.
 */
function initNavigation() {
  const settingsBtn = document.getElementById('btn-settings-nav');
  if (settingsBtn) {
    settingsBtn.addEventListener('click', () => window.carbonNavigate('/settings'));
  }

  const logBtn = document.getElementById('btn-fab-log');
  if (logBtn) {
    logBtn.addEventListener('click', () => window.carbonNavigate('/log'));
  }
}

/**
 * Setup share button functionality.
 */
function initShareButton() {
  document.getElementById('btn-share-impact')?.addEventListener('click', async () => {
    const SHARE_TEXT = `🔥 I'm on a ${streak.current}-day streak on CarbonLedger, tracking my carbon footprint daily! Join me: https://co-ledger.vercel.app/`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'My CarbonLedger Streak',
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
        window.showToast('Copied to clipboard!', 'success');
      });
    }
  });
}

/**
 * Setup simulator inputs and AI functionality.
 */
function initSimulator() {
  const currentAnnual = budget * 365;
  const sliders = [
    { el: document.getElementById('sim-transit'), val: document.getElementById('val-transit'), suffix: ' days/wk' },
    { el: document.getElementById('sim-meat'), val: document.getElementById('val-meat'), suffix: ' days/wk' },
    { el: document.getElementById('sim-thermo'), val: document.getElementById('val-thermo'), suffix: '°C' },
  ];

  function updateSimulation() {
    let dailySavings = 0;
    sliders.forEach((s) => {
      if (!s.el) return;
      const v = parseInt(s.el.value, 10);
      s.val.textContent = v + s.suffix;
      const kgPerUnit = parseFloat(s.el.dataset.saving);
      if (s.suffix.includes('wk')) {
        dailySavings += (v * kgPerUnit) / 7;
      } else {
        dailySavings += v * kgPerUnit;
      }
    });

    import('../services/carbon-data.js').then(({ calcSavings }) => {
      const savings = calcSavings(dailySavings);
      const newAnnual = Math.max(0, currentAnnual - savings.annual);
      const totalValEl = document.getElementById('sim-total-val');
      if (totalValEl) totalValEl.textContent = Math.round(newAnnual) + ' kg';
      const simBarEl = document.getElementById('sim-bar');
      if (simBarEl) simBarEl.style.width = Math.max(10, (newAnnual / currentAnnual) * 100) + '%';
      const treesEl = document.getElementById('eq-trees');
      if (treesEl) treesEl.textContent = String(savings.trees);
      const flightsEl = document.getElementById('eq-flights');
      if (flightsEl) flightsEl.textContent = String(savings.flights);
    });
  }

  sliders.forEach((s) => {
    if (s.el) s.el.addEventListener('input', updateSimulation);
  });

  initAIAskFeature();
}

/**
 * Setup AI submission functionality.
 */
function initAIAskFeature() {
  const submitBtn = document.getElementById('whatif-submit');
  if (!submitBtn) return;

  submitBtn.addEventListener('click', async () => {
    const textEl = document.getElementById('whatif-text');
    const text = textEl.value.trim();
    if (!text) return;

    const loader = document.getElementById('whatif-loading');
    const resultDiv = document.getElementById('whatif-result');

    loader.classList.remove('hidden');
    resultDiv.innerHTML = '';
    submitBtn.disabled = true;

    try {
      const { whatIf } = await import('../services/gemini.js');
      const res = await whatIf(text, { baseline: profile?.baseline || 16.3 });

      if (!res || !res.summary) {
        throw new Error('Invalid response');
      }

      const isPositive = res.annualSavingKg > 0;
      resultDiv.innerHTML = `
        <div class="ai-result-card" style="align-items:flex-start;">
          <div class="tile ${isPositive ? 'positive' : 'negative'}">${icon(isPositive ? 'leaf' : 'alert', 18)}</div>
          <div class="ai-res-info">
            <p>${escapeHtml(res.summary)}</p>
            <div class="mt-8">
              <strong>${isPositive ? '-' : '+'}${escapeHtml(Math.abs(res.annualSavingKg))} kg/yr</strong>
              <span class="hint">${escapeHtml(res.equivalent)}</span>
            </div>
          </div>
        </div>
      `;
    } catch (error) {
      console.error(error);
      window.showToast('Calculation failed. Try again.', 'error');
    } finally {
      loader.classList.add('hidden');
      submitBtn.disabled = false;
    }
  });
}

// Ensure forest loop is killed if we navigate away
window.addEventListener('hashchange', () => {
  if (
    window.location.hash.slice(1) !== '/' &&
    window.location.hash.slice(1) !== '/dashboard'
  ) {
    cleanupForest();
  }
});
