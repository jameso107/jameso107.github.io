// Anonymized outcomes from real engagements; src/components/Work.jsx is the
// source of truth for which result belongs to which client. Region-level
// descriptors only — never client names or cities.
//
// The first glance shows only `value` (counted up), `unit` and `industry`;
// `label` and `detail` are the story a visitor opens on click.
export const results = [
  {
    id: 'hours',
    value: 5,
    suffix: '+',
    unit: 'hours back every week',
    industry: 'Manufacturing',
    label: '5+ hours a week back for every Sales Engineer',
    detail:
      'A West Michigan manufacturer turns prints, specs, and past quotes into structured estimates with a document-grounded assistant, freeing its Sales Engineers for customer work.',
    gradient: 'from-syz-violet-500 to-syz-purple-600',
    orb: 'white',
  },
  {
    id: 'quoting',
    value: 18,
    suffix: '%',
    unit: 'faster quoting',
    industry: 'Manufacturing',
    label: '18% more efficient quoting operations',
    detail:
      'A mid-Atlantic manufacturer uses a custom AI engine to analyze specification documents and flag contract exceptions, turning quotes around faster.',
    gradient: 'from-syz-sky to-syz-blue',
    orb: 'violet',
  },
  {
    id: 'adoption',
    value: 400,
    suffix: '+',
    unit: 'people using it daily',
    industry: 'Automotive',
    label: '400+ employees using a custom LLM suite daily',
    detail:
      'A West Michigan automotive company rolled out a custom LLM suite we built. More than 400 employees use it in their daily work, with room to grow into more of the business.',
    gradient: 'from-syz-sky-600 to-syz-emerald',
    orb: 'sky',
  },
]

export const RESULTS_FOOTNOTE = 'Client names withheld. Ask about any of these on an intro call.'
