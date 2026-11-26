/** recommendations.js - personalised matches with explanations */
import { api } from '../core/api.js';
import { initApp } from '../core/layout.js';
import { alertBox, badge, eligibilityBadge, emptyState, h, icon, mount, skeletons } from '../core/ui.js';
import { initCompareTray } from '../modules/compareTray.js';
import { scholarshipCard } from '../modules/scholarshipCard.js';

const list = document.getElementById('list');
const meta = document.getElementById('meta');

function details(elig) {
    const sections = [];
    if (elig.satisfied.length) sections.push(h('div', {}, h('strong', {}, 'You meet'), h('ul', {}, elig.satisfied.map((t) => h('li', {}, t)))));
    if (elig.unmet.length) sections.push(h('div', {}, h('strong', {}, 'You do not meet'), h('ul', {}, elig.unmet.map((t) => h('li', {}, t)))));
    if (elig.missing.length) sections.push(h('div', {}, h('strong', {}, 'Still missing from your profile'), h('ul', {}, elig.missing.map((t) => h('li', {}, t)))));
    if (elig.improvements.length) sections.push(h('div', {}, h('strong', {}, 'What you can do'), h('ul', {}, elig.improvements.map((t) => h('li', {}, t)))));
    return h('details', { class: 'more' }, h('summary', {}, 'Requirement details'), ...sections);
}

(async () => {
    await initApp();
    initCompareTray();
    mount(list, skeletons(3, '18rem'));
    let data;
    try {
        data = await api.get('recommendations/generate', { limit: 9 });
    } catch (error) {
        if (error.status === 409) {
            return mount(list, emptyState('user-round-pen', 'Set up your profile first', 'We need your education level and interests to find matches.', h('a', { class: 'btn btn-primary', href: 'onboarding.html' }, 'Complete my profile')));
        }
        throw error;
    }

    const modeText = {
        live: 'Explanations are written by Claude, using only the scholarship records below.',
        demo: 'Demo Mode: explanations are built from rules and the scholarship records below.',
        demo_fallback: 'The AI service was unavailable, so explanations were built from rules instead.',
    }[data.ai_mode];
    mount(
        meta,
        h('p', { class: 'muted' }, `Ranked from ${data.considered} open scholarships that you are not ruled out of. `, modeText),
        data.tips.length ? h('div', { class: 'alert' }, icon('lightbulb'), h('div', {}, h('p', {}, 'Better matches with more detail:'), h('ul', { style: 'margin:.25rem 0 0' }, data.tips.map((t) => h('li', {}, t))), h('a', { href: 'onboarding.html' }, 'Update my profile'))) : null
    );

    if (!data.items.length) {
        return mount(list, emptyState('search-x', 'No open matches right now', 'Every scholarship in our records is either closed or does not fit your education level yet. Browse all scholarships or check back later.', h('a', { class: 'btn', href: 'finder.html' }, 'Browse all scholarships')));
    }
    mount(
        list,
        data.items.map((s) =>
            scholarshipCard(s, {
                extra: [
                    h('div', { class: 'row' }, eligibilityBadge(s.eligibility.status, s.eligibility.label)),
                    s.ai_summary ? h('p', { class: 'match-why' }, h('strong', {}, 'Why it fits: '), s.ai_summary) : null,
                    details(s.eligibility),
                ],
            })
        )
    );
})().catch((error) => mount(list, alertBox(error.message)));

void badge;
