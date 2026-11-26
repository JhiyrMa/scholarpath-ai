/** eligibility.js - pick a scholarship and compare its rules with your profile */
import { api } from '../core/api.js';
import { initApp } from '../core/layout.js';
import { alertBox, badge, emptyState, h, icon, mount, skeletons, urlParams, verificationBadge, withBusy } from '../core/ui.js';
import { eligibilityPanel } from '../modules/eligibilityPanel.js';
import { renderMarkdown } from '../modules/markdown.js';
import { saveButton } from '../modules/scholarshipCard.js';

const select = document.getElementById('sch-select');
const result = document.getElementById('result');

async function check(id) {
    if (!id) return mount(result, emptyState('badge-check', 'Choose a scholarship', 'We compare its requirements with your profile and explain every result.'));
    mount(result, skeletons(1, '22rem'));
    history.replaceState(null, '', '?id=' + id);
    const { scholarship: s } = await api.get('eligibility/check', { scholarship_id: id });

    const explainBox = h('div', {});
    const explainButton = h('button', { class: 'btn', type: 'button' }, icon('sparkles'), 'Explain this in simple words');
    explainButton.addEventListener('click', () =>
        withBusy(explainButton, async () => {
            try {
                const data = await api.post('assistant/chat', { message: "Explain this scholarship's eligibility requirements for me in simple words, and tell me what to do next.", scholarship_id: s.id });
                mount(explainBox, h('div', { class: 'glass pad', style: 'margin-top:1rem' }, renderMarkdown(data.reply), h('p', { class: 'small muted', style: 'margin:1rem 0 0' }, data.mode === 'live' ? 'Written by Claude from your scholarship record and the check above.' : 'Demo Mode: built from rules and your scholarship record.')));
            } catch (error) {
                mount(explainBox, alertBox(error.message));
            }
        })
    );

    mount(
        result,
        h(
            'div',
            { class: 'glass-strong pad' },
            h('div', { class: 'row row-between', style: 'margin-bottom:1rem' }, h('div', {}, h('h2', { style: 'margin-bottom:.25rem' }, h('a', { href: 'scholarship.html?id=' + s.id, style: 'color:inherit' }, s.name)), h('p', { class: 'muted', style: 'margin:0' }, s.organization + ' · ' + s.country)), verificationBadge(s)),
            s.has_profile ? null : h('div', { class: 'alert alert-warn', style: 'margin-bottom:1rem' }, icon('user-round-pen'), h('p', {}, 'Your profile has no education level yet, so most requirements cannot be checked. ', h('a', { href: 'onboarding.html' }, 'Complete your profile'), '.')),
            eligibilityPanel(s.eligibility),
            h('div', { class: 'row', style: 'margin-top:1.25rem' }, explainButton, saveButton(s, { small: false }), h('a', { class: 'btn btn-ghost', href: 'scholarship.html?id=' + s.id }, 'Full details')),
            explainBox
        )
    );
}

(async () => {
    await initApp();
    const list = await api.get('scholarships/list', { sort: 'name', per_page: 50 });
    select.replaceChildren(h('option', { value: '' }, 'Choose a scholarship'), ...list.items.map((s) => h('option', { value: s.id }, `${s.name} (${s.country})`)));
    const initial = urlParams().get('id');
    if (initial) select.value = initial;
    select.addEventListener('change', () => check(select.value).catch((e) => mount(result, alertBox(e.message))));
    await check(select.value);
})().catch((error) => mount(result, alertBox(error.message)));

void badge;
