/**
 * categories.js - icon and colour tone for each scholarship type (shared by the home page,
 * the finder and the scholarship cards). Colour is only decoration: the label always says the type too.
 */
export const CATEGORY_STYLE = {
    academic_merit:      { icon: 'award',           tone: 'blue' },
    need_based:          { icon: 'hand-heart',      tone: 'rose' },
    stem:                { icon: 'flask-conical',   tone: 'teal' },
    arts_humanities:     { icon: 'palette',         tone: 'violet' },
    leadership:          { icon: 'users-round',     tone: 'amber' },
    government:          { icon: 'landmark',        tone: 'blue' },
    university:          { icon: 'school',          tone: 'green' },
    exchange_program:    { icon: 'globe',           tone: 'teal' },
    summer_program:      { icon: 'sun',             tone: 'amber' },
    sports:              { icon: 'trophy',          tone: 'green' },
    research:            { icon: 'microscope',      tone: 'violet' },
    language_culture:    { icon: 'languages',       tone: 'rose' },
    diversity_inclusion: { icon: 'heart-handshake', tone: 'violet' },
    entrepreneurship:    { icon: 'lightbulb',       tone: 'amber' },
    vocational:          { icon: 'wrench',          tone: 'green' },
    music_performing:    { icon: 'music',           tone: 'rose' },
};

export function categoryStyle(category) {
    return CATEGORY_STYLE[category] || { icon: 'graduation-cap', tone: 'blue' };
}
