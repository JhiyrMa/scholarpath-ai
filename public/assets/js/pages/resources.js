/** resources.js - public guides page. The document checklist remembers ticks in this browser. */
import { initApp } from '../core/layout.js';
import { h, mount } from '../core/ui.js';

await initApp({ guest: true });

const DOCS = [
    ['Passport', 'Valid for at least 6 months beyond your planned study dates.'],
    ['School reports / transcripts', 'Official copies, with certified translations if not in English.'],
    ['Personal statement or motivation letter', 'Your own words, tailored to each scholarship.'],
    ['Recommendation letters (1-2)', 'Ask teachers 3-4 weeks ahead and share a short summary of your activities.'],
    ['English test result', 'IELTS, TOEFL or the test the scholarship accepts.'],
    ['CV / résumé', 'One page: education, achievements, activities, skills.'],
    ['Proof of enrolment', 'A letter from your school confirming your year.'],
    ['Passport-style photo', 'Check the size and background the application asks for.'],
    ['Portfolio or project summary', 'For arts, design, research and STEM awards.'],
    ['Proof of family income', 'Only for need-based scholarships.'],
];

const KEY = 'sp-doc-checklist';
function load() {
    try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; }
}
function save(list) {
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch { /* not remembered: fine */ }
}

const done = new Set(load());
mount(
    document.getElementById('doc-checklist'),
    DOCS.map(([name, note]) =>
        h(
            'li',
            {},
            h(
                'label',
                {},
                h('input', { type: 'checkbox', checked: done.has(name), onchange: (e) => { e.target.checked ? done.add(name) : done.delete(name); save([...done]); } }),
                h('span', {}, name, h('small', {}, note))
            )
        )
    )
);
