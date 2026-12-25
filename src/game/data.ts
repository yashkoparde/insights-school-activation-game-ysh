import {
  AchievementDef,
  CityLocation,
  CurriculumModuleId,
  GameProgress,
  LevelDef,
  MissionDef,
} from './types';

export const WHATSAPP_NUMBER = '+918778168629';
export const WHATSAPP_DISPLAY = 'wa.me/+918778168629';
export const WHATSAPP_URL =
  'https://wa.me/918778168629?text=Hello%20iNSIGHTS%20AI%20Team%21%20I%20completed%20the%20Activation%20Quest%20and%20want%20to%20bring%20the%2045-minute%20iNSIGHTS%20workshop%20to%20my%20city%20or%20school.';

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
    },
    {
      name: 'Creatya & Project HUB',
      detail: 'Turns study notes into clean presentation slides and helps students team up for projects.',
    },
  ],
};

export const ACTIVATION_TIMETABLE = [
  { time: 'T-15 min', phase: 'Setup & Check', detail: 'Meet the coordinator, check projector, HDMI, mic, and offline backup slides.' },
  { time: '00-05 min', phase: 'Curiosity Hook', detail: 'Play "AI vs. Human Brain" and introduce iNSIGHTS, the AI Student OS.' },
  { time: '05-15 min', phase: 'Live Demo', detail: 'Show AI Deep Search, Document Intelligence (PDF quiz), and Multilingual Search.' },
  { time: '15-28 min', phase: 'CRAFT Prompt Battle', detail: 'Student volunteers upgrade vague prompts live on stage using CRAFT.' },
  { time: '28-37 min', phase: 'Hallucination Check', detail: 'Spot fake AI claims together and cross-check facts against textbooks.' },
  { time: '37-42 min', phase: 'Q&A & 7-Day Sprint', detail: 'Answer privacy and study questions and launch the 7-Day Study Sprint.' },
  { time: '42-45 min', phase: 'Closing & Feedback', detail: 'Hand out badges, collect student and teacher feedback, and debrief.' },
];

export const SCHOOL_FORMATS = [
  { duration: '15 min', name: 'Zero-Period Pitch', use: 'Quick homeroom intro, 1 live demo, and sprint signup.' },
  { duration: '30 min', name: 'Short Class Slot', use: 'Core iNSIGHTS demo and quick CRAFT prompt walkthrough.' },
  { duration: '45 min', name: 'School Activation (Main)', use: 'Standard single-period workshop with demo, CRAFT battle, fact-check, and Q&A.' },
  { duration: '60+ min', name: 'Extended Lab Session', use: 'Extra hands-on computer lab practice for clubs or double periods.' },
];

export const STUDY_SPRINT_DAYS = [
  { day: 'Day 1', task: 'Ask AI Deep Search to explain 1 tricky topic from today\'s class.' },
  { day: 'Day 2', task: 'Upload a 5-page chapter PDF to Document Intelligence for a 5-question quiz.' },
  { day: 'Day 3', task: 'Use Multilingual Search to revise 1 science rule in your mother tongue.' },
  { day: 'Day 4', task: 'Spot 1 factual mistake in an AI reply using your NCERT textbook.' },
  { day: 'Day 5', task: 'Check 1 real company on ARTH and see what product makes its revenue.' },
  { day: 'Day 6', task: 'Use Creatya to draft a 3-slide outline for an upcoming school project.' },
  { day: 'Day 7', task: 'Teach a friend 1 concept using a simple everyday analogy.' },
];

export const FIELD_ESSENTIALS = [
  'No individual student phone required: run 1 shared device per group of 5 or use paper slips.',
  'Always carry offline slides and printed activity cards in case school Wi-Fi drops.',
  'Keep teacher supervision active in the room and collect zero private student data.',
  'Follow the 3-Word Code: ASK clearly, CHECK facts against your textbook, and THINK for yourself.',
];

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'FIRST_CONTACT',
    title: 'First Contact',
    description: 'Completed school discovery and selected a suitable demo school.',
    xpBonus: 0,
  },
  {
    id: 'SCHOOL_APPROVED',
    title: 'School Approved',
    description: 'Secured coordinator alignment and finished the approval checklist.',
    xpBonus: 0,
  },
  {
    id: 'CURRICULUM_COMPLETE',
    title: 'Curriculum Complete',
    description: 'Completed all seven interactive AI curriculum modules.',
    xpBonus: 0,
  },
  {
    id: 'PRESENTER_READY',
    title: 'Presenter Ready',
    description: 'Finished presenter preparation and passed the mock classroom Q&A.',
    xpBonus: 0,
  },
  {
    id: 'FIRST_ACTIVATION',
    title: 'Classroom Pioneer',
    description: 'Completed the 45-minute school activation in Belagavi.',
    xpBonus: 0,
  },
];

export const MISSIONS: MissionDef[] = [
  {
    id: 'm_intro',
    world: 'hq',
    title: 'Briefing with Mission Director',
    shortObjective: 'Speak to the Mission Director inside HQ and accept your first assignment.',
    xpReward: 25,
  },
  {
    id: 'm_discovery',
    world: 'discovery',
    title: 'School Discovery',
    shortObjective: 'Inspect the 3 fictional demo schools in Belagavi and choose the best fit.',
    xpReward: 100,
  },
  {
    id: 'm_outreach',
    world: 'outreach',
    title: 'School Outreach and Approval',
    shortObjective: 'Brief the school coordinator and complete all 7 approval steps.',
    xpReward: 250,
  },
  {
    id: 'm_curriculum',
    world: 'curriculum',
    title: 'Curriculum Preparation',
    shortObjective: 'Complete all 7 modules in the Curriculum Lab.',
    xpReward: 400,
  },
  {
    id: 'm_training',
    world: 'training',
    title: 'Presenter Training',
    shortObjective: 'Complete the readiness tasks and pass the mock classroom session.',
    xpReward: 350,
  },
  {
    id: 'm_activation',
    world: 'activation',
    title: 'Belagavi School Activation',
    shortObjective: 'Run the 45-minute workshop inside Demo School 01 and submit at HQ.',
    xpReward: 750,
  },
];

export interface SchoolProfile {
  id: string;
  name: string;
  district: string;
  grades: string;
  coordinator: string;
  contactRef: string;
  facilities: string;
  availability: string;
  statusNote: string;
  recommended: boolean;
  reason: string;
  color: string;
}

export const DEMO_SCHOOLS: SchoolProfile[] = [
  {
    id: 'school_01',
    name: 'Demo School 01: Sahyadri Public Academy',
    district: 'Belagavi (Fictional Gameplay Data)',
    grades: 'Grades 8 to 10 (120 target students)',
    coordinator: 'Mrs. Anita Kulkarni, Academic Coordinator',
    contactRef: 'Simulated Desk Record: Desk-B14 / Ext. 204',
    facilities: 'Auditorium projector, backup screen, broadband lab',
    availability: 'Open Friday afternoon 45-minute slot',
    statusNote: 'Ready for a 45-minute iNSIGHTS activation workshop.',
    recommended: true,
    reason: 'Matches the target age group, has working AV equipment, and confirms an open 45-minute timetable slot.',
    color: '#E60067',
  },
  {
    id: 'school_02',
    name: 'Demo School 02: Deccan Heritage Primary',
    district: 'Belagavi (Fictional Gameplay Data)',
    grades: 'Grades 1 to 4',
    coordinator: 'Mr. Ramesh Naik, Primary Head',
    contactRef: 'Simulated Desk Record: Desk-P02 / Ext. 108',
    facilities: 'Storytelling room, no computer lab or projector',
    availability: 'Weekday mornings only',
    statusNote: 'Early-reader primary cohort without AV equipment.',
    recommended: false,
    reason: 'Grades 1 to 4 need an early-reader format rather than CRAFT prompting and fact-checking.',
    color: '#475569',
  },
  {
    id: 'school_03',
    name: 'Demo School 03: Vidya Commerce Annex',
    district: 'Belagavi (Fictional Gameplay Data)',
    grades: 'Grades 11 to 12',
    coordinator: 'Ms. Priya Joshi, Exam Cell',
    contactRef: 'Simulated Desk Record: Desk-C09 / Ext. 312',
    facilities: 'Main hall under electrical renovation',
    availability: 'No venue available for the next 6 weeks',
    statusNote: 'Blocked by venue maintenance and exam calendar.',
    recommended: false,
    reason: 'No hall or timetable slot is available this term, so activation would stall before approval.',
    color: '#64748B',
  },
];

export interface OutreachQuestion {
  id: string;
  prompt: string;
  options: {
    text: string;
    correct: boolean;
    reply: string;
  }[];
}

export const OUTREACH_DIALOGUE: OutreachQuestion[] = [
  {
    id: 'q_offer',
    prompt: 'What is iNSIGHTS, and what does your workshop offer our students?',
    options: [
      {
        text: 'iNSIGHTS is the AI Student OS with Deep Search, Document Intelligence, and Multilingual Search. This workshop teaches students to learn concepts and check facts safely.',
        correct: true,
        reply: 'Clear and practical. Guided study habits are exactly what our faculty wants to evaluate.',
      },
      {
        text: 'We only want to run a promotional ad pitch during school hours.',
        correct: false,
        reply: 'We do not book commercial pitches during class periods. Explain the student learning value.',
      },
      {
        text: 'AI will replace teachers, so schools can hand over classes to chatbots.',
        correct: false,
        reply: 'Our teachers lead the classroom. Any session we host must support educators.',
      },
    ],
  },
  {
    id: 'q_what_ai',
    prompt: 'How will you explain what AI is to Grade 9 students?',
    options: [
      {
        text: 'As software that learns patterns from examples to predict words or answers, not a human brain.',
        correct: true,
        reply: 'Grounded and easy to picture. Students understand that right away.',
      },
      {
        text: 'As a magic box that thinks just like a human and is always right.',
        correct: false,
        reply: 'Calling AI magic creates confusion and blind trust. Keep the explanation accurate.',
      },
      {
        text: 'By reading graduate-level calculus equations for forty minutes.',
        correct: false,
        reply: 'That would lose the room quickly. Start with relatable school examples.',
      },
    ],
  },
  {
    id: 'q_why_matters',
    prompt: 'How do you stop students from copying AI answers for homework?',
    options: [
      {
        text: 'We teach the 3-Word Code (ASK, CHECK, THINK) and show students how to ask for hints and quizzes instead of finished homework.',
        correct: true,
        reply: 'That supports academic honesty and helps them prepare for paper exams.',
      },
      {
        text: 'We tell them AI finishes essays faster so they can skip reading chapters.',
        correct: false,
        reply: 'We never encourage homework shortcuts. Frame how AI builds real understanding.',
      },
    ],
  },
  {
    id: 'q_what_learn',
    prompt: 'What concrete skills will students practice in the workshop?',
    options: [
      {
        text: 'Writing structured prompts using CRAFT, testing Document Intelligence on PDFs, spotting AI hallucinations, and starting the 7-Day Study Sprint.',
        correct: true,
        reply: 'A crisp syllabus with clear outcomes for our students.',
      },
      {
        text: 'Nothing hands-on, just watching futuristic movie clips.',
        correct: false,
        reply: 'Passive viewing is not enough. We want active student exercises.',
      },
    ],
  },
  {
    id: 'q_logistics',
    prompt: 'How does the 45-minute timetable fit our period, and do students need personal phones?',
    options: [
      {
        text: 'We run a crisp 45-minute timetable in one hall with a projector, offline backup slides, a teacher observer, and zero phone requirement per student.',
        correct: true,
        reply: 'Realistic and well planned. Let us complete the formal approval checklist next.',
      },
      {
        text: 'Three full school days and every student must bring a personal smartphone.',
        correct: false,
        reply: 'We cannot disrupt three days or require personal phones. Keep the setup realistic.',
      },
    ],
  },
];

export interface ApprovalItem {
  id: string;
  title: string;
  detail: string;
  confirmationLabel: string;
}

export const APPROVAL_ITEMS: ApprovalItem[] = [
  {
    id: 'grades',
    title: 'Confirm student cohort',
    detail: 'Confirm participating classes or sections for this iNSIGHTS school activation.',
    confirmationLabel: 'Confirm cohort',
  },
  {
    id: 'audience',
    title: 'Confirm group participation setup',
    detail: 'Verify team tables or shared devices so no individual student phone is needed.',
    confirmationLabel: 'Confirm group setup',
  },
  {
    id: 'duration',
    title: 'Lock the 45-minute timetable',
    detail: 'Reserve 5m hook, 10m live demo, 13m CRAFT battle, 9m fact-check, 8m Q&A and sprint.',
    confirmationLabel: 'Lock 45-min slot',
  },
  {
    id: 'dates',
    title: 'Align with school calendar',
    detail: 'Pick an afternoon free of unit tests, exams, and school holidays.',
    confirmationLabel: 'Select target date',
  },
  {
    id: 'venue',
    title: 'Reserve seminar hall or AV room',
    detail: 'Confirm seating capacity, stage mic, and clear sightlines for all students.',
    confirmationLabel: 'Reserve hall',
  },
  {
    id: 'tech',
    title: 'Verify projector and offline backup',
    detail: 'Check HDMI adapter, audio, mobile hotspot, and cached offline slide deck.',
    confirmationLabel: 'Verify AV setup',
  },
  {
    id: 'signoff',
    title: 'Confirm teacher supervision and safety sign-off',
    detail: 'Record Principal permission, faculty supervision, and zero personal data collection.',
    confirmationLabel: 'Record approval',
  },
];

export interface CurriculumModuleDef {
  id: CurriculumModuleId;
  number: string;
  title: string;
  shortDesc: string;
  consoleX: number;
  consoleY: number;
}

export const CURRICULUM_MODULES: CurriculumModuleDef[] = [
  {
    id: 'intro',
    number: '01',
    title: 'Meet iNSIGHTS & Everyday AI',
    shortDesc: 'Match iNSIGHTS study tools and everyday AI helpers to what they do.',
    consoleX: 200,
    consoleY: 220,
  },
  {
    id: 'genai',
    number: '02',
    title: 'Generative AI vs Normal Tools',
    shortDesc: 'Sort generative AI tasks from fixed rule-based school tools.',
    consoleX: 430,
    consoleY: 165,
  },
  {
    id: 'prompting',
    number: '03',
    title: 'Prompt Engineering',
    shortDesc: 'Pick clear school-grade prompts over vague one-word queries.',
    consoleX: 730,
    consoleY: 165,
  },
  {
    id: 'craft',
    number: '04',
    title: 'The CRAFT Formula',
    shortDesc: 'Tap Context, Role, Action, Format, and Tone in the right order.',
    consoleX: 950,
    consoleY: 220,
  },
  {
    id: 'hallucinations',
    number: '05',
    title: 'Hallucination Detective',
    shortDesc: 'Catch fake AI claims and check facts against your textbook.',
    consoleX: 200,
    consoleY: 470,
  },
  {
    id: 'responsible',
    number: '06',
    title: 'Responsible AI & Safety',
    shortDesc: 'Protect student privacy, honesty, and fairness in schoolwork.',
    consoleX: 580,
    consoleY: 540,
  },
  {
    id: 'practical',
    number: '07',
    title: 'Build a CRAFT Study Prompt',
    shortDesc: 'Assemble a clean school revision prompt using every CRAFT part.',
    consoleX: 950,
    consoleY: 470,
  },
];

export const INTRO_MATCH_PAIRS = [
  {
    id: 'deep_search',
    app: 'iNSIGHTS AI Deep Search',
    description: 'Answers school questions with textbook citations instead of ad links.',
  },
  {
    id: 'doc_intel',
    app: 'iNSIGHTS Document Intelligence',
    description: 'Reads uploaded chapter PDFs, DOCX, or CSV files to build quizzes and summaries.',
  },
  {
    id: 'multilingual',
    app: 'iNSIGHTS Multilingual Search',
    description: 'Explains science and math concepts in Hindi, Kannada, Tamil, and 10+ languages.',
  },
  {
    id: 'arth',
    app: 'iNSIGHTS ARTH & Creatya',
    description: 'Teaches student money basics with real companies and turns notes into clean slides.',
  },
];

export const GENAI_ITEMS = [
  { id: 'g1', label: 'Making 5 practice MCQs from a Class 9 Biology chapter PDF', isGenAi: true },
  { id: 'g2', label: 'A pocket calculator computing 18 x 24', isGenAi: false },
  { id: 'g3', label: 'Turning rough science fair notes into a 3-slide outline', isGenAi: true },
  { id: 'g4', label: 'A digital stopwatch timing a 60-second sprint', isGenAi: false },
  { id: 'g5', label: 'Explaining osmosis using a simple kitchen analogy', isGenAi: true },
  { id: 'g6', label: 'Sorting a class attendance sheet alphabetically A to Z', isGenAi: false },
];

export const PROMPT_BATTLES = [
  {
    id: 'p1',
    goal: 'Help a Class 8 student understand photosynthesis for a science test.',
    options: [
      {
        text: 'Photosynthesis.',
        better: false,
        why: 'Too vague. It gives no grade level, explanation style, or practice check.',
      },
      {
        text: 'Explain photosynthesis for a Class 8 student in 4 simple steps using a kitchen analogy, then ask me 1 quick check question.',
        better: true,
        why: 'Gives grade level, format, a clear analogy, and an active check question.',
      },
    ],
  },
  {
    id: 'p2',
    goal: 'Prepare a short school debate opening on solar power.',
    options: [
      {
        text: 'Act as a debate coach. Write a 2-minute opening argument for solar power in India with 3 clear points and 1 likely counter-question.',
        better: true,
        why: 'Sets a clear role, time limit, local context, and structured output.',
      },
      {
        text: 'Write something good about energy and debates.',
        better: false,
        why: 'No stance, no length limit, and no clear structure.',
      },
    ],
  },
  {
    id: 'p3',
    goal: 'Improve your own English paragraph without letting AI write it for you.',
    options: [
      {
        text: 'Rewrite my homework essay completely.',
        better: false,
        why: 'Replaces your own writing instead of helping you learn how to edit.',
      },
      {
        text: 'Do not rewrite my paragraph. Point out 2 unclear sentences and give me hints to sharpen them myself.',
        better: true,
        why: 'Keeps your own voice and gives useful editing feedback.',
      },
    ],
  },
];

export const CRAFT_STEPS = [
  { key: 'C', word: 'Context', def: 'Your class, subject, and what you are stuck on (e.g. Class 9 Physics).' },
  { key: 'R', word: 'Role', def: 'Who the AI should act as (e.g. patient science teacher or debate coach).' },
  { key: 'A', word: 'Action', def: 'The exact task to do (e.g. give 1 hint or make 5 quiz questions).' },
  { key: 'F', word: 'Format', def: 'How the answer should look (bullets, table, 3 steps, or flashcards).' },
  { key: 'T', word: 'Tone', def: 'The style to use (simple English, encouraging, no heavy jargon).' },
];

export const HALLUCINATION_CASES = [
  {
    id: 'h1',
    topic: 'Indian Science History',
    statements: [
      {
        text: 'Pure water boils at 100 degrees Celsius at standard sea-level pressure.',
        needsCheck: false,
      },
      {
        text: 'An AI states: "Sir C.V. Raman won the Nobel Prize in Physics in 1935."',
        needsCheck: true,
      },
      {
        text: 'Always verify dates and awards against your NCERT textbook.',
        needsCheck: false,
      },
    ],
    explanation: 'Sir C.V. Raman won the Nobel Prize in Physics in 1930, not 1935.',
  },
  {
    id: 'h2',
    topic: 'Indian Geography Check',
    statements: [
      {
        text: 'An AI writes: "The Taj Mahal is located in Mumbai, Maharashtra."',
        needsCheck: true,
      },
      {
        text: 'India launched the Mars Orbiter Mission (Mangalyaan) in 2013.',
        needsCheck: false,
      },
      {
        text: 'Always double-check places and dates in your textbook before writing an assignment.',
        needsCheck: false,
      },
    ],
    explanation: 'The Taj Mahal is in Agra, Uttar Pradesh, not Mumbai.',
  },
  {
    id: 'h3',
    topic: 'School Exam Circulars',
    statements: [
      {
        text: 'An AI claims: "Your school board moved tomorrow\'s math exam to next month" with no official circular.',
        needsCheck: true,
      },
      {
        text: 'Confirm exam dates through official school notices and teachers.',
        needsCheck: false,
      },
      {
        text: 'Split revision into 30-minute daily study blocks before tests.',
        needsCheck: false,
      },
    ],
    explanation: 'Never rely on an AI guess for exam dates, rules, or citations. Check the official source.',
  },
];

export const RESPONSIBLE_SCENARIOS = [
  {
    id: 'r1',
    prompt: 'A student wants to paste their full name, home address, and school ID number into a public AI tool to draft a leave letter.',
    options: [
      {
        text: 'Use placeholders like [Student Name] and [Date], then fill in real details privately afterward.',
        correct: true,
        feedback: 'Correct. Keep personal details and IDs out of public AI chats.',
      },
      {
        text: 'Paste everything because chatbots automatically erase personal information.',
        correct: false,
        feedback: 'Public tools can store or log inputs. Strip personal details first.',
      },
    ],
  },
  {
    id: 'r2',
    prompt: 'A classmate offers to copy-paste an AI essay word for word and submit it for marks.',
    options: [
      {
        text: 'Say no. Use AI to brainstorm an outline or quiz yourself, then write the assignment in your own words.',
        correct: true,
        feedback: 'Correct. Offline exams test your own thinking, not copy-paste speed.',
      },
      {
        text: 'Change three words so the teacher will not notice.',
        correct: false,
        feedback: 'Submitting uncredited AI writing breaks academic honesty and skips learning.',
      },
    ],
  },
  {
    id: 'r3',
    prompt: 'An AI image prompt for "hospital team" generates only male doctors.',
    options: [
      {
        text: 'Notice that training data can carry stereotypes, and refine the prompt for balanced representation.',
        correct: true,
        feedback: 'Correct. Reviewing outputs helps spot bias from training data.',
      },
      {
        text: 'Assume AI outputs are always neutral and balanced.',
        correct: false,
        feedback: 'AI models learn from human data and can repeat imbalances unless checked.',
      },
    ],
  },
];

export const PRACTICAL_BUILDER_OPTIONS = {
  context: [
    'Class 8 Geography monsoon revision',
    'No context provided',
  ],
  role: [
    'Patient school science teacher',
    'No role assigned',
  ],
  action: [
    'Explain how monsoon winds form and ask 3 quick quiz questions without giving answers first',
    'Say something about weather',
  ],
  format: [
    '4 numbered bullets plus a 3-question mini quiz',
    'One long wall of text',
  ],
  tone: [
    'Simple, encouraging English with zero heavy jargon',
    'Dense technical jargon',
  ],
};

export interface TrainingQaItem {
  id: string;
  studentName: string;
  question: string;
  options: {
    text: string;
    correct: boolean;
    feedback: string;
  }[];
}

export const TRAINING_QA: TrainingQaItem[] = [
  {
    id: 't1',
    studentName: 'Aarav (Class 8)',
    question: 'Can AI give wrong answers even when it sounds confident?',
    options: [
      {
        text: 'No, AI checks a master textbook before every reply.',
        correct: false,
        feedback: 'Incorrect. Language models predict likely words and can invent wrong facts.',
      },
      {
        text: 'Yes. AI predicts likely words, so it can hallucinate dates or facts. Always check against your textbook.',
        correct: true,
        feedback: 'Clear and accurate. Students remember that rule.',
      },
      {
        text: 'Then you should never touch any computer tool.',
        correct: false,
        feedback: 'The goal is smart verification, not avoiding tools.',
      },
    ],
  },
  {
    id: 't2',
    studentName: 'Diya (Class 9)',
    question: 'Can iNSIGHTS just do my homework for me if I am in a rush?',
    options: [
      {
        text: 'Yes, let AI finish all your homework so you can skip reading.',
        correct: false,
        feedback: 'Copy-pasting leaves students stuck during offline school exams.',
      },
      {
        text: 'Use iNSIGHTS to explain steps, quiz yourself, or check where you got stuck. Your brain still leads.',
        correct: true,
        feedback: 'Spot on. Reinforces the ASK, CHECK, THINK code.',
      },
      {
        text: 'Only on Friday evenings.',
        correct: false,
        feedback: 'Keep the integrity rule clear.',
      },
    ],
  },
  {
    id: 't3',
    studentName: 'Kabir (Class 8)',
    question: 'Is it safe to type my home address or phone number into an AI chat?',
    options: [
      {
        text: 'Yes, if it helps write a letter faster.',
        correct: false,
        feedback: 'Never share private contact details with public AI tools.',
      },
      {
        text: 'No. Use blank tags like [Address] or [Phone] and never share passwords or personal IDs.',
        correct: true,
        feedback: 'Simple privacy rule every student can apply.',
      },
      {
        text: 'Only if you ask the chatbot to forget it afterward.',
        correct: false,
        feedback: 'Chats can still be logged before you close the tab.',
      },
    ],
  },
  {
    id: 't4',
    studentName: 'Meera (Class 10)',
    question: 'What is the easiest way to write a better study prompt?',
    options: [
      {
        text: 'Type one single word like "Electricity" and hit enter.',
        correct: false,
        feedback: 'One-word prompts produce long, unfocused replies.',
      },
      {
        text: 'Use CRAFT: give your Context, Role, Action, Format, and Tone.',
        correct: true,
        feedback: 'Clean reminder of the CRAFT formula.',
      },
      {
        text: 'Type everything in ALL CAPS with exclamation marks.',
        correct: false,
        feedback: 'Capital letters do not add context or format.',
      },
    ],
  },
];

export const TRAINING_STEPS_LIST = [
  { id: 'review', label: 'Review iNSIGHTS & modules' },
  { id: 'slides', label: 'Check 45-min timetable' },
  { id: 'demo', label: 'Prepare live & offline demos' },
  { id: 'practice', label: 'Practice ASK-CHECK-THINK pitch' },
  { id: 'mock', label: 'Pass mock classroom Q&A' },
  { id: 'feedback', label: 'Confirm presenter readiness' },
];

export const ACTIVATION_OBJECTIVES = [
  { step: 0, title: 'T-15: Arrive & Greet', detail: 'Check in with Mrs. Kulkarni at reception.' },
  { step: 1, title: 'Setup AV & Offline Deck', detail: 'Verify projector, offline slides, and room seating.' },
  { step: 2, title: '00-05m: Curiosity Hook', detail: 'Meet the presenter at the lectern and start "AI vs. Human Brain".' },
  { step: 3, title: '05-10m: What AI & iNSIGHTS Are', detail: 'Introduce the AI Student OS and run a quick basics poll.' },
  { step: 4, title: '10-15m: Live iNSIGHTS Demo', detail: 'Show AI Deep Search and Document Intelligence live.' },
  { step: 5, title: '15-28m: CRAFT Prompt Battle', detail: 'Help students upgrade a lazy prompt using CRAFT.' },
  { step: 6, title: '28-37m: Hallucination Check', detail: 'Spot a fake AI fact with the class.' },
  { step: 7, title: '37-42m: Student Q&A & Sprint', detail: 'Answer student questions and launch the 7-Day Study Sprint.' },
  { step: 8, title: '42-45m: Closing & Feedback', detail: 'Collect closing feedback from the coordinator.' },
];

export const CITIES: CityLocation[] = [
  {
    id: 'belagavi',
    name: 'Belagavi',
    state: 'Karnataka',
    lat: 15.8497,
    lon: 74.4977,
    isRealLocation: true,
    summary: 'iNSIGHTS School Activation launch city. Complete your first 45-minute school workshop here and submit your presentation.',
    connections: [],
    simulatedMissions: [],
  },
];

export function createInitialProgress(): GameProgress {
  return {
    playerName: '',
    currentWorld: 'hq',
    playerX: 560,
    playerY: 420,
    xp: 0,
    audioEnabled: true,
    ambientEnabled: false,
    introAccepted: false,
    unlockedWorlds: ['hq'],
    completedMissions: [],
    achievements: [],

    inspectedSchools: [],
    selectedSchoolId: null,
    discoveryCompleted: false,

    outreachDialogueStage: 0,
    outreachRapport: 100,
    outreachDialogueComplete: false,
    approvalChecklist: [],
    outreachCompleted: false,

    completedModules: [],
    curriculumCompleted: false,

    trainingSteps: [],
    mockSessionAnswered: [],
    mockSessionScore: 0,
    trainingCompleted: false,

    activationStep: 0,
    activationEngagement: 60,
    activationElapsedSeconds: 0,
    activationCompleted: false,

    unlockedCities: ['belagavi'],
    cityMissionsDone: {},
    endingSeen: false,
  };
}
