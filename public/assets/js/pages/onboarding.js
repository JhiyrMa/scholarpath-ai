/**
 * onboarding.js - the profile wizard. It is used for the first-time setup and later
 * as the "My profile" page (it pre-fills the form with the saved profile).
 */
import { api } from '../core/api.js';
import { initApp } from '../core/layout.js';
import { alertBox, clearFieldErrors, h, mount, qs, qsa, refreshIcons, showFieldErrors, toast, withBusy, fillSelect } from '../core/ui.js';
import { createChipPicker } from '../modules/chipPicker.js';
import { WORLD_COUNTRIES } from '../core/defaults.js';

const form = document.getElementById('profile-form');
const panels = qsa('[data-step]', form);
const stepItems = qsa('.wizard-steps li');
const errorSlot = document.getElementById('form-error');
let step = 1;
let interests;
let countries;
let fundingValue = 'any';
let isEdit = false;

function showStep(n) {
    step = n;
    panels.forEach((p) => p.classList.toggle('hidden', Number(p.dataset.step) !== n));
    stepItems.forEach((li, i) => {
        li.classList.toggle('current', i + 1 === n);
        li.classList.toggle('done', i + 1 < n);
        li.toggleAttribute('aria-current', i + 1 === n);
    });
    const eyebrow = document.getElementById('page-eyebrow');
    if (eyebrow) eyebrow.textContent = `Step ${n} of ${panels.length}`;
    document.getElementById('btn-back').classList.toggle('hidden', n === 1);
    document.getElementById('btn-next').classList.toggle('hidden', n === panels.length);
    document.getElementById('btn-save').classList.toggle('hidden', n !== panels.length);
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function levelSelect(options, selectedId) {
    const select = form.education_level_id;
    const groups = {};
    options.education_levels.forEach((l) => (groups[l.system_name] ||= []).push(l));
    select.replaceChildren(
        h('option', { value: '' }, 'Choose your current level'),
        ...Object.entries(groups).map(([system, levels]) =>
            h('optgroup', { label: system }, levels.map((l) => h('option', { value: l.id, selected: String(l.id) === String(selectedId) }, l.label)))
        )
    );
}

function fundingChips(options) {
    const box = document.getElementById('funding-chips');
    const draw = () =>
        mount(
            box,
            options.funding_preferences.map((f) =>
                h('button', { class: 'chip', type: 'button', 'aria-pressed': String(fundingValue === f.value), onclick: () => { fundingValue = f.value; draw(); } }, f.label)
            )
        );
    draw();
}

function validateStep1() {
    clearFieldErrors(form);
    if (!form.education_level_id.value) {
        showFieldErrors(form, { education_level_id: 'Choose your current education level.' });
        return false;
    }
    return true;
}

function payload() {
    const val = (name) => form[name].value.trim() || null;
    return {
        education_level_id: Number(form.education_level_id.value) || null,
        interests: interests.get(),
        preferred_countries: countries.get(),
        intended_major: val('intended_major'),
        academic_percent: val('academic_percent'),
        language_test: val('language_test'),
        language_score: val('language_score'),
        funding_preference: fundingValue,
        nationality: val('nationality'),
        current_country: val('current_country'),
        school_name: val('school_name'),
        financial_need: val('financial_need'),
        extracurriculars: val('extracurriculars'),
        achievements: val('achievements'),
        goals: val('goals'),
    };
}

(async () => {
    const { options } = await initApp();
    // The form must always build itself, even when the saved profile cannot be loaded
    // (the frontend demo uses local browser data).
    let profile = null;
    try {
        ({ profile } = await api.get('profile/get'));
    } catch (error) {
        mount(errorSlot, alertBox("We couldn't load your saved profile: " + error.message + ' You can still fill in the form, but saving needs the server. ', 'warn'));
    }
    isEdit = Boolean(profile && profile.onboarding_complete);

    if (isEdit) {
        qs('#page-title').textContent = 'Your profile';
        qs('#page-sub').textContent = `Keep this up to date. Recommendations and eligibility checks use it. Your profile is ${profile.completeness ?? 0}% complete: the more you fill in, the better your matches.`;
        qs('#btn-save').lastChild.textContent = 'Save profile';
    }

    levelSelect(options, profile?.education_level_id);
    fillSelect(form.language_test, options.language_tests, 'No test yet', profile?.language_test || '');
    fillSelect(form.financial_need, options.financial_needs || [], 'Prefer not to say', profile?.financial_need || '');
    const withSaved = (saved) => (saved && !WORLD_COUNTRIES.includes(saved) ? [saved, ...WORLD_COUNTRIES] : WORLD_COUNTRIES);
    fillSelect(form.nationality, withSaved(profile?.nationality), 'Choose your nationality', profile?.nationality || '');
    fillSelect(form.current_country, withSaved(profile?.current_country), 'Choose your country', profile?.current_country || '');
    document.getElementById('major-list').replaceChildren(...options.fields.map((f) => h('option', { value: f })));

    interests = createChipPicker({
        container: document.getElementById('interests-chips'),
        suggestions: options.fields,
        selected: profile?.interests || [],
        max: 12,
        addInput: document.getElementById('interest-add'),
        addButton: document.getElementById('interest-add-btn'),
    });
    countries = createChipPicker({
        container: document.getElementById('countries-chips'),
        suggestions: options.countries.filter((c) => c !== 'Multiple countries'),
        selected: profile?.preferred_countries || [],
        max: 8,
        addInput: document.getElementById('country-add'),
        addButton: document.getElementById('country-add-btn'),
    });
    fundingValue = profile?.funding_preference || 'any';
    fundingChips(options);

    if (profile) {
        form.intended_major.value = profile.intended_major || '';
        form.academic_percent.value = profile.academic_percent ?? '';
        form.language_score.value = profile.language_score ?? '';
        form.goals.value = profile.goals || '';
        form.school_name.value = profile.school_name || '';
        form.extracurriculars.value = profile.extracurriculars || '';
        form.achievements.value = profile.achievements || '';
    }
    refreshIcons();
    showStep(1);
})().catch((error) => mount(errorSlot, alertBox(error.message)));

document.getElementById('btn-next').addEventListener('click', () => {
    if (step === 1 && !validateStep1()) return;
    showStep(Math.min(step + 1, panels.length));
});
document.getElementById('btn-back').addEventListener('click', () => showStep(Math.max(step - 1, 1)));

form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (step < panels.length) return document.getElementById('btn-next').click();
    clearFieldErrors(form);
    mount(errorSlot);
    await withBusy(document.getElementById('btn-save'), async () => {
        try {
            await api.post('profile/save', payload());
            toast('Profile saved.', 'success');
            setTimeout(() => (location.href = isEdit ? 'dashboard.html' : 'recommendations.html'), 600);
        } catch (error) {
            if (Object.keys(error.fields).length) {
                // jump to the step that contains the first invalid field
                const firstName = Object.keys(error.fields)[0];
                const panel = form.querySelector(`[data-field="${firstName}"]`)?.closest('[data-step]');
                if (panel) showStep(Number(panel.dataset.step));
                showFieldErrors(form, error.fields);
            } else {
                mount(errorSlot, alertBox(error.message));
            }
        }
    });
});
