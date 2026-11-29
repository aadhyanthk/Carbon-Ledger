/**
 * CarbonLedger — App Entry & Hash Router
 */
import './style.css';
import { getProfile } from './services/storage.js';
import { showToast } from './utils/toast.js';

// ── Theme (Dark Mode) ─────────────────────────────────────────────────────────

function applyTheme() {
  const saved = localStorage.getItem('carbon-theme');
  if (saved) {
    document.documentElement.setAttribute('data-theme', saved);
  }
  syncThemeColor();
}

function syncThemeColor() {
  const dark = document.documentElement.getAttribute('data-theme') === 'dark';
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', dark ? '#0f1411' : '#f6f6f2');
}

window.toggleTheme = function () {
  const html = document.documentElement;
  const current = html.getAttribute('data-theme') || 'light';
  const next = current === 'dark' ? 'light' : 'dark';
  html.setAttribute('data-theme', next);
  localStorage.setItem('carbon-theme', next);
  syncThemeColor();
  return next;
};

applyTheme();

// ── Router ────────────────────────────────────────────────────────────────────

const routes = {
  '/welcome': () => import('./components/welcome.js'),
  '/onboarding': () => import('./components/onboarding.js'),
  '/': () => import('./components/dashboard.js'),
  '/log': () => import('./components/logger.js'),
  '/history': () => import('./components/history.js'),
  '/goals': () => import('./components/goals.js'),
  '/reports': () => import('./components/reports.js'),
  '/achievements': () => import('./components/streaks.js'),
  '/settings': () => import('./components/settings.js'),
};

const viewRoot = document.getElementById('view-root');
const bottomNav = document.getElementById('bottom-nav');
const navItems = document.querySelectorAll('.nav-item');

const NAV_ROUTES = [
  '/',
  '/log',
  '/goals',
  '/reports',
  '/achievements',
  '/history',
  '/settings',
];

// ── Skeleton Screens ──────────────────────────────────────────────────────────

/**
 * Returns a skeleton loading HTML string for the given path.
 * @param {string} path - The route path.
 * @returns {string} The skeleton HTML.
 */
function getSkeletonFor(path) {
  const heights = {
    '/': [230, 140, 90, 180],
    '/log': [44, 76, 240],
    '/goals': [120, 120, 90],
    '/reports': [44, 220, 220],
    '/achievements': [100, 120, 220],
  }[path];

  if (!heights) {
    return `<div class="loading-wrap"><div class="spinner"></div></div>`;
  }
  const blocks = heights
    .map((h) => `<div class="skel" style="height:${h}px"></div>`)
    .join('');
  return `<div class="skel-wrap" aria-hidden="true">${blocks}</div>`;
}

/**
 * Perform SPA navigation to the requested path.
 * @param {string} path - The route path to navigate to.
 */
async function navigate(path) {
  // Normalize
  if (!routes[path]) path = '/';

  // Update nav state
  const showNav = NAV_ROUTES.includes(path);
  bottomNav.classList.toggle('hidden', !showNav);

  navItems.forEach((item) => {
    item.classList.toggle('active', item.dataset.route === path);
  });

  // ── Animated page transition ──────────────────────────────────────────────
  const outgoing = viewRoot.firstElementChild;

  // 1. Fade out current page (skip if nothing is there yet)
  if (outgoing) {
    outgoing.classList.add('page-exit');
    await new Promise((r) => setTimeout(r, 180)); // match CSS duration
  }

  // 2. Show route-matched skeleton while fetching
  viewRoot.innerHTML = getSkeletonFor(path);

  // 3. Load & render component
  try {
    const mod = await routes[path]();
    const html = await mod.render();
    viewRoot.innerHTML = html;
    window.scrollTo(0, 0);

    // 4. Fade in new page
    const incoming = viewRoot.firstElementChild;
    if (incoming) {
      incoming.classList.add('page-enter');
      // Focus management for accessibility
      const heading = incoming.querySelector('h1, h2');
      if (heading) {
        heading.setAttribute('tabindex', '-1');
        heading.focus();
      }
    }

    if (typeof mod.init === 'function') mod.init();
  } catch (err) {
    console.error('Navigation error:', err);
    viewRoot.innerHTML = `<div class="empty-state"><p>Something went wrong. Please try again.</p></div>`;
  }
}

/**
 * Get the current hash path without the # symbol.
 * @returns {string}
 */
function getPath() {
  return window.location.hash.slice(1) || '/';
}

window.addEventListener('hashchange', () => navigate(getPath()));

// ── Nav click handlers ────────────────────────────────────────────────────────

navItems.forEach((item) => {
  item.addEventListener('click', () => {
    window.location.hash = item.dataset.route;
  });
});

// ── Global navigation helper (used by components) ────────────────────────────

window.carbonNavigate = (path) => {
  window.location.hash = path;
};

// Expose toast globally for components
window.showToast = showToast;

// ── Bootstrap ─────────────────────────────────────────────────────────────────

async function bootstrap() {
  const profile = await getProfile();
  if (!profile || !profile.onboardingComplete) {
    const path = getPath();
    // Allow going to onboarding if already clicked get started, else welcome
    if (path === '/onboarding' || path === '/welcome') {
      navigate(path);
    } else {
      window.location.hash = '/welcome';
    }
  } else {
    const path = getPath();
    navigate(path === '/onboarding' || path === '/welcome' ? '/' : path);
  }
}

bootstrap();
