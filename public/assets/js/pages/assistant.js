/** assistant.js - chat page */
import { api } from '../core/api.js';
import { initApp } from '../core/layout.js';
import { alertBox, h, icon, mount, refreshIcons, urlParams } from '../core/ui.js';
import { createChat } from '../modules/chat.js';

let focusId = Number(urlParams().get('scholarship_id')) || null;

(async () => {
    const { options } = await initApp();
    const suggestions = document.getElementById('suggestions');
    const focusSlot = document.getElementById('focus');

    const chat = createChat({
        log: document.getElementById('log'),
        form: document.getElementById('chat-form'),
        input: document.getElementById('chat-input'),
        suggestions,
        getFocusId: () => focusId,
    });

    mount(
        suggestions,
        h('p', { class: 'small muted', style: 'margin-bottom:.5rem' }, 'Try asking:'),
        h('div', { class: 'chips' }, options.assistant_suggestions.map((q) => h('button', { class: 'chip', type: 'button', onclick: () => chat.ask(q) }, q)))
    );

    async function drawFocus() {
        if (!focusId) return mount(focusSlot);
        try {
            const { scholarship } = await api.get('scholarships/detail', { id: focusId });
            mount(focusSlot, h('div', { class: 'alert' }, icon('target'), h('div', { class: 'focus-pill' }, h('p', {}, 'Answering about ', h('strong', {}, scholarship.name), '.'), h('button', { class: 'btn btn-sm btn-ghost', type: 'button', onclick: () => { focusId = null; history.replaceState(null, '', location.pathname); drawFocus(); } }, 'Ask about all scholarships'))));
        } catch (error) {
            focusId = null;
            mount(focusSlot);
        }
    }

    chat.greeting();
    await chat.loadHistory();
    await drawFocus();
    document.getElementById('clear').addEventListener('click', () => chat.clear());
    refreshIcons();
})().catch((error) => mount(document.getElementById('log'), alertBox(error.message)));
