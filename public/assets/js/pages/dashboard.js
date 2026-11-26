/** dashboard.js - overview: progress, reminders, best matches */
import { api } from '../core/api.js';
import { initApp } from '../core/layout.js';
import { alertBox, badge, eligibilityBadge, emptyState, fmtDate, h, icon, mount, qs } from '../core/ui.js';

const STATUS_COLORS = {
    interested: '#A5B0C2', preparing: '#6F96FF', ready_to_apply: '#2F5BEA', submitted: '#7C6CF0',
    under_review: '#B07CF0', accepted: '#17835A', rejected: '#D14B4B',
};
const STATUS_LABELS = {
    interested: 'Interested', preparing: 'Preparing', ready_to_apply: 'Ready to apply', submitted: 'Submitted',
    under_review: 'Under review', accepted: 'Accepted', rejected: 'Rejected',
};

function statTile(value, label) {
    return h('div', { class: 'glass stat' }, h('b', {}, String(value)), h('span', {}, label));
}

function reminderItem(r) {
    const kind = r.urgency === 'urgent' ? 'bad' : r.urgency === 'soon' ? 'warn' : 'accent';
    return h(
        'li',
        { class: 'reminder' },
        h('div', { class: 'when' }, badge(r.days_left < 0 ? 'Overdue' : r.days_left === 0 ? 'Today' : r.days_left + ' d', kind, r.kind === 'task' ? 'list-checks' : 'clock')),
        h('div', {}, h('strong', {}, r.title), h('span', { class: 'sub' }, r.message + (r.scholarship_name ? ' ' + r.scholarship_name + '.' : ''))),
    );
}

(async () => {
    const { user } = await initApp();
    const data = await api.get('dashboard/summary');
    const page = qs('#page');
    const first = user.name.split(' ')[0];

    qs('#greeting').textContent = `Welcome back, ${first}`;
    const s = data.stats;
    qs('#summary-line').textContent = s.saved
        ? `You are tracking ${s.saved} scholarship${s.saved === 1 ? '' : 's'}${s.open_tasks ? ` with ${s.open_tasks} open task${s.open_tasks === 1 ? '' : 's'}` : ''}.`
        : 'Start by saving a few scholarships you like.';

    // Profile prompt
    const prompt = qs('#profile-prompt');
    if (!data.profile || !data.profile.onboarding_complete) {
        mount(prompt, h('div', { class: 'alert alert-warn', style: 'margin-bottom:1rem' }, icon('user-round-pen'), h('div', {}, h('p', {}, 'Finish your profile to get matches and eligibility checks.'), h('a', { class: 'btn btn-primary btn-sm', style: 'margin-top:.5rem', href: 'onboarding.html' }, 'Complete profile'))));
    }

    mount(qs('#stats'), statTile(s.saved, 'Saved'), statTile(s.in_progress, 'In preparation'), statTile(s.submitted, 'Submitted or in review'), statTile(s.matches, 'Open matches for you'));

    // Reminders
    mount(
        qs('#reminders'),
        data.reminders.length
            ? h('ul', { class: 'reminders' }, data.reminders.map(reminderItem))
            : emptyState('bell', 'Nothing due soon', 'Deadlines within 14 days and tasks due this week will show up here.', h('a', { class: 'btn btn-sm', href: 'calendar.html' }, 'Open calendar'))
    );

    // Top matches
    mount(
        qs('#matches'),
        data.top_matches.length
            ? h('ul', { class: 'reminders' }, data.top_matches.map((m) => h('li', { class: 'reminder' }, h('div', {}, h('a', { href: 'scholarship.html?id=' + m.id }, h('strong', {}, m.name)), h('span', { class: 'sub' }, m.country)), h('div', { style: 'margin-left:auto' }, eligibilityBadge(m.status, m.label)))))
            : emptyState('sparkles', 'No matches yet', 'Add your education level and interests to see scholarships that fit.', h('a', { class: 'btn btn-sm', href: 'onboarding.html' }, 'Set up profile'))
    );

    // Pipeline bar
    const counts = data.tracker_counts;
    const total = Object.values(counts).reduce((a, b) => a + b, 0);
    mount(
        qs('#pipeline'),
        total
            ? [
                  h('div', { class: 'status-bar', role: 'img', 'aria-label': 'Applications by status' }, Object.entries(counts).filter(([, n]) => n).map(([k, n]) => h('span', { style: `width:${(n / total) * 100}%;background:${STATUS_COLORS[k]}`, title: `${STATUS_LABELS[k]}: ${n}` }))),
                  h('div', { class: 'legend' }, Object.entries(counts).filter(([, n]) => n).map(([k, n]) => h('span', {}, h('i', { style: `background:${STATUS_COLORS[k]}` }), `${STATUS_LABELS[k]} ${n}`))),
              ]
            : h('p', { class: 'muted' }, 'Your applications will appear here once you save a scholarship.')
    );

    // Profile completeness
    if (data.profile) {
        mount(qs('#completeness'), h('p', { class: 'small muted', style: 'margin-bottom:.4rem' }, `Profile ${data.profile.completeness}% complete`), h('div', { class: 'progress', role: 'progressbar', 'aria-valuenow': data.profile.completeness, 'aria-valuemin': 0, 'aria-valuemax': 100 }, h('span', { style: `width:${data.profile.completeness}%` })));
    }
    void page; void fmtDate;
})().catch((error) => mount(qs('#page'), alertBox(error.message)));
