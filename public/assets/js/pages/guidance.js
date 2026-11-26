/** guidance.js - application writing help: guides and feedback on a draft */
import { api } from '../core/api.js';
import { initApp } from '../core/layout.js';
import { alertBox, clearFieldErrors, emptyState, fillSelect, h, icon, mount, showFieldErrors, skeletons, toast, urlParams, withBusy } from '../core/ui.js';
import { renderMarkdown } from '../modules/markdown.js';

const form = document.getElementById('guidance-form');
const out = document.getElementById('output');
const modeButtons = [...document.querySelectorAll('#mode button')];
const draftField = document.getElementById('draft-field');
let mode = 'guide';
let lastText = '';

function setMode(next) {
    mode = next;
    modeButtons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
    draftField.classList.toggle('hidden', mode !== 'feedback');
    document.getElementById('submit-label').textContent = mode === 'guide' ? 'Get my guide' : 'Review my draft';
}

(async () => {
    const { options } = await initApp();
    fillSelect(form.type, options.guidance_types, null, 'personal_statement');
    const list = await api.get('scholarships/list', { sort: 'name', per_page: 50 });
    fillSelect(form.scholarship_id, list.items.map((s) => ({ value: String(s.id), label: `${s.name} (${s.country})` })), 'Not for a specific scholarship', urlParams().get('scholarship_id') || '');
    modeButtons.forEach((b) => b.addEventListener('click', () => setMode(b.dataset.mode)));
    setMode('guide');
    mount(out, emptyState('pen-line', 'Your guide will appear here', 'Choose what you are writing. You can add notes about your real experiences, or paste a draft to get feedback.'));
})().catch((error) => mount(out, alertBox(error.message)));

form.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearFieldErrors(form);
    const body = { type: form.type.value, mode, notes: form.notes.value, draft: mode === 'feedback' ? form.draft.value : '' };
    if (form.scholarship_id.value) body.scholarship_id = Number(form.scholarship_id.value);
    mount(out, skeletons(1, '16rem'));
    await withBusy(form.querySelector('button[type="submit"]'), async () => {
        try {
            const data = await api.post('guidance/review', body);
            lastText = data.text;
            const note = data.refused ? null : { live: 'Written by Claude. Review and personalise everything.', demo: 'Demo Mode: structure and clarity checks built from rules. For a deeper review, add an AI key.', demo_fallback: 'The AI service was unavailable, so this was built from rules.' }[data.mode];
            mount(
                out,
                data.refused ? h('div', { class: 'alert alert-warn' }, icon('shield-alert'), h('div', {}, renderMarkdown(data.text))) : null,
                data.refused ? null : h('div', { class: 'output-actions' }, h('button', { class: 'btn btn-sm', type: 'button', onclick: async () => { try { await navigator.clipboard.writeText(lastText); toast('Copied.', 'success'); } catch { toast('Copy is blocked by your browser. Select the text and copy it manually.', 'error'); } } }, icon('copy'), 'Copy')),
                data.refused ? null : renderMarkdown(data.text),
                note ? h('p', { class: 'small muted', style: 'margin:1rem 0 0' }, note) : null
            );
        } catch (error) {
            mount(out, alertBox(error.message));
            if (Object.keys(error.fields).length) showFieldErrors(form, error.fields);
        }
    });
});
