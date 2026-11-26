/**
 * ui.js - small helpers used by every page: building DOM safely, badges, dates, toasts.
 *
 * h() builds elements WITHOUT innerHTML, so text from the database or the AI can never
 * run as HTML or script (this prevents XSS). Always use h() or textContent for dynamic text.
 */

/** h('a', {class:'btn', href:'x.html'}, 'Open', icon('arrow-right'))  ->  <a ...>Open<i></i></a> */
export function h(tag, attrs = {}, ...children) {
    const el = document.createElement(tag);
    for (const [key, value] of Object.entries(attrs || {})) {
        if (value === undefined || value === null || value === false) continue;
        if (key === 'class') el.className = value;
        else if (key === 'dataset') Object.assign(el.dataset, value);
        else if (key === 'text') el.textContent = value;
        else if (key.startsWith('on') && typeof value === 'function') el.addEventListener(key.slice(2).toLowerCase(), value);
        else if ((key === 'href' || key === 'src') && /^\s*(javascript|data|vbscript):/i.test(String(value))) continue; // block script URLs
        else if (value === true) el.setAttribute(key, '');
        else el.setAttribute(key, String(value));
    }
    for (const child of children.flat(Infinity)) {
        if (child === undefined || child === null || child === false) continue;
        el.append(child.nodeType ? child : document.createTextNode(String(child)));
    }
    return el;
}

export const qs = (selector, root = document) => root.querySelector(selector);
export const qsa = (selector, root = document) => [...root.querySelectorAll(selector)];

/** Lucide icon placeholder. refreshIcons() turns it into an SVG. */
export function icon(name, cls = '') {
    return h('i', { 'data-lucide': name, class: cls, 'aria-hidden': 'true' });
}

export function refreshIcons() {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
        window.lucide.createIcons();
    }
}

/** Replaces the contents of a container and draws any icons. */
export function mount(container, ...nodes) {
    container.replaceChildren(...nodes.flat(Infinity).filter((n) => n !== null && n !== undefined && n !== false));
    refreshIcons();
}

// ---- Dates -------------------------------------------------------------------

export function fmtDate(iso) {
    if (!iso) return '';
    const [y, m, d] = iso.slice(0, 10).split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function daysText(days) {
    if (days === null || days === undefined) return '';
    if (days < 0) return 'Closed';
    if (days === 0) return 'Today';
    if (days === 1) return '1 day left';
    return `${days} days left`;
}

export function toIsoDate(date) {
    const pad = (n) => String(n).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

// ---- Badges ------------------------------------------------------------------

export function badge(text, kind = '', iconName = '') {
    return h('span', { class: 'badge ' + (kind ? 'badge-' + kind : '') }, iconName ? icon(iconName) : null, text);
}

export function verificationBadge(s) {
    const kinds = { verified: ['good', 'shield-check'], unverified_sample: ['warn', 'flask-conical'], expired: ['bad', 'archive'] };
    const [kind, ic] = kinds[s.verification_status] || ['', 'info'];
    return badge(s.verification_label, kind, ic);
}

export function deadlineBadge(s) {
    if (!s.deadline) return badge('Rolling', 'outline', 'infinity');
    const text = s.days_left < 0 ? 'Closed' : daysText(s.days_left);
    const kind = { closed: '', urgent: 'bad', soon: 'warn', normal: 'good' }[s.urgency] ?? '';
    return badge(text, kind, s.days_left < 0 ? 'lock' : 'clock');
}

export function eligibilityBadge(status, label) {
    const map = {
        eligible: ['good', 'circle-check'],
        potentially_eligible: ['accent', 'circle-dot'],
        not_eligible: ['bad', 'circle-x'],
        more_info_required: ['warn', 'circle-help'],
    };
    const [kind, ic] = map[status] || ['', 'info'];
    return badge(label, kind, ic);
}

// ---- Feedback ------------------------------------------------------------------

export function toast(message, type = 'info') {
    let region = document.getElementById('toasts');
    if (!region) {
        region = h('div', { id: 'toasts', class: 'toast-region', 'aria-live': 'polite' });
        document.body.append(region);
    }
    const iconName = { success: 'circle-check', error: 'circle-alert', info: 'info' }[type] || 'info';
    const node = h('div', { class: 'toast toast-' + type, role: type === 'error' ? 'alert' : 'status' }, icon(iconName), h('span', {}, message));
    region.append(node);
    refreshIcons();
    setTimeout(() => node.remove(), type === 'error' ? 7000 : 4000);
}

/** Shows a spinner on a button while an async action runs. */
export async function withBusy(button, task) {
    if (!button) return task();
    button.classList.add('is-loading');
    button.disabled = true;
    try {
        return await task();
    } finally {
        button.classList.remove('is-loading');
        button.disabled = false;
    }
}

/** Marks form fields red and shows the server's message under each one. */
export function showFieldErrors(form, fields = {}) {
    clearFieldErrors(form);
    let first = null;
    for (const [name, message] of Object.entries(fields)) {
        const wrap = form.querySelector(`[data-field="${name}"]`);
        if (!wrap) continue;
        wrap.classList.add('has-error');
        const text = wrap.querySelector('.error-text');
        if (text) text.textContent = message;
        first = first || wrap.querySelector('input, select, textarea, button');
    }
    if (first) first.focus();
}

export function clearFieldErrors(form) {
    form.querySelectorAll('.has-error').forEach((el) => el.classList.remove('has-error'));
    form.querySelectorAll('.error-text').forEach((el) => (el.textContent = ''));
}

export function alertBox(message, kind = 'bad', iconName = 'circle-alert') {
    return h('div', { class: 'alert alert-' + kind, role: 'alert' }, icon(iconName), h('p', {}, message));
}

export function emptyState(iconName, title, text, action = null) {
    return h('div', { class: 'empty' }, icon(iconName), h('h3', {}, title), h('p', {}, text), action);
}

export function skeletons(count = 3, height = '14rem') {
    return Array.from({ length: count }, () => h('div', { class: 'glass skeleton', style: `height:${height}`, 'aria-hidden': 'true' }));
}

export function debounce(fn, wait = 300) {
    let timer;
    return (...args) => {
        clearTimeout(timer);
        timer = setTimeout(() => fn(...args), wait);
    };
}

/** Reads ?a=1&b=2 from the address bar. */
export function urlParams() {
    return new URLSearchParams(location.search);
}

export function option(value, label, selected = false) {
    return h('option', { value, selected }, label);
}

/** Fills a <select> with [{value,label}] and a first "any" option. */
export function fillSelect(select, items, anyLabel, selectedValue = '') {
    const nodes = [];
    if (anyLabel !== null) nodes.push(option('', anyLabel, selectedValue === ''));
    for (const item of items) {
        const value = typeof item === 'string' ? item : item.value;
        const label = typeof item === 'string' ? item : item.label;
        nodes.push(option(value, label, String(value) === String(selectedValue)));
    }
    select.replaceChildren(...nodes);
}
