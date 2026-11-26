/** finder.js - scholarship search with filters, sorting and paging */
import { api } from '../core/api.js';
import { initApp } from '../core/layout.js';
import { alertBox, debounce, emptyState, fillSelect, h, icon, mount, qs, skeletons, toast, urlParams } from '../core/ui.js';
import { initCompareTray } from '../modules/compareTray.js';
import { scholarshipCard } from '../modules/scholarshipCard.js';

const form = document.getElementById('filters');
const results = document.getElementById('results');
const count = document.getElementById('result-count');
const pager = document.getElementById('pager');
const FILTERS = ['q', 'rank', 'country', 'field', 'funding_type', 'category', 'study_level', 'app_status', 'verification', 'sort'];
let page = 1;
let requestId = 0;

function currentFilters() {
    const values = {};
    FILTERS.forEach((name) => (values[name] = form.elements[name].value));
    return values;
}

async function load() {
    const myRequest = ++requestId;
    const filters = currentFilters();
    mount(results, skeletons(4, '16rem'));
    try {
        const data = await api.get('scholarships/list', { ...filters, page });
        if (myRequest !== requestId) return; // a newer search replaced this one

        // keep the address bar in sync so results can be bookmarked and shared
        const params = new URLSearchParams();
        Object.entries(filters).forEach(([k, v]) => v && params.set(k, v));
        history.replaceState(null, '', params.toString() ? '?' + params : location.pathname);

        count.textContent = data.total === 0 ? 'No scholarships found' : `${data.total} scholarship${data.total === 1 ? '' : 's'}`;
        if (!data.items.length) {
            mount(results, emptyState('search-x', 'No scholarships match these filters', 'Try removing a filter or searching a broader keyword.', h('button', { class: 'btn', type: 'button', onclick: reset }, 'Clear all filters')));
            mount(pager);
            return;
        }
        mount(results, data.items.map((s) => scholarshipCard(s)));
        drawPager(data);
    } catch (error) {
        if (myRequest === requestId) mount(results, alertBox(error.message));
    }
}

function drawPager(data) {
    if (data.total_pages <= 1) return mount(pager);
    mount(
        pager,
        h('button', { class: 'btn btn-sm', type: 'button', disabled: data.page <= 1, onclick: () => go(data.page - 1) }, icon('chevron-left'), 'Previous'),
        h('span', { class: 'muted' }, `Page ${data.page} of ${data.total_pages}`),
        h('button', { class: 'btn btn-sm', type: 'button', disabled: data.page >= data.total_pages, onclick: () => go(data.page + 1) }, 'Next', icon('chevron-right'))
    );
}

function go(n) {
    page = n;
    load();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function reset() {
    form.reset();
    page = 1;
    load();
}

(async () => {
    const { options, user } = await initApp({ guest: true });
    if (!user) document.getElementById('use-profile').classList.add('hidden');
    initCompareTray();

    const initial = Object.fromEntries(urlParams());
    const years = Array.from({ length: 6 }, (_, i) => ({ value: String(8 + i), label: 'Year ' + (8 + i) }));
    fillSelect(form.rank, years, 'Any level', initial.rank || '');
    fillSelect(form.country, options.countries, 'Any country', initial.country || '');
    fillSelect(form.field, options.fields, 'Any field', initial.field || '');
    fillSelect(form.funding_type, options.funding_types, 'Any funding', initial.funding_type || '');
    fillSelect(form.category, options.categories, 'Any category', initial.category || '');
    fillSelect(form.study_level, options.study_levels, 'Any program type', initial.study_level || '');
    fillSelect(form.app_status, options.application_statuses, 'Any status', initial.app_status || '');
    fillSelect(form.verification, [{ value: 'verified', label: 'Verified' }, { value: 'unverified_sample', label: 'Unverified sample' }, { value: 'expired', label: 'Expired / outdated' }], 'Any verification', initial.verification || '');
    form.q.value = initial.q || '';
    if (initial.sort) form.sort.value = initial.sort;

    form.addEventListener('submit', (e) => e.preventDefault());
    form.addEventListener('change', () => { page = 1; load(); });
    form.q.addEventListener('input', debounce(() => { page = 1; load(); }, 350));
    document.getElementById('clear-filters').addEventListener('click', reset);

    document.getElementById('use-profile').addEventListener('click', async () => {
        try {
            const { profile } = await api.get('profile/get');
            if (!profile || !profile.level_rank) return toast('Add your education level to your profile first.', 'info');
            form.rank.value = String(profile.level_rank);
            if (profile.intended_major && [...form.field.options].some((o) => o.value === profile.intended_major)) form.field.value = profile.intended_major;
            page = 1;
            load();
            toast('Filters set from your profile.', 'success');
        } catch (error) {
            toast(error.message, 'error');
        }
    });

    load();
})().catch((error) => mount(results, alertBox(error.message)));

void qs;
