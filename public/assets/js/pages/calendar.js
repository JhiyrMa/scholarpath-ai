/** calendar.js - deadline calendar with month view, agenda list and in-app reminders */
import { api } from '../core/api.js';
import { initApp } from '../core/layout.js';
import { alertBox, badge, daysText, emptyState, fmtDate, h, icon, mount, skeletons, toIsoDate } from '../core/ui.js';

const grid = document.getElementById('grid');
const agenda = document.getElementById('agenda');
const agendaTitle = document.getElementById('agenda-title');
const monthTitle = document.getElementById('month-title');
const remindersBox = document.getElementById('reminders');
const jump = document.getElementById('jump');
const scopeButtons = [...document.querySelectorAll('#scope button')];

const today = new Date();
let view = new Date(today.getFullYear(), today.getMonth(), 1);
let scope = 'all';
let selected = null; // 'YYYY-MM-DD' or null
let events = [];

const monthKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
const urgencyKind = { urgent: 'bad', soon: 'warn', normal: 'good', closed: '' };

function drawReminders(list) {
    if (!list.length) {
        return mount(remindersBox, h('p', { class: 'muted', style: 'margin:0' }, 'No reminders. Deadlines within 14 days and tasks due within a week appear here. Reminders are shown in this app only; no emails or push notifications are sent.'));
    }
    mount(
        remindersBox,
        h('ul', { class: 'reminders' }, list.map((r) => h('li', { class: 'reminder' }, h('div', { class: 'when' }, badge(r.days_left < 0 ? 'Overdue' : r.days_left === 0 ? 'Today' : r.days_left + ' d', r.urgency === 'urgent' ? 'bad' : r.urgency === 'soon' ? 'warn' : 'accent', r.kind === 'task' ? 'list-checks' : 'clock')), h('div', {}, h('strong', {}, r.title), h('span', { class: 'sub' }, r.message + (r.scholarship_name ? ' ' + r.scholarship_name + '.' : '')))))),
        h('p', { class: 'small muted', style: 'margin:.75rem 0 0' }, 'Reminders are shown in this app only; no emails or push notifications are sent.')
    );
}

function drawGrid() {
    const first = new Date(view.getFullYear(), view.getMonth(), 1);
    const offset = (first.getDay() + 6) % 7; // week starts on Monday
    const start = new Date(first);
    start.setDate(1 - offset);
    const byDate = {};
    events.forEach((e) => (byDate[e.date] ||= []).push(e));
    const todayIso = toIsoDate(today);

    const cells = [];
    ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].forEach((d) => cells.push(h('div', { class: 'cal-dow', 'aria-hidden': 'true' }, d)));
    for (let i = 0; i < 42; i++) {
        const day = new Date(start);
        day.setDate(start.getDate() + i);
        const iso = toIsoDate(day);
        const inMonth = day.getMonth() === view.getMonth();
        const list = inMonth ? byDate[iso] || [] : [];
        const dots = list.slice(0, 4).map((e) => h('span', { class: 'dot ' + (e.type === 'task' ? 'task' : e.urgency) }));
        const label = `${fmtDate(iso)}${list.length ? ', ' + list.length + ' event' + (list.length === 1 ? '' : 's') : ''}`;
        cells.push(
            h(
                'button',
                { class: 'cal-day' + (inMonth ? '' : ' is-other') + (iso === todayIso ? ' is-today' : '') + (iso === selected ? ' is-selected' : ''), type: 'button', 'aria-label': label, 'aria-pressed': String(iso === selected), disabled: !inMonth, onclick: () => { selected = selected === iso ? null : iso; drawGrid(); drawAgenda(); } },
                h('span', { class: 'num' }, String(day.getDate())),
                list.length ? h('span', { class: 'dots' }, dots, list.length > 4 ? h('span', { class: 'small muted' }, '+' + (list.length - 4)) : null) : null
            )
        );
    }
    mount(grid, cells);
    monthTitle.textContent = view.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
}

function drawAgenda() {
    const list = selected ? events.filter((e) => e.date === selected) : events;
    agendaTitle.textContent = selected ? 'Events on ' + fmtDate(selected) : 'This month';
    if (!list.length) {
        return mount(agenda, emptyState('calendar-x', selected ? 'Nothing on this day' : 'No deadlines this month', scope === 'saved' ? 'Save scholarships from the finder to see their deadlines here.' : 'Use the arrows to look at another month.'));
    }
    mount(
        agenda,
        h(
            'ul',
            { class: 'agenda' },
            list.map((e) => {
                const day = Number(e.date.slice(8, 10));
                const mon = new Date(e.date + 'T00:00:00').toLocaleDateString('en-GB', { month: 'short' });
                const isTask = e.type === 'task';
                return h(
                    'li',
                    { class: 'agenda-item' + (e.urgency === 'urgent' && !e.is_done ? ' is-urgent' : e.urgency === 'soon' ? ' is-soon' : '') },
                    h('div', { class: 'agenda-date' }, h('b', {}, String(day)), h('span', {}, mon)),
                    h(
                        'div',
                        {},
                        h('strong', {}, isTask ? e.title : h('a', { href: 'scholarship.html?id=' + e.scholarship_id }, e.title)),
                        h('span', { class: 'sub' }, isTask ? 'Task for ' + e.scholarship_name : e.country),
                        h('div', { class: 'tags' }, isTask ? badge(e.is_done ? 'Done' : 'Task', e.is_done ? 'good' : 'outline', 'list-checks') : null, e.is_done ? null : badge(e.days_left < 0 ? (isTask ? 'Overdue' : 'Closed') : daysText(e.days_left), urgencyKind[e.urgency] ?? '', 'clock'), e.saved && !isTask ? badge(e.personal ? 'Saved · your deadline' : 'Saved', 'accent', 'bookmark') : null, e.verification_status === 'unverified_sample' ? badge('Sample', 'warn', 'flask-conical') : null)
                    )
                );
            })
        )
    );
}

async function load() {
    mount(grid, skeletons(1, '24rem'));
    try {
        const data = await api.get('calendar/events', { month: monthKey(view), scope });
        events = data.events;
        drawReminders(data.reminders);
        const months = data.months.map((m) => ({ ...m, label: new Date(m.month + '-01T00:00:00').toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }) }));
        jump.replaceChildren(h('option', { value: '' }, 'Jump to a month with deadlines'), ...months.map((m) => h('option', { value: m.month }, `${m.label} (${m.count})`)));
        selected = null;
        drawGrid();
        drawAgenda();
    } catch (error) {
        mount(grid, alertBox(error.message));
    }
}

function shift(months) {
    view = new Date(view.getFullYear(), view.getMonth() + months, 1);
    load();
}

(async () => {
    await initApp();
    document.getElementById('prev').addEventListener('click', () => shift(-1));
    document.getElementById('next').addEventListener('click', () => shift(1));
    document.getElementById('today').addEventListener('click', () => { view = new Date(today.getFullYear(), today.getMonth(), 1); load(); });
    jump.addEventListener('change', () => {
        if (!jump.value) return;
        const [y, m] = jump.value.split('-').map(Number);
        view = new Date(y, m - 1, 1);
        load();
    });
    scopeButtons.forEach((b) => b.addEventListener('click', () => {
        scope = b.dataset.scope;
        scopeButtons.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        load();
    }));
    await load();
})().catch((error) => mount(grid, alertBox(error.message)));

void icon;
