/**
 * CarbonLedger — Welcome Screen
 * Awareness-first landing with carbon facts, educational content, and sharing.
 */
import { seedDemoData } from '../services/demo-data.js';
import { icon } from '../utils/icons.js';

const SHARE_TEXT = `I just discovered CarbonLedger. It tracks your carbon footprint like a bank statement, with AI insights and a living forest that grows with your progress. Try it free: https://co-ledger.vercel.app/`;

const FEATURES = [
  ['sprout', 'A living forest', 'It changes colour as your choices add up.'],
  ['bolt', 'Log in plain language', 'Describe your day and AI does the estimate.'],
  ['chart', 'Carbon statements', 'Reports that read like your bank account.'],
  ['lock', 'Stored on your device', 'No account. AI features send only what they analyse.'],
];

const REASONS = [
  'Earth has already warmed <strong>1.2°C</strong> since pre-industrial times. Every fraction of a degree matters.',
  'Individual consumption drives <strong>~72%</strong> of global greenhouse gas emissions.',
  "You can't reduce what you don't measure. <strong>Tracking is the first step.</strong>",
];

const FACTS = [
  ['16.3', 'kg', 'CO₂ the average person emits <strong>every single day</strong>'],
  ['5.5', 'kg', 'CO₂ from a single <strong>beef burger</strong>, the same as driving 29 km'],
  ['1.8', 'tonnes', "CO₂ from a round-trip <strong>NYC ↔ London</strong> flight, one person's entire month"],
  ['6B', 'tonnes', 'CO₂ saved per year if everyone reduced just <strong>15%</strong>'],
];

const HABITS = [
  ['coffee', 'Daily coffee', '0.21 kg CO₂ per cup', 4],
  ['car', '10 km car commute', '1.92 kg CO₂ each way', 32],
  ['utensils', 'Beef steak dinner', '6.61 kg CO₂ per serving', 111],
];

const DEMO_LABEL = 'Try the demo';

export async function render() {
  return `
    <div class="welcome-wrap">
      <div class="brand"><img src="/favicon.svg" alt="" />CarbonLedger</div>

      <div class="welcome-hero">
        <div>
          <h1 class="welcome-title">Track your carbon like you track your money.</h1>
          <p class="welcome-tagline">Set a daily budget, log what you spend, and watch your forest respond.</p>
          <div class="welcome-actions">
            <button type="button" class="btn btn-primary btn-lg" id="btn-get-started">Get started</button>
            <button type="button" class="btn btn-secondary btn-lg" id="btn-try-demo">${DEMO_LABEL}</button>
            <p class="welcome-hint">The demo loads 2 weeks of sample data so you can explore right away.</p>
          </div>
        </div>
        <ul class="welcome-features list" aria-label="Key features">
          ${FEATURES.map(
            ([name, title, text]) => `
          <li class="welcome-feature">
            <span class="tile positive">${icon(name, 18)}</span>
            <span><strong>${title}</strong><span class="wf-text">${text}</span></span>
          </li>`
          ).join('')}
        </ul>
      </div>

      <section class="welcome-section">
        <h2>Why track your carbon?</h2>
        <div class="reason-grid">
          ${REASONS.map((r) => `<p>${r}</p>`).join('')}
        </div>
      </section>

      <section class="welcome-section">
        <h2>Did you know?</h2>
        <div class="fact-cards">
          ${FACTS.map(
            ([n, unit, desc]) => `
          <div>
            <div class="fact-number">${n} <span>${unit}</span></div>
            <div class="fact-desc">${desc}</div>
          </div>`
          ).join('')}
        </div>
      </section>

      <section class="welcome-section">
        <h2>The hidden cost of everyday habits</h2>
        <div class="list">
          ${HABITS.map(
            ([name, label, co2, trees]) => `
          <div class="equiv-row">
            <span class="tile">${icon(name, 18)}</span>
            <div class="equiv-item-info">
              <div class="equiv-item-label">${label}</div>
              <div class="equiv-item-co2">${co2}</div>
            </div>
            <div class="equiv-item-trees"><strong>${trees}</strong> trees/yr to offset</div>
          </div>`
          ).join('')}
        </div>
      </section>

      <section class="welcome-section welcome-share">
        <div>
          <h3>Spread the word</h3>
          <p>Help your friends track their carbon footprint too.</p>
        </div>
        <button type="button" class="btn btn-secondary" id="btn-share-app">${icon('share', 17)} Share CarbonLedger</button>
      </section>
    </div>
  `;
}

export function init() {
  document.getElementById('bottom-nav')?.classList.add('hidden');

  document.getElementById('btn-get-started')?.addEventListener('click', () => {
    window.carbonNavigate('/onboarding');
  });

  document
    .getElementById('btn-try-demo')
    ?.addEventListener('click', async (e) => {
      const btn = e.currentTarget;
      btn.disabled = true;
      btn.innerHTML =
        '<div class="spinner" style="width:20px;height:20px;border-width:2px;margin:0 auto;"></div>';

      try {
        await seedDemoData();
        window.showToast('Demo data loaded', 'success');
        setTimeout(() => window.carbonNavigate('/'), 400);
      } catch (err) {
        console.error('Demo seed failed:', err);
        window.showToast('Could not load demo. Try again.', 'error');
        btn.disabled = false;
        btn.textContent = DEMO_LABEL;
      }
    });

  // Share button — Web Share API with clipboard fallback
  document
    .getElementById('btn-share-app')
    ?.addEventListener('click', async () => {
      if (navigator.share) {
        try {
          await navigator.share({
            title: 'CarbonLedger — Track Your Carbon Footprint',
            text: SHARE_TEXT,
            url: 'https://co-ledger.vercel.app/',
          });
          window.showToast('Thanks for sharing!', 'success');
        } catch (err) {
          if (err.name !== 'AbortError') {
            fallbackCopy();
          }
        }
      } else {
        fallbackCopy();
      }
    });
}

function fallbackCopy() {
  navigator.clipboard
    .writeText(SHARE_TEXT)
    .then(() => {
      window.showToast(
        'Link copied to clipboard! Share it with friends.',
        'success'
      );
    })
    .catch(() => {
      window.showToast('Could not copy link. Please share manually.', 'error');
    });
}
