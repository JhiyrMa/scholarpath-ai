/**
 * scholarshipCard.js - one scholarship as a glass card (used by the finder,
 * recommendations and other lists). Returns a DOM element.
 */
import { api } from '../core/api.js';
import { h, icon, refreshIcons, badge, verificationBadge, deadlineBadge, fmtDate, toast, withBusy } from '../core/ui.js';
import { isInCompare, toggleCompare } from './compareTray.js';
import { categoryStyle } from '../core/categories.js';

/** Save button that adds the scholarship to the tracker. */
export function saveButton(s, { small = true, onSaved = null } = {}) {
    const cls = 'btn' + (small ? ' btn-sm' : '');
    if (s.tracker_status) {
        return h('a', { class: cls + ' btn-ghost', href: 'tracker.html' }, icon('check'), 'In my applications');
    }
    const button = h('button', { class: cls, type: 'button' }, icon('bookmark-plus'), 'Save');
    button.addEventListener('click', () =>
        withBusy(button, async () => {
            try {
                await api.post('tracker/add', { scholarship_id: s.id });
                toast('Saved. Find it under My applications.', 'success');
            } catch (error) {
                if (error.status !== 409) return toast(error.message, 'error');
            }
            s.tracker_status = 'interested';
            const replacement = saveButton(s, { small, onSaved });
            button.replaceWith(replacement);
            refreshIcons();
            if (onSaved) onSaved(s);
        })
    );
    return button;
}

export function compareButton(s) {
    const button = h('button', { class: 'btn btn-sm btn-ghost', type: 'button', 'aria-pressed': String(isInCompare(s.id)) });
    const draw = () => {
        const on = isInCompare(s.id);
        button.setAttribute('aria-pressed', String(on));
        button.replaceChildren(icon(on ? 'square-check' : 'square'), 'Compare');
        refreshIcons();
    };
    button.addEventListener('click', () => {
        toggleCompare(s);
        draw();
    });
    draw();
    return button;
}

/**
 * @param {object} s   scholarship from the API
 * @param {object} opts { extra: Node[] shown under the facts, compare: bool }
 */
export function scholarshipCard(s, opts = {}) {
    const { extra = [], compare = true } = opts;
    const deadlineText = s.deadline ? fmtDate(s.deadline) : s.deadline_note || 'No fixed deadline';

    const style = categoryStyle(s.category);
    return h(
        'article',
        { class: 'glass sch-card' + (s.featured ? ' is-featured' : '') },
        h(
            'div',
            { class: 'sch-head' },
            h('span', { class: 'icon-chip tone-' + style.tone, title: s.category_label }, icon(style.icon)),
            h(
                'div',
                {},
                h(
                    'div',
                    { class: 'sch-top' },
                    h('span', { class: 'sch-country' }, icon('map-pin'), s.country),
                    verificationBadge(s)
                ),
                h('h3', {}, h('a', { href: 'scholarship.html?id=' + s.id }, s.name)),
                h('p', { class: 'sch-org' }, s.organization)
            )
        ),
        h('div', { class: 'sch-tags' }, badge(s.funding_label, s.funding_type === 'full' ? 'accent' : 'outline'), badge(s.category_label, 'outline'), badge(s.study_level_label, 'outline')),
        h(
            'dl',
            { class: 'sch-facts' },
            h('div', {}, h('dt', {}, 'Funding'), h('dd', {}, s.funding_summary)),
            h('div', {}, h('dt', {}, 'Open to'), h('dd', {}, s.levels_label)),
            h('div', {}, h('dt', {}, 'Deadline'), h('dd', {}, deadlineText + ' ', deadlineBadge(s)))
        ),
        h('p', { class: 'sch-summary' }, s.eligibility_summary),
        ...extra,
        h(
            'div',
            { class: 'sch-actions' },
            h('a', { class: 'btn btn-sm btn-primary', href: 'scholarship.html?id=' + s.id }, 'View details'),
            saveButton(s),
            compare ? compareButton(s) : null,
            h('a', { class: 'btn btn-sm btn-ghost', href: s.official_url, target: '_blank', rel: 'noopener noreferrer' }, icon('external-link'), 'Example link')
        )
    );
}
