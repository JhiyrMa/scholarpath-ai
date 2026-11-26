/**
 * compareTray.js - remembers up to three scholarships chosen for comparison
 * (kept in sessionStorage) and shows a floating tray with a "Compare" button.
 */
import { h, icon, mount, toast } from '../core/ui.js';

const KEY = 'sp_compare';
const MAX = 3;
const listeners = new Set();

function read() {
    try {
        const parsed = JSON.parse(sessionStorage.getItem(KEY) || '[]');
        return Array.isArray(parsed) ? parsed.filter((x) => x && Number.isInteger(x.id)).slice(0, MAX) : [];
    } catch {
        return [];
    }
}

function write(items) {
    try {
        sessionStorage.setItem(KEY, JSON.stringify(items));
    } catch {
        /* storage blocked: the tray simply will not remember between pages */
    }
    listeners.forEach((fn) => fn(items));
}

export const compareList = () => read();
export const isInCompare = (id) => read().some((x) => x.id === id);
export const clearCompare = () => write([]);
export const onCompareChange = (fn) => listeners.add(fn);

/** Adds or removes a scholarship. Returns true when it is now selected. */
export function toggleCompare(s) {
    const items = read();
    const index = items.findIndex((x) => x.id === s.id);
    if (index >= 0) {
        items.splice(index, 1);
        write(items);
        return false;
    }
    if (items.length >= MAX) {
        toast(`You can compare up to ${MAX} scholarships. Remove one first.`, 'error');
        return false;
    }
    items.push({ id: s.id, name: s.name });
    write(items);
    return true;
}

/** Draws the floating tray (call once per page that lets students pick scholarships). */
export function initCompareTray() {
    const tray = h('div', { class: 'glass-strong compare-tray hidden', role: 'region', 'aria-label': 'Scholarships to compare' });
    document.body.append(tray);

    const render = () => {
        const items = read();
        tray.classList.toggle('hidden', items.length === 0);
        if (!items.length) return;
        mount(
            tray,
            h('span', { class: 'names' }, `${items.length} selected: `, items.map((x) => x.name).join(', ')),
            h(
                'a',
                { class: 'btn btn-primary btn-sm', href: 'compare.html?ids=' + items.map((x) => x.id).join(','), 'aria-disabled': items.length < 2 ? 'true' : null, onclick: (e) => { if (items.length < 2) { e.preventDefault(); toast('Choose at least two scholarships to compare.', 'info'); } } },
                icon('columns-3'),
                'Compare'
            ),
            h('button', { class: 'btn btn-ghost btn-sm', type: 'button', onclick: clearCompare }, 'Clear')
        );
    };
    onCompareChange(render);
    render();
}
