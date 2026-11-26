/** compare.js - side-by-side comparison of up to three scholarships */
import { api } from '../core/api.js';
import { initApp } from '../core/layout.js';
import { alertBox, emptyState, fillSelect, h, icon, mount, urlParams, verificationBadge } from '../core/ui.js';
import { compareList } from '../modules/compareTray.js';

const pickers = [1, 2, 3].map((n) => document.getElementById('pick-' + n));
const out = document.getElementById('out');

function cell(values) {
    if (values.length === 1) return h('p', {}, values[0]);
    return h('ul', {}, values.map((v) => h('li', {}, v)));
}

function render(data) {
    const head = h(
        'tr',
        {},
        h('th', { scope: 'col' }, h('span', { class: 'visually-hidden' }, 'Criteria')),
        data.items.map((s) =>
            h('th', { scope: 'col' }, h('h3', {}, h('a', { href: 'scholarship.html?id=' + s.id }, s.name)), h('p', { class: 'small muted', style: 'margin:0 0 .4rem' }, s.organization), verificationBadge({ verification_status: s.verification_status, verification_label: s.verification_status === 'verified' ? 'Verified' : s.verification_status === 'expired' ? 'Expired / outdated' : 'Unverified sample' }))
        )
    );
    const rows = data.rows.map((r) =>
        h('tr', { class: r.differs ? 'differs' : '' }, h('th', { scope: 'row' }, r.label, r.differs ? h('span', { class: 'visually-hidden' }, ' (differs)') : null), r.values.map((v) => h('td', {}, cell(v))))
    );
    mount(
        out,
        data.highlights.length
            ? h('section', { class: 'glass pad', style: 'margin-bottom:1rem' }, h('h2', {}, 'What stands out'), h('ul', { class: 'highlights' }, data.highlights.map((t) => h('li', {}, icon('arrow-right'), h('span', {}, t)))))
            : null,
        h('p', { class: 'small muted' }, 'Rows with a blue background are different between these scholarships.'),
        h('div', { class: 'glass compare-wrap' }, h('table', { class: 'compare-table' }, h('thead', {}, head), h('tbody', {}, rows))),
        h('div', { class: 'row', style: 'margin-top:1rem' }, data.items.map((s) => h('a', { class: 'btn btn-sm', href: s.official_url, target: '_blank', rel: 'noopener noreferrer' }, icon('external-link'), s.name)))
    );
}

async function run() {
    const ids = [...new Set(pickers.map((p) => p.value).filter(Boolean))];
    history.replaceState(null, '', ids.length ? '?ids=' + ids.join(',') : location.pathname);
    if (ids.length < 2) return mount(out, emptyState('columns-3', 'Pick two or three scholarships', 'Choose them above to see funding, levels, deadlines, documents and restrictions side by side.'));
    try {
        render(await api.get('compare/compare', { ids: ids.join(',') }));
    } catch (error) {
        mount(out, alertBox(error.message));
    }
}

(async () => {
    await initApp({ guest: true });
    const list = await api.get('scholarships/list', { sort: 'name', per_page: 50 });
    const items = list.items.map((s) => ({ value: String(s.id), label: `${s.name} (${s.country})` }));
    const fromUrl = (urlParams().get('ids') || '').split(',').filter(Boolean);
    const initial = fromUrl.length ? fromUrl : compareList().map((x) => String(x.id));
    pickers.forEach((p, i) => {
        fillSelect(p, items, i === 0 ? 'Choose a scholarship' : 'Add another (optional)', initial[i] || '');
        p.addEventListener('change', run);
    });
    await run();
})().catch((error) => mount(out, alertBox(error.message)));
