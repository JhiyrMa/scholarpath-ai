/**
 * chipPicker.js - a group of toggle chips plus an optional "add your own" box.
 * Used on the profile page for interests and preferred countries.
 */
import { h, icon, mount } from '../core/ui.js';

/**
 * @param {object} cfg { container, suggestions: string[], selected: string[], max, addInput?, addButton? }
 * @returns {{ get(): string[], set(values: string[]): void }}
 */
export function createChipPicker({ container, suggestions, selected = [], max = 12, addInput = null, addButton = null }) {
    const chosen = new Set(selected);
    const all = [...suggestions];
    selected.forEach((v) => !all.includes(v) && all.push(v));

    function draw() {
        mount(
            container,
            all.map((value) =>
                h(
                    'button',
                    {
                        class: 'chip',
                        type: 'button',
                        'aria-pressed': String(chosen.has(value)),
                        onclick: () => {
                            if (chosen.has(value)) chosen.delete(value);
                            else if (chosen.size < max) chosen.add(value);
                            draw();
                        },
                    },
                    chosen.has(value) ? icon('check') : null,
                    value
                )
            )
        );
    }

    function addCustom() {
        const value = (addInput.value || '').trim().replace(/\s+/g, ' ');
        if (!value || value.length > 100) return;
        const existing = all.find((v) => v.toLowerCase() === value.toLowerCase());
        const key = existing || value;
        if (!existing) all.push(value);
        if (chosen.size < max) chosen.add(key);
        addInput.value = '';
        draw();
    }

    if (addInput && addButton) {
        addButton.addEventListener('click', addCustom);
        addInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                addCustom();
            }
        });
    }
    draw();

    return {
        get: () => [...chosen],
        set(values) {
            chosen.clear();
            values.forEach((v) => {
                if (!all.includes(v)) all.push(v);
                chosen.add(v);
            });
            draw();
        },
    };
}
