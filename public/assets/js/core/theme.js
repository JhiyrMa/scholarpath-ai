/**
 * theme.js - light / dark mode.
 * The first paint is handled by theme-init.js; this module adds the toggle button and
 * keeps "system" in sync when the operating system switches between light and dark.
 */
import { h, icon } from './ui.js';

const KEY = 'sp-theme';
const root = document.documentElement;

export function themePreference() {
    try { return localStorage.getItem(KEY) || 'system'; } catch (e) { return 'system'; }
}

function apply(pref) {
    const dark = pref === 'dark' || (pref !== 'light' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    root.setAttribute('data-theme', dark ? 'dark' : 'light');
    root.setAttribute('data-theme-pref', pref);
}

export function setTheme(pref) {
    try { localStorage.setItem(KEY, pref); } catch (e) { /* ignore: the choice just will not be remembered */ }
    apply(pref);
}

/** Switches between light and dark (an explicit choice replaces "system"). */
export function toggleTheme() {
    setTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
}

/** A round icon button. Both icons exist; CSS shows the right one for the current theme. */
export function themeToggleButton() {
    return h(
        'button',
        { class: 'icon-btn theme-toggle', type: 'button', title: 'Switch between light and dark mode', 'aria-label': 'Switch between light and dark mode', onclick: toggleTheme },
        icon('moon', 'icon-moon'),
        icon('sun', 'icon-sun')
    );
}

// Follow the operating system when the student has not chosen a theme themselves
window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
    if (themePreference() === 'system') apply('system');
});
