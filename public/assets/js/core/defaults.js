/**
 * Local dropdown choices used by the frontend-only showcase.
 */
const pairs = (obj) => Object.entries(obj).map(([value, label]) => ({ value, label }));

const YEAR = 'Year system (UK / Commonwealth)';
const GRADE = 'Grade system (US / Canada)';
const IB = 'International Baccalaureate';

export const DEFAULT_OPTIONS = {
    education_levels: [
        { id: 1, code: 'Y8', label: 'Year 8', system_name: YEAR, equivalent_rank: 8 },
        { id: 2, code: 'Y9', label: 'Year 9', system_name: YEAR, equivalent_rank: 9 },
        { id: 3, code: 'Y10', label: 'Year 10', system_name: YEAR, equivalent_rank: 10 },
        { id: 4, code: 'Y11', label: 'Year 11', system_name: YEAR, equivalent_rank: 11 },
        { id: 5, code: 'Y12', label: 'Year 12', system_name: YEAR, equivalent_rank: 12 },
        { id: 6, code: 'Y13', label: 'Year 13', system_name: YEAR, equivalent_rank: 13 },
        { id: 7, code: 'G7', label: 'Grade 7 (US-style)', system_name: GRADE, equivalent_rank: 8 },
        { id: 8, code: 'G8', label: 'Grade 8 (US-style)', system_name: GRADE, equivalent_rank: 9 },
        { id: 9, code: 'G9', label: 'Grade 9 (US-style)', system_name: GRADE, equivalent_rank: 10 },
        { id: 10, code: 'G10', label: 'Grade 10 (US-style)', system_name: GRADE, equivalent_rank: 11 },
        { id: 11, code: 'G11', label: 'Grade 11 (US-style)', system_name: GRADE, equivalent_rank: 12 },
        { id: 12, code: 'G12', label: 'Grade 12 (US-style)', system_name: GRADE, equivalent_rank: 13 },
        { id: 13, code: 'IB1', label: 'IB Diploma - first year', system_name: IB, equivalent_rank: 12 },
        { id: 14, code: 'IB2', label: 'IB Diploma - second year', system_name: IB, equivalent_rank: 13 },
    ],
    countries: [
        'Australia', 'Canada', 'Denmark', 'France', 'Germany', 'Ireland', 'Italy', 'Japan', 'Malaysia', 'Netherlands',
        'New Zealand', 'Singapore', 'South Korea', 'Spain', 'Sweden', 'Switzerland', 'United Arab Emirates',
        'United Kingdom', 'United States', 'Multiple countries',
    ],
    fields: [
        'Agriculture', 'Architecture', 'Arts & Design', 'Business & Economics', 'Computer Science', 'Education',
        'Engineering', 'Environmental Studies', 'Humanities', 'Languages', 'Law', 'Mathematics', 'Medicine & Health',
        'Music & Performing Arts', 'Natural Sciences', 'Psychology', 'Social Sciences', 'Sports Science', 'Vocational & Technical',
    ],
    funding_types: pairs({ full: 'Fully funded', partial: 'Partial funding', tuition_only: 'Tuition only', stipend_only: 'Living costs only' }),
    categories: pairs({
        academic_merit: 'Academic merit', need_based: 'Need-based', stem: 'STEM', arts_humanities: 'Arts & humanities',
        leadership: 'Leadership & service', government: 'Government-funded', university: 'University scholarship',
        exchange_program: 'Exchange program', summer_program: 'Summer program', sports: 'Sports', research: 'Research',
        language_culture: 'Language & culture', diversity_inclusion: 'Diversity & inclusion',
        entrepreneurship: 'Entrepreneurship', vocational: 'Vocational & technical', music_performing: 'Music & performing arts',
    }),
    study_levels: pairs({
        summer_program: 'Summer / short program', secondary_school: 'Secondary school',
        foundation: 'Foundation / pre-university year', vocational_diploma: 'Vocational diploma', undergraduate: 'Undergraduate degree',
    }),
    application_statuses: pairs({ open: 'Open', closing_soon: 'Closing within 30 days', closed: 'Closed' }),
    tracker_statuses: pairs({
        interested: 'Interested', preparing: 'Preparing', ready_to_apply: 'Ready to Apply', submitted: 'Submitted',
        under_review: 'Under Review', accepted: 'Accepted', rejected: 'Rejected',
    }),
    language_tests: ['IELTS', 'TOEFL', 'Duolingo', 'PTE', 'Cambridge', 'Native English', 'Other'],
    funding_preferences: pairs({ any: 'Any funding', full: 'Fully funded only', partial: 'Partial funding is fine' }),
    financial_needs: pairs({ yes: 'Yes, I need financial support', no: 'No, I do not', unsure: 'Not sure' }),
    guidance_types: pairs({
        personal_statement: 'Personal statement', motivation_letter: 'Motivation letter', scholarship_essay: 'Scholarship essay',
        academic_cv: 'Academic CV', recommendation_request: 'Recommendation letter request', interview_prep: 'Interview preparation',
    }),
    assistant_suggestions: [
        'Find scholarships for Year 12 students.',
        'What scholarships can I apply for in Japan?',
        'How can I improve my scholarship application?',
        'What documents do I need?',
        'What are the nearest scholarship deadlines?',
    ],
    ai_mode: 'demo',
};

/** Countries students can pick from in the profile (a wider list than the scholarship destinations). */
export const WORLD_COUNTRIES = [
    'Afghanistan', 'Albania', 'Algeria', 'Argentina', 'Armenia', 'Australia', 'Austria', 'Azerbaijan', 'Bahrain', 'Bangladesh',
    'Belarus', 'Belgium', 'Bhutan', 'Bolivia', 'Bosnia and Herzegovina', 'Botswana', 'Brazil', 'Brunei', 'Bulgaria', 'Cambodia',
    'Cameroon', 'Canada', 'Chile', 'China', 'Colombia', 'Costa Rica', 'Croatia', 'Cuba', 'Cyprus', 'Czechia', 'Denmark',
    'Dominican Republic', 'Ecuador', 'Egypt', 'El Salvador', 'Estonia', 'Ethiopia', 'Fiji', 'Finland', 'France', 'Georgia',
    'Germany', 'Ghana', 'Greece', 'Guatemala', 'Hong Kong', 'Hungary', 'Iceland', 'India', 'Indonesia', 'Iran', 'Iraq', 'Ireland',
    'Israel', 'Italy', 'Jamaica', 'Japan', 'Jordan', 'Kazakhstan', 'Kenya', 'Kuwait', 'Kyrgyzstan', 'Laos', 'Latvia', 'Lebanon',
    'Libya', 'Lithuania', 'Luxembourg', 'Madagascar', 'Malaysia', 'Maldives', 'Mali', 'Malta', 'Mauritius', 'Mexico', 'Moldova',
    'Mongolia', 'Morocco', 'Mozambique', 'Myanmar', 'Namibia', 'Nepal', 'Netherlands', 'New Zealand', 'Nigeria', 'North Macedonia',
    'Norway', 'Oman', 'Pakistan', 'Palestine', 'Panama', 'Papua New Guinea', 'Paraguay', 'Peru', 'Philippines', 'Poland', 'Portugal',
    'Qatar', 'Romania', 'Russia', 'Rwanda', 'Saudi Arabia', 'Senegal', 'Serbia', 'Singapore', 'Slovakia', 'Slovenia', 'Somalia',
    'South Africa', 'South Korea', 'Spain', 'Sri Lanka', 'Sudan', 'Sweden', 'Switzerland', 'Syria', 'Taiwan', 'Tajikistan',
    'Tanzania', 'Thailand', 'Tunisia', 'Turkey', 'Uganda', 'Ukraine', 'United Arab Emirates', 'United Kingdom', 'United States',
    'Uruguay', 'Uzbekistan', 'Venezuela', 'Vietnam', 'Yemen', 'Zambia', 'Zimbabwe',
];
