import {
  AchievementDef,
  CityLocation,
  CurriculumModuleId,
  GameProgress,
  LevelDef,
  MissionDef,
} from './types';

export const WHATSAPP_NUMBER = '8778168629';
export const WHATSAPP_DISPLAY = 'wa.me/8778168629';
export const WHATSAPP_URL =
  'https://wa.me/8778168629?text=Hello%20iNSIGHTS%20AI%20Team%21%20I%20completed%20the%20Activation%20Quest%20and%20want%20to%20bring%20the%2045-minute%20iNSIGHTS%20workshop%20to%20my%20city%20or%20school.';

export const LEVELS: LevelDef[] = [
  { level: 1, title: 'Explorer', minXp: 0 },
  { level: 2, title: 'School Scout', minXp: 100 },
  { level: 3, title: 'Outreach Specialist', minXp: 350 },
  { level: 4, title: 'Curriculum Builder', minXp: 750 },
  { level: 5, title: 'Presenter Mentor', minXp: 1100 },
  { level: 6, title: 'Activation Lead', minXp: 1850 },
];

export function getLevelInfo(xp: number): {
  current: LevelDef;
  next: LevelDef | null;
  progressPct: number;
} {
  let current = LEVELS[0];
  let next: LevelDef | null = LEVELS[1] ?? null;

  for (let i = 0; i < LEVELS.length; i++) {
    if (xp >= LEVELS[i].minXp) {
      current = LEVELS[i];
      next = LEVELS[i + 1] ?? null;
    }
  }

  if (!next) {
    return { current, next: null, progressPct: 100 };
  }

  const span = next.minXp - current.minXp;
  const pct = Math.max(0, Math.min(100, ((xp - current.minXp) / span) * 100));
  return { current, next, progressPct: pct };
}

export const INSIGHTS_OVERVIEW = {
  tagline: 'The AI Student OS for all students.',
  summary:
    'iNSIGHTS brings research, document quizzes, multilingual explanations, finance basics, and project tools into one workspace for school, college, and exam-prep learners. This campaign brings iNSIGHTS to schools with a focused 45-minute workshop.',
  tracks: [
    {
      name: 'iNSIGHTS Platform (All Students)',
      title: 'One AI Student OS',
      focus: 'Built for all students across school, PU/junior college, undergrad, and competitive exam prep.',
    },
    {
      name: 'This Campaign (45-Min Workshop)',
      title: 'iNSIGHTS School Activation',
      focus: 'A single-period 45-minute school session introducing AI basics, CRAFT prompting, and fact-checking.',
    },
  ],
  tools: [
    {
      name: 'AI Deep Search',
      detail: 'Answers school questions with textbook and encyclopedia citations instead of ad links.',
    },
    {
      name: 'Document Intelligence',
      detail: 'Reads uploaded PDF, DOCX, and CSV files to make summaries, formula sheets, and MCQs.',
    },
    {
      name: 'Multilingual Search',
      detail: 'Explains science and math concepts in Hindi, Kannada, Tamil, Telugu, and 10+ Indian languages.',
    },
    {
      name: 'Knowledge Clusters',
      detail: 'Turns long chapters into connected visual concept maps for faster revision.',
    },
    {
      name: 'ARTH',
      detail: 'Teaches practical money, savings, and stock market basics with real company examples.',
