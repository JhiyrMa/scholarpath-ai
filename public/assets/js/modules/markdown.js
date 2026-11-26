/**
 * markdown.js - turns the AI's simple markdown (headings, **bold**, _italic_, lists, links)
 * into DOM nodes. It never uses innerHTML, so the AI text cannot inject HTML or scripts.
 */
import { h } from '../core/ui.js';

// **bold**  |  https://link  |  _italic_
const INLINE = /(\*\*[^*\n]+\*\*)|(https?:\/\/[^\s)<]+)|((?<![\w])_[^_\n]+_(?![\w]))/g;

function inline(text) {
    const nodes = [];
    let last = 0;
    for (const match of text.matchAll(INLINE)) {
        if (match.index > last) nodes.push(text.slice(last, match.index));
        const [full] = match;
        if (match[1]) nodes.push(h('strong', {}, full.slice(2, -2)));
        else if (match[2]) nodes.push(h('a', { href: full, target: '_blank', rel: 'noopener noreferrer' }, full));
        else nodes.push(h('em', {}, full.slice(1, -1)));
        last = match.index + full.length;
    }
    if (last < text.length) nodes.push(text.slice(last));
    return nodes;
}

export function renderMarkdown(source) {
    const root = h('div', { class: 'prose' });
    const lines = String(source).replace(/\r/g, '').split('\n');
    let list = null; // the <ul>/<ol> currently being filled
    let paragraph = [];

    const flushParagraph = () => {
        if (paragraph.length) {
            const p = h('p', {});
            paragraph.forEach((line, i) => {
                if (i) p.append(h('br'));
                p.append(...inline(line));
            });
            root.append(p);
            paragraph = [];
        }
    };
    const flushList = () => {
        list = null;
    };

    for (const raw of lines) {
        const line = raw.trimEnd();
        const trimmed = line.trim();
        let m;

        if (trimmed === '') { flushParagraph(); flushList(); continue; }
        if (/^-{3,}$/.test(trimmed)) { flushParagraph(); flushList(); root.append(h('hr')); continue; }
        if ((m = trimmed.match(/^#{1,4}\s+(.*)$/))) { flushParagraph(); flushList(); root.append(h('h3', {}, ...inline(m[1]))); continue; }
        if ((m = trimmed.match(/^[-*•]\s+(.*)$/))) {
            flushParagraph();
            if (!list || list.tagName !== 'UL') { list = h('ul'); root.append(list); }
            list.append(h('li', {}, ...inline(m[1])));
            continue;
        }
        if ((m = trimmed.match(/^\d+[.)]\s+(.*)$/))) {
            flushParagraph();
            if (!list || list.tagName !== 'OL') { list = h('ol'); root.append(list); }
            list.append(h('li', {}, ...inline(m[1])));
            continue;
        }
        flushList();
        paragraph.push(trimmed);
    }
    flushParagraph();
    return root;
}
