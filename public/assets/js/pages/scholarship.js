/** scholarship.js - full details of one scholarship plus your eligibility */
import { api } from '../core/api.js';
import { initApp } from '../core/layout.js';
import { alertBox, badge, deadlineBadge, emptyState, fmtDate, h, icon, mount, qs, toast, urlParams, verificationBadge } from '../core/ui.js';
import { eligibilityPanel } from '../modules/eligibilityPanel.js';
import { compareButton, saveButton } from '../modules/scholarshipCard.js';
import { initCompareTray } from '../modules/compareTray.js';

const root = document.getElementById('detail');

function list(items, iconName = 'check') {
    return h('ul', { class: 'tick-list' }, items.map((t) => h('li', {}, icon(iconName), h('span', {}, t))));
}

function render(s) {
    document.title = s.name + ' | ScholarPath AI';
    const deadline = s.deadline ? `${fmtDate(s.deadline)}` : s.deadline_note || 'No fixed deadline';

    const left = h(
        'div',
        { class: 'stack' },
        s.verification_status !== 'verified'
            ? h('div', { class: 'alert alert-warn', role: 'note' }, icon('flask-conical'), h('p', {}, s.verification_status === 'expired' ? 'This record is marked expired or outdated. Check the official website for the current programme.' : 'This is a sample record that has not been verified against the official source. Always confirm the details on the official website before applying.'))
            : null,
        h('section', { class: 'glass pad' }, h('h2', {}, 'About this scholarship'), h('p', {}, s.description)),
        h(
            'section',
            { class: 'glass pad' },
            h('h2', {}, 'Key facts'),
            h(
                'dl',
                { class: 'info-list' },
                h('div', {}, h('dt', {}, 'Funding'), h('dd', {}, s.funding_label + ': ' + s.funding_summary)),
                h('div', {}, h('dt', {}, 'Open to'), h('dd', {}, s.levels_label)),
                h('div', {}, h('dt', {}, 'Program type'), h('dd', {}, s.study_level_label)),
                h('div', {}, h('dt', {}, 'Fields of study'), h('dd', {}, s.fields.length ? s.fields.join(', ') : 'Any')),
                h('div', {}, h('dt', {}, 'Minimum average'), h('dd', {}, s.min_percent !== null ? s.min_percent + '%' : 'None listed')),
                h('div', {}, h('dt', {}, 'Language'), h('dd', {}, s.language_test ? `${s.language_test} ${s.min_language_score} or higher` : 'None listed')),
                h('div', {}, h('dt', {}, 'Deadline'), h('dd', {}, deadline + ' ', deadlineBadge(s))),
                h('div', {}, h('dt', {}, 'Last verified'), h('dd', {}, s.last_verified_at ? fmtDate(s.last_verified_at) : 'Not verified yet'))
            )
        ),
        h(
            'div',
            { class: 'grid grid-2' },
            s.benefits_list.length ? h('section', { class: 'glass pad' }, h('h3', {}, 'Benefits'), list(s.benefits_list)) : null,
            s.restrictions_list.length || s.manual_criteria ? h('section', { class: 'glass pad' }, h('h3', {}, 'Restrictions and extra requirements'), list([...s.restrictions_list, ...(s.manual_criteria ? [s.manual_criteria] : [])], 'circle-alert')) : null
        ),
        s.documents.length ? h('section', { class: 'glass pad' }, h('h3', {}, 'Documents to prepare'), list(s.documents.map((d) => d.name + (d.is_required ? '' : ' (optional)')), 'file-text')) : null,
        s.how_to_apply_list && s.how_to_apply_list.length ? h('section', { class: 'glass pad' }, h('h3', {}, 'How to apply'), h('ol', { class: 'steps-list' }, s.how_to_apply_list.map((t) => h('li', {}, h('span', {}, t))))) : null
    );

    const right = h(
        'aside',
        { class: 'stack' },
        h(
            'section',
            { class: 'glass-strong pad' },
            h('h2', {}, 'Can you apply?'),
            s.is_guest
                ? h('div', {}, h('p', {}, 'This showcase uses a sample student profile. Open the demo profile to explore how changing education level, grades and interests affects the sample eligibility checks.'), h('div', { class: 'row' }, h('a', { class: 'btn btn-primary', href: 'onboarding.html' }, 'Edit demo profile')))
                : s.has_profile
                  ? eligibilityPanel(s.eligibility)
                  : h('div', {}, h('p', {}, 'Add your education level and details to see how you match.'), h('a', { class: 'btn btn-primary', href: 'onboarding.html' }, 'Set up my profile'))
        ),
        h(
            'section',
            { class: 'glass pad' },
            h('h3', {}, 'Next steps'),
            h(
                'div',
                { class: 'stack', style: 'gap:.5rem' },
                h('a', { class: 'btn btn-block', href: 'assistant.html?scholarship_id=' + s.id }, icon('message-circle'), 'Ask the assistant about this'),
                h('a', { class: 'btn btn-block', href: 'guidance.html?scholarship_id=' + s.id }, icon('pen-line'), 'Get application help'),
                h('a', { class: 'btn btn-block', href: 'eligibility.html?id=' + s.id }, icon('badge-check'), 'Open in eligibility checker')
            )
        )
    );

    mount(
        root,
        h('p', {}, h('a', { href: 'finder.html' }, icon('arrow-left'), ' All scholarships')),
        h(
            'div',
            { class: 'detail-head' },
            h(
                'div',
                {},
                h('div', { class: 'row', style: 'margin-bottom:.5rem' }, badge(s.country, 'outline', 'map-pin'), verificationBadge(s), badge(s.funding_label, s.funding_type === 'full' ? 'accent' : 'outline')),
                h('h1', {}, s.name),
                h('p', { class: 'muted' }, s.organization)
            ),
            h('div', { class: 'row' }, saveButton(s, { small: false }), compareButton(s), h('button', { class: 'btn btn-ghost', type: 'button', onclick: () => navigator.clipboard?.writeText(location.href).then(() => toast('Link copied.', 'success')) }, icon('share-2'), 'Share'), h('a', { class: 'btn btn-primary', href: s.official_url, target: '_blank', rel: 'noopener noreferrer' }, icon('external-link'), 'Example link'))
        ),
        h('div', { class: 'detail-grid' }, left, right)
    );
}

(async () => {
    await initApp({ guest: true });
    initCompareTray();
    const id = Number(urlParams().get('id'));
    if (!id) return mount(root, emptyState('circle-help', 'No scholarship selected', 'Choose one from the finder.', h('a', { class: 'btn btn-primary', href: 'finder.html' }, 'Find scholarships')));
    const data = await api.get('scholarships/detail', { id });
    render(data.scholarship);
})().catch((error) => mount(root, alertBox(error.message), h('p', {}, h('a', { href: 'finder.html' }, 'Back to scholarships'))));

void qs;
