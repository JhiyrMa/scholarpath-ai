/**
 * eligibilityPanel.js - shows the result of the rule-based eligibility check:
 * the verdict, every requirement with the reason, what is missing, and what to do next.
 */
import { h, icon } from '../core/ui.js';

const VERDICT_ICON = {
    eligible: 'circle-check',
    potentially_eligible: 'circle-dot',
    not_eligible: 'circle-x',
    more_info_required: 'circle-help',
};
const CHECK_ICON = { pass: 'check', fail: 'x', unknown: 'help-circle', manual: 'user-check' };
const CHECK_WORD = { pass: 'Met', fail: 'Not met', unknown: 'Cannot check yet', manual: 'You confirm this' };

export function eligibilityPanel(elig, { showProfileLink = true } = {}) {
    const wrap = h('div', {});

    wrap.append(
        h(
            'div',
            { class: 'verdict verdict-' + elig.status },
            h('span', { class: 'dot' }, icon(VERDICT_ICON[elig.status] || 'info')),
            h('div', {}, h('h3', {}, elig.label), h('p', {}, elig.summary))
        )
    );

    for (const warning of elig.warnings || []) {
        wrap.append(h('div', { class: 'alert alert-warn', style: 'margin-top:1rem', role: 'note' }, icon('triangle-alert'), h('p', {}, warning)));
    }

    wrap.append(
        h(
            'ul',
            { class: 'checks', 'aria-label': 'Requirement by requirement' },
            elig.checks.map((c) =>
                h(
                    'li',
                    { class: 'check check-' + c.status },
                    h('span', { class: 'ico' }, icon(CHECK_ICON[c.status] || 'info')),
                    h(
                        'div',
                        {},
                        h('h4', {}, c.label, ' ', h('span', { class: 'small muted' }, '(' + CHECK_WORD[c.status] + ')')),
                        h('p', { class: 'req' }, 'Requirement: ' + c.requirement),
                        h('p', { class: 'why' }, c.detail)
                    )
                )
            )
        )
    );

    if (elig.missing.length) {
        wrap.append(
            h(
                'div',
                { class: 'next-steps' },
                h('h3', {}, 'Information we still need'),
                h('ul', {}, elig.missing.map((m) => h('li', {}, m))),
                showProfileLink ? h('a', { class: 'btn btn-sm', href: 'onboarding.html' }, icon('user-round-pen'), 'Update my profile') : null
            )
        );
    }
    if (elig.improvements.length) {
        wrap.append(
            h('div', { class: 'next-steps' }, h('h3', {}, 'What you can do'), h('ul', {}, elig.improvements.map((m) => h('li', {}, m))))
        );
    }
    return wrap;
}
