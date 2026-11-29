/**
 * Toast notification utility
 */
import { escapeHtml } from './sanitize.js';
import { icon } from './icons.js';

/**
 * Show a toast notification
 * @param {string} message - The message to display
 * @param {'success'|'error'|'info'} [type='success'] - Toast type
 * @param {number} [duration=3000] - Duration in ms
 */
export function showToast(message, type = 'success', duration = 3000) {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.setAttribute('role', 'status');

  const name =
    type === 'success' ? 'check' : type === 'error' ? 'alert' : 'info';
  toast.innerHTML = `${icon(name, 18)}<span>${escapeHtml(message)}</span>`;

  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('fade-out');
    toast.addEventListener('animationend', () => toast.remove(), {
      once: true,
    });
  }, duration);
}
