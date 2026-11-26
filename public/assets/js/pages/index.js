/** index.js - public landing page: header buttons and the interactive eligibility demo. */
import { api } from '../core/api.js';
import { loadSession } from '../core/auth.js';
import { categoryStyle } from '../core/categories.js';
import { DEFAULT_OPTIONS } from '../core/defaults.js';
import { scholarshipCard } from '../modules/scholarshipCard.js';
import { themeToggleButton } from '../core/theme.js';
import { h, icon, mount, refreshIcons } from '../core/ui.js';

// ---- Demo data (pure example, not from the database) -------------------------
const STUDENTS = [
    { key: 'a', label: 'Year 10', level: 10, avg: 88, ielts: 6.5 },
    { key: 'b', label: 'Year 12', level: 12, avg: 84, ielts: 6.5 },
    { key: 'c', label: 'Year 12, no test yet', level: 12, avg: 84, ielts: null },
];
const RULES = { minLevel: 11, maxLevel: 13, minAvg: 80, ielts: 6.0 };

function evaluate(s) {
    const checks = [];
    if (s.level < RULES.minLevel) {
        checks.push({ state: 'fail', title: 'Education level', text: `This scholarship requires Year ${RULES.minLevel}-${RULES.maxLevel}. You're currently in Year ${s.level}, so you don't meet the education-level requirement yet.` });
    } else {
        checks.push({ state: 'pass', title: 'Education level', text: `Year ${s.level} is within the required range (Year ${RULES.minLevel}-${RULES.maxLevel}).` });
    }
    checks.push(
        s.avg >= RULES.minAvg
            ? { state: 'pass', title: 'Academic average', text: `Your average (${s.avg}%) meets the minimum of ${RULES.minAvg}%.` }
            : { state: 'fail', title: 'Academic average', text: `The minimum is ${RULES.minAvg}%.` }
    );
    if (s.ielts === null) {
        checks.push({ state: 'unknown', title: 'English language', text: `The scholarship asks for IELTS ${RULES.ielts.toFixed(1)} or higher, but no score is on the profile yet.` });
    } else {
        checks.push({ state: s.ielts >= RULES.ielts ? 'pass' : 'fail', title: 'English language', text: `Your IELTS score (${s.ielts.toFixed(1)}) meets the minimum of ${RULES.ielts.toFixed(1)}.` });
    }
    let verdict;
    if (checks.some((c) => c.state === 'fail')) verdict = { label: 'Not Eligible', cls: 'is-bad', icon: 'circle-x' };
    else if (checks.some((c) => c.state === 'unknown')) verdict = { label: 'Potentially Eligible', cls: 'is-warn', icon: 'circle-dot' };
    else verdict = { label: 'Eligible', cls: 'is-good', icon: 'circle-check' };
    return { checks, verdict };
}

function initDemo() {
    const picker = document.getElementById('demo-picker');
    const out = document.getElementById('demo-out');
    let current = 'a';

    function draw() {
        const student = STUDENTS.find((s) => s.key === current);
        const { checks, verdict } = evaluate(student);
        const icons = { pass: 'check', fail: 'x', unknown: 'help-circle' };
        mount(
            picker,
            STUDENTS.map((s) => h('button', { type: 'button', 'aria-pressed': String(s.key === current), onclick: () => { current = s.key; draw(); } }, s.label))
        );
        mount(
            out,
            h('div', { class: 'demo-verdict ' + verdict.cls, 'aria-live': 'polite' }, h('span', { class: 'dot' }, icon(verdict.icon)), verdict.label),
            h(
                'ul',
                { class: 'checks', style: 'margin-top:0' },
                checks.map((c) => h('li', { class: 'check check-' + c.state }, h('span', { class: 'ico' }, icon(icons[c.state])), h('div', {}, h('h4', {}, c.title), h('p', { class: 'why' }, c.text))))
            )
        );
    }
    draw();
}

// ---- Short descriptions for the type tiles ---------------------------------------------
const TYPE_TEXT = {
    academic_merit: 'Rewards strong grades and results.',
    need_based: 'Support for students who need financial help.',
    stem: 'Science, technology, engineering and maths.',
    arts_humanities: 'Art, design, writing, history and culture.',
    leadership: 'For students who lead and serve others.',
    government: 'Funded by governments and public bodies.',
    university: 'Awards offered directly by universities.',
    exchange_program: 'Live and learn abroad for a term or year.',
    summer_program: 'Short courses and camps in the holidays.',
    sports: 'For athletes at school or national level.',
    research: 'Lab placements and early research experience.',
    language_culture: 'Languages, translation and cultural study.',
    diversity_inclusion: 'Widening access for under-represented students.',
    entrepreneurship: 'For young founders and business thinkers.',
    vocational: 'Technical skills, trades and diplomas.',
    music_performing: 'Music, theatre, dance and performance.',
};

// ---- Header: buttons depend on whether the visitor is signed in --------------------------
function initHeader() {
    const slot = document.getElementById('header-actions');
    const heroCta = document.getElementById('hero-cta');
    const ctaActions = document.getElementById('cta-actions');
    const theme = themeToggleButton();
    document.documentElement.dataset.guest = '';
    mount(slot, theme, h('a', { class: 'btn btn-primary btn-sm', href: 'dashboard.html' }, 'Open demo'));
    mount(heroCta, h('a', { class: 'btn btn-primary', href: 'dashboard.html' }, 'Explore dashboard'), h('a', { class: 'btn', href: 'recommendations.html' }, 'See sample matches'));
    mount(ctaActions, h('a', { class: 'btn btn-primary btn-lg', href: 'dashboard.html' }, 'Explore dashboard'), h('a', { class: 'btn btn-lg', href: 'finder.html' }, 'Find scholarships'));
}

// ---- Page content from the database (the page still works when it cannot be reached) -------
function typeTiles(categories) {
    mount(
        document.getElementById('type-tiles'),
        categories.map((c) => {
            const style = categoryStyle(c.value);
            return h(
                'a',
                { class: 'tile tone-' + style.tone, href: 'finder.html?category=' + encodeURIComponent(c.value) },
                h('span', { class: 'icon-chip' }, icon(style.icon)),
                h('div', {}, h('h3', {}, c.label), h('p', {}, TYPE_TEXT[c.value] || '')),
                h('span', { class: 'more' }, typeof c.count === 'number' ? `${c.count} scholarship${c.count === 1 ? '' : 's'}` : 'Browse', icon('arrow-right'))
            );
        })
    );
}

async function initContent() {
    // Tiles work even offline: they fall back to the built-in list of types.
    typeTiles(DEFAULT_OPTIONS.categories);
    refreshIcons();

    let data;
    try {
        data = await api.get('scholarships/overview');
    } catch {
        return; // keep the offline version
    }

    const stats = data.stats;
    document.getElementById('stats-section').classList.remove('hidden');
    mount(
        document.getElementById('stats'),
        [
            [stats.scholarships, 'scholarships listed'],
            [stats.countries, 'destination countries'],
            [stats.types, 'scholarship types'],
            [stats.fully_funded, 'fully funded'],
        ].map(([n, label]) => h('div', {}, h('b', {}, String(n)), h('span', {}, label)))
    );

    // Show every type, with counts, in the order of the built-in list
    const counts = Object.fromEntries(data.categories.map((c) => [c.value, c.count]));
    typeTiles(DEFAULT_OPTIONS.categories.map((c) => ({ ...c, count: counts[c.value] ?? 0 })));

    if (data.featured.length) {
        document.getElementById('featured-section').classList.remove('hidden');
        mount(document.getElementById('featured'), data.featured.slice(0, 6).map((s) => scholarshipCard(s, { compare: false })));
    }
    if (data.countries.length) {
        document.getElementById('countries-section').classList.remove('hidden');
        mount(
            document.getElementById('country-chips'),
            data.countries.map((c) => h('a', { href: 'finder.html?country=' + encodeURIComponent(c.country) }, icon('map-pin'), c.country, h('small', {}, String(c.count))))
        );
    }
}

initDemo();
initHeader();
initContent();
