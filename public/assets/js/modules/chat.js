/**
 * chat.js - the scholarship assistant chat box.
 * The page supplies the HTML elements; this module handles sending, history and display.
 */
import { api } from '../core/api.js';
import { h, icon, mount, refreshIcons, toast } from '../core/ui.js';
import { renderMarkdown } from './markdown.js';

export function createChat({ log, form, input, suggestions, getFocusId }) {
    const send = form.querySelector('button[type="submit"]');

    const scrollDown = () => {
        log.scrollTop = log.scrollHeight;
    };

    function userBubble(text) {
        return h('div', { class: 'msg msg-user' }, h('p', {}, text));
    }

    function botBubble(text, { records = [], mode = null } = {}) {
        const bubble = h('div', { class: 'msg msg-bot' }, renderMarkdown(text));
        if (records.length) {
            bubble.append(
                h(
                    'div',
                    { class: 'refs' },
                    h('span', { class: 'small muted' }, 'Records used:'),
                    records.map((r) => h('a', { class: 'badge badge-accent', href: 'scholarship.html?id=' + r.id }, r.name))
                )
            );
        }
        if (mode) {
            const label = { live: 'Written by Claude from your scholarship records.', demo: 'Demo Mode: built from rules and your scholarship records.', demo_fallback: 'The AI service was unavailable, so this answer was built from rules and your scholarship records.' }[mode];
            if (label) bubble.append(h('div', { class: 'meta' }, label));
        }
        return bubble;
    }

    function typingBubble() {
        return h('div', { class: 'msg msg-bot', role: 'status', 'aria-label': 'Assistant is typing' }, h('span', { class: 'typing' }, h('i'), h('i'), h('i')));
    }

    async function ask(text) {
        const message = text.trim();
        if (message.length < 2) return;
        if (suggestions) suggestions.classList.add('hidden');
        log.append(userBubble(message));
        const typing = typingBubble();
        log.append(typing);
        scrollDown();
        input.value = '';
        input.style.height = '';
        send.disabled = true;
        try {
            const body = { message };
            const focusId = getFocusId ? getFocusId() : null;
            if (focusId) body.scholarship_id = focusId;
            const data = await api.post('assistant/chat', body);
            typing.replaceWith(botBubble(data.reply, { records: data.records, mode: data.mode }));
        } catch (error) {
            typing.replaceWith(h('div', { class: 'msg msg-bot' }, h('p', {}, error.message)));
        } finally {
            send.disabled = false;
            refreshIcons();
            scrollDown();
            input.focus();
        }
    }

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        ask(input.value);
    });
    // Enter sends, Shift+Enter makes a new line
    input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            ask(input.value);
        }
    });
    input.addEventListener('input', () => {
        input.style.height = 'auto';
        input.style.height = Math.min(input.scrollHeight, 144) + 'px';
    });

    return {
        ask,
        async loadHistory() {
            const data = await api.get('assistant/history');
            if (data.messages.length) {
                if (suggestions) suggestions.classList.add('hidden');
                log.replaceChildren(...data.messages.map((m) => (m.role === 'user' ? userBubble(m.content) : botBubble(m.content))));
                refreshIcons();
                scrollDown();
            }
            return data.messages.length;
        },
        async clear() {
            await api.post('assistant/clear');
            mount(log, botBubble('Hi! Ask me about scholarships, deadlines, documents or how to prepare. I only quote scholarship details that exist in our records.'));
            if (suggestions) suggestions.classList.remove('hidden');
            toast('Conversation cleared.', 'success');
        },
        greeting() {
            mount(log, botBubble('Hi! Ask me about scholarships, deadlines, documents or how to prepare. I only quote scholarship details that exist in our records.'));
        },
    };
}
