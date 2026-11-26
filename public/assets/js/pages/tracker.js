/** tracker.js - the student's own application list with status, deadline, notes and tasks */
import { api } from '../core/api.js';
import { initApp } from '../core/layout.js';
import { alertBox, badge, daysText, emptyState, fmtDate, h, icon, mount, refreshIcons, skeletons, toast, toIsoDate } from '../core/ui.js';

const board = document.getElementById('board');
const strip = document.getElementById('strip');
const addSelect = document.getElementById('add-select');
const addButton = document.getElementById('add-btn');

let state = { items: [], counts: {} };
let filter = 'all';
let statusOptions = [];

const urgencyKind = { urgent: 'bad', soon: 'warn', normal: 'good', closed: '' };

function replaceItem(item) {
    const index = state.items.findIndex((i) => i.id === item.id);
    if (index >= 0) state.items[index] = item;
    const old = board.querySelector(`[data-item="${item.id}"]`);
    if (old) {
        old.replaceWith(card(item));
        refreshIcons();
    }
    recount();
}

function recount() {
    state.counts = {};
    statusOptions.forEach((s) => (state.counts[s.value] = 0));
    state.items.forEach((i) => (state.counts[i.status] += 1));
    drawStrip();
}

async function act(task, successText) {
    try {
        const data = await task();
        if (successText) toast(successText, 'success');
        return data;
    } catch (error) {
        toast(error.message, 'error');
        return null;
    }
}

function stepper(item) {
    const cls = 'stepper' + (item.status === 'rejected' ? ' is-rejected' : item.status === 'accepted' ? ' is-accepted' : '');
    return h(
        'ol',
        { class: cls, 'aria-label': 'Application progress' },
        item.stages.map((s, i) => h('li', { class: i < item.stage_index ? 'done' : i === item.stage_index ? 'current' : '', 'aria-current': i === item.stage_index ? 'step' : null }, s.label))
    );
}

function taskRow(item, t) {
    const overdue = t.due_date && !t.is_done && t.due_date < toIsoDate(new Date());
    const check = h('input', { type: 'checkbox', id: 'task-' + t.id, checked: t.is_done });
    check.addEventListener('change', async () => {
        const data = await act(() => api.post('tracker/task_update', { id: t.id, is_done: check.checked }));
        if (data) replaceItem(data.item);
        else check.checked = !check.checked;
    });
    return h(
        'li',
        { class: 'task' + (t.is_done ? ' is-done' : '') },
        check,
        h('label', { for: 'task-' + t.id }, t.title),
        t.due_date ? h('span', { class: 'due' + (overdue ? ' overdue' : '') }, fmtDate(t.due_date)) : null,
        h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Delete task: ' + t.title, onclick: async () => { const data = await act(() => api.post('tracker/task_delete', { id: t.id })); if (data) replaceItem(data.item); } }, icon('x'))
    );
}

function card(item) {
    const select = h('select', { class: 'select', id: 'status-' + item.id, style: 'min-width:11rem' }, statusOptions.map((s) => h('option', { value: s.value, selected: s.value === item.status }, s.label)));
    select.addEventListener('change', async () => {
        const data = await act(() => api.post('tracker/update', { id: item.id, status: select.value }), 'Status updated.');
        if (data) replaceItem(data.item);
        else select.value = item.status;
    });

    const deadline = h('input', { class: 'input', type: 'date', id: 'dl-' + item.id, value: item.deadline || '' });
    deadline.addEventListener('change', async () => {
        const data = await act(() => api.post('tracker/update', { id: item.id, deadline: deadline.value || null }), 'Deadline saved.');
        if (data) replaceItem(data.item);
    });

    const notes = h('textarea', { class: 'textarea', id: 'notes-' + item.id, rows: 3, maxlength: 2000, placeholder: 'Contacts, ideas, things to ask your teacher...' }, item.notes || '');
    notes.addEventListener('blur', async () => {
        if ((notes.value || '') === (item.notes || '')) return;
        const data = await act(() => api.post('tracker/update', { id: item.id, notes: notes.value }), 'Notes saved.');
        if (data) { item.notes = data.item.notes; state.items = state.items.map((i) => (i.id === item.id ? data.item : i)); }
    });

    const taskInput = h('input', { class: 'input', type: 'text', maxlength: 200, placeholder: 'Add a task, e.g. Ask Ms. Lee for a letter', 'aria-label': 'New task for ' + item.scholarship_name });
    const taskForm = h('form', { class: 'task-add' }, taskInput, h('button', { class: 'btn btn-sm', type: 'submit' }, icon('plus'), 'Add'));
    taskForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (taskInput.value.trim().length < 2) return;
        const data = await act(() => api.post('tracker/task_add', { item_id: item.id, title: taskInput.value }));
        if (data) replaceItem(data.item);
    });

    const days = item.days_left;
    return h(
        'article',
        { class: 'glass track-card', dataset: { item: item.id } },
        h(
            'div',
            { class: 'track-head' },
            h('div', {}, h('h3', {}, h('a', { href: 'scholarship.html?id=' + item.scholarship_id }, item.scholarship_name)), h('p', {}, item.organization + ' · ' + item.country)),
            h('div', { class: 'row' }, item.effective_deadline ? badge((item.deadline ? 'Your deadline ' : 'Deadline ') + fmtDate(item.effective_deadline) + (days !== null ? ' · ' + daysText(days) : ''), urgencyKind[item.urgency] || '', 'clock') : badge('No fixed deadline', 'outline'), item.status === 'rejected' ? badge('Rejected', 'bad') : item.status === 'accepted' ? badge('Accepted', 'good', 'party-popper') : null)
        ),
        stepper(item),
        h(
            'div',
            { class: 'track-body' },
            h('div', {}, h('h4', {}, 'Preparation tasks (' + item.tasks_done + '/' + item.tasks_total + ')'), h('ul', { class: 'tasks' }, item.tasks.map((t) => taskRow(item, t))), taskForm),
            h(
                'div',
                {},
                h('div', { class: 'field' }, h('label', { for: 'status-' + item.id }, 'Status'), select),
                h('div', { class: 'field' }, h('label', { for: 'dl-' + item.id }, 'My own deadline'), deadline, h('span', { class: 'hint' }, item.scholarship_deadline ? 'Official deadline: ' + fmtDate(item.scholarship_deadline) + '. Set an earlier date to give yourself a buffer.' : 'This scholarship has no fixed deadline. Set your own target date.')),
                h('div', { class: 'field' }, h('label', { for: 'notes-' + item.id }, 'Notes'), notes)
            )
        ),
        h(
            'div',
            { class: 'track-foot' },
            h('div', { class: 'row' }, h('a', { class: 'btn btn-sm btn-ghost', href: 'scholarship.html?id=' + item.scholarship_id }, 'Scholarship details'), h('a', { class: 'btn btn-sm btn-ghost', href: 'assistant.html?scholarship_id=' + item.scholarship_id }, icon('message-circle'), 'Ask assistant')),
            h('button', { class: 'btn btn-sm btn-danger', type: 'button', onclick: async () => { if (!confirm('Remove "' + item.scholarship_name + '" and its tasks from your applications?')) return; const ok = await act(() => api.post('tracker/delete', { id: item.id }), 'Removed from your applications.'); if (ok) { state.items = state.items.filter((i) => i.id !== item.id); recount(); drawBoard(); loadAddList(); } } }, icon('trash-2'), 'Remove')
        )
    );
}

function drawStrip() {
    const chip = (value, label, n) => h('button', { class: 'chip', type: 'button', 'aria-pressed': String(filter === value), onclick: () => { filter = value; drawStrip(); drawBoard(); } }, label + ' ', h('span', { class: 'badge' }, String(n)));
    mount(strip, chip('all', 'All', state.items.length), statusOptions.map((s) => chip(s.value, s.label, state.counts[s.value] || 0)));
}

function drawBoard() {
    const items = filter === 'all' ? state.items : state.items.filter((i) => i.status === filter);
    if (!state.items.length) {
        return mount(board, emptyState('list-checks', 'No applications yet', 'Save a scholarship from the finder or your recommendations. Each one gets a starter checklist built from its document list.', h('a', { class: 'btn btn-primary', href: 'finder.html' }, 'Find scholarships')));
    }
    if (!items.length) return mount(board, emptyState('filter', 'Nothing with this status', 'Change the status of an application or pick a different filter.'));
    mount(board, items.map(card));
}

async function loadAddList() {
    const list = await api.get('scholarships/list', { sort: 'name', per_page: 50 });
    const free = list.items.filter((s) => !state.items.some((i) => i.scholarship_id === s.id));
    addSelect.replaceChildren(h('option', { value: '' }, free.length ? 'Choose a scholarship to add' : 'All scholarships are already added'), ...free.map((s) => h('option', { value: s.id }, `${s.name} (${s.country})`)));
}

(async () => {
    const { options } = await initApp();
    statusOptions = options.tracker_statuses;
    mount(board, skeletons(2, '22rem'));
    state = await api.get('tracker/list');
    drawStrip();
    drawBoard();
    await loadAddList();

    addButton.addEventListener('click', async () => {
        if (!addSelect.value) return toast('Choose a scholarship first.', 'info');
        const data = await act(() => api.post('tracker/add', { scholarship_id: Number(addSelect.value) }), 'Added to your applications.');
        if (data) {
            state.items.unshift(data.item);
            recount();
            drawBoard();
            loadAddList();
        }
    });
})().catch((error) => mount(board, alertBox(error.message)));
