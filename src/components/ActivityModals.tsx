import React, { useEffect, useState } from 'react';
import { Check, Lock, Volume2 } from 'lucide-react';
import { gameAudio, VoiceId } from '../game/audio';
import {
  ACTIVATION_OBJECTIVES,
  ACTIVATION_TIMETABLE,
  APPROVAL_ITEMS,
  DEMO_SCHOOLS,
  MISSIONS,
  TRAINING_QA,
} from '../game/data';
import { GameProgress } from '../game/types';

const SCHOOL_VOICES: Record<string, VoiceId> = {
  school_01: 'school_01_note',
  school_02: 'school_02_note',
  school_03: 'school_03_note',
};

export const SchoolProfileModal: React.FC<{
  schoolId: string;
  onClose: () => void;
}> = ({ schoolId, onClose }) => {
  const school = DEMO_SCHOOLS.find((s) => s.id === schoolId);
  const voiceId = SCHOOL_VOICES[schoolId];

  useEffect(() => {
    if (voiceId) {
      gameAudio.playVoice(voiceId);
    }
    return () => {
      gameAudio.stopVoice();
    };
  }, [voiceId]);

  if (!school) return null;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#090A0F]/80 p-4">
      <div className="animate-panel-in w-full max-w-lg border border-[#292C37] bg-[#12141C] p-6 sm:p-7">
        <div className="mb-1 flex items-center justify-between gap-2">
          <p className="font-mono-game text-xs uppercase tracking-wide text-[#FF2D85]">
            School Discovered · Fictional Gameplay Data
          </p>
          {voiceId && (
            <button
              onClick={() => gameAudio.playVoice(voiceId)}
              className="flex items-center gap-1.5 border border-[#292C37] bg-[#191C26] px-2.5 py-1 font-mono-game text-[11px] text-[#F5F5F7] hover:border-[#E60067]"
              title="Replay coordinator voice"
            >
              <Volume2 className="h-3.5 w-3.5 text-[#FF2D85]" />
              Voice
            </button>
          )}
        </div>
        <h2 className="font-display text-2xl font-semibold text-[#F5F5F7]">{school.name}</h2>
        <p className="mt-1 font-mono-game text-xs text-[#A1A1AA]">{school.district}</p>

        <dl className="mt-5 divide-y divide-[#292C37] border-t border-b border-[#292C37] text-sm">
          <div className="flex justify-between gap-4 py-2.5">
            <dt className="text-[#A1A1AA]">Grades</dt>
            <dd className="text-right text-[#F5F5F7]">{school.grades}</dd>
          </div>
          <div className="flex justify-between gap-4 py-2.5">
            <dt className="text-[#A1A1AA]">Representative</dt>
            <dd className="text-right text-[#F5F5F7]">{school.coordinator}</dd>
          </div>
          <div className="flex justify-between gap-4 py-2.5">
            <dt className="text-[#A1A1AA]">Contact Log</dt>
            <dd className="text-right font-mono-game text-xs text-[#F5F5F7]">{school.contactRef}</dd>
          </div>
          <div className="flex justify-between gap-4 py-2.5">
            <dt className="text-[#A1A1AA]">Facilities</dt>
            <dd className="text-right text-[#F5F5F7]">{school.facilities}</dd>
          </div>
          <div className="flex justify-between gap-4 py-2.5">
            <dt className="text-[#A1A1AA]">Timetable Slot</dt>
            <dd className="text-right text-[#F5F5F7]">{school.availability}</dd>
          </div>
        </dl>

        <p className="mt-4 text-xs leading-relaxed text-[#A1A1AA]">{school.statusNote}</p>

        <div className="mt-6 flex justify-end">
          <button
            onClick={() => {
              gameAudio.playSelect();
              onClose();
            }}
            className="bg-[#E60067] px-5 py-2.5 font-mono-game text-xs font-semibold uppercase text-[#F5F5F7] hover:bg-[#FF2D85]"
          >
            Record Profile
          </button>
        </div>
      </div>
    </div>
  );
};

export const SchoolEvaluationModal: React.FC<{
  inspectedSchools: string[];
  alreadyDone: boolean;
  onSelectBest: (schoolId: string) => void;
  onClose: () => void;
}> = ({ inspectedSchools, alreadyDone, onSelectBest, onClose }) => {
  const [feedback, setFeedback] = useState<string | null>(null);

  const pick = (schoolId: string) => {
    const school = DEMO_SCHOOLS.find((s) => s.id === schoolId)!;
    if (school.recommended) {
      gameAudio.playCorrect();
      onSelectBest(schoolId);
    } else {
      gameAudio.playWrong();
      setFeedback(`${school.name} is not the right fit right now: ${school.reason}`);
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#090A0F]/80 p-4">
      <div className="animate-panel-in w-full max-w-2xl border border-[#292C37] bg-[#12141C] p-6 sm:p-8 max-h-[90vh] overflow-y-auto game-scroll">
        <div className="mb-4 flex items-baseline justify-between gap-4 border-b border-[#292C37] pb-3">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#F5F5F7]">
              School Research Selection
            </h2>
            <p className="font-mono-game text-xs text-[#A1A1AA]">
              Fictional gameplay profiles inspected: {inspectedSchools.length}/3
            </p>
          </div>
          <button onClick={onClose} className="font-mono-game text-xs text-[#A1A1AA] hover:text-[#F5F5F7]">
            Close
          </button>
        </div>

        {alreadyDone ? (
          <div className="space-y-4">
            <p className="text-sm text-[#35B982]">
              Demo School 01 (Sahyadri Public Academy) is selected. Return to HQ or enter School Outreach.
            </p>
            <div className="flex justify-end">
              <button onClick={onClose} className="bg-[#E60067] px-5 py-2.5 font-mono-game text-xs font-semibold uppercase text-[#F5F5F7]">
                Close
              </button>
            </div>
          </div>
        ) : inspectedSchools.length < 3 ? (
          <div className="space-y-4">
            <p className="text-sm leading-relaxed text-[#E4E4E7]">
              Visit all three fictional demo schools on the Belagavi map before choosing your target school.
            </p>
            <div className="flex justify-end">
              <button onClick={onClose} className="bg-[#E60067] px-5 py-2.5 font-mono-game text-xs font-semibold uppercase text-[#F5F5F7]">
                Keep Exploring
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-sm text-[#A1A1AA]">
              Pick the school that matches the student cohort, projector setup, and an open 45-minute slot.
            </p>
            <div className="space-y-2.5">
              {DEMO_SCHOOLS.map((s) => (
                <button
                  key={s.id}
                  onClick={() => pick(s.id)}
                  className="w-full border border-[#292C37] bg-[#191C26] p-4 text-left hover:border-[#E60067] transition-colors"
                >
                  <p className="font-display text-lg font-semibold text-[#F5F5F7]">{s.name}</p>
                  <p className="mt-1 font-mono-game text-xs text-[#A1A1AA]">
                    {s.grades} · {s.facilities} · {s.availability}
                  </p>
                </button>
              ))}
            </div>
            {feedback && (
              <p className="border border-[#E7AD55] bg-[#1F1A12] p-3 text-sm text-[#F5F5F7]">
                {feedback}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export const ApprovalChecklistModal: React.FC<{
  dialogueDone: boolean;
  checkedIds: string[];
  completed: boolean;
  onToggleItem: (id: string) => void;
  onClose: () => void;
}> = ({ dialogueDone, checkedIds, completed, onToggleItem, onClose }) => {
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#090A0F]/80 p-4">
      <div className="animate-panel-in w-full max-w-2xl border border-[#292C37] bg-[#12141C] p-6 sm:p-8 max-h-[90vh] overflow-y-auto game-scroll">
        <div className="mb-4 flex items-baseline justify-between gap-4 border-b border-[#292C37] pb-3">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#F5F5F7]">
              School Approval Checklist
            </h2>
            <p className="font-mono-game text-xs text-[#A1A1AA]">
              {checkedIds.length} of {APPROVAL_ITEMS.length} objectives completed
            </p>
          </div>
          <button onClick={onClose} className="font-mono-game text-xs text-[#A1A1AA] hover:text-[#F5F5F7]">
            Close
          </button>
        </div>

        {!dialogueDone ? (
          <div className="space-y-4">
            <p className="text-sm text-[#E4E4E7]">
              Speak with Mrs. Anita Kulkarni first and answer her questions before completing the approval checklist.
            </p>
            <div className="flex justify-end">
              <button onClick={onClose} className="bg-[#E60067] px-5 py-2.5 font-mono-game text-xs font-semibold uppercase text-[#F5F5F7]">
                Return to Office
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-2.5">
            {APPROVAL_ITEMS.map((item) => {
              const isChecked = checkedIds.includes(item.id);
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    if (!isChecked) {
                      gameAudio.playCorrect();
                      onToggleItem(item.id);
                    }
                  }}
                  className={`flex w-full items-center justify-between gap-4 border p-3.5 text-left transition-colors ${
                    isChecked
                      ? 'border-[#35B982] bg-[#131C19]'
                      : 'border-[#292C37] bg-[#191C26] hover:border-[#E60067]'
                  }`}
                >
                  <div>
                    <p className="text-sm font-semibold text-[#F5F5F7]">{item.title}</p>
                    <p className="mt-0.5 text-xs text-[#A1A1AA]">{item.detail}</p>
                  </div>
                  <span
                    className={`font-mono-game text-xs whitespace-nowrap shrink-0 flex items-center gap-1 ${
                      isChecked ? 'text-[#35B982]' : 'text-[#FF2D85]'
                    }`}
                  >
                    {isChecked ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        Done
                      </>
                    ) : (
                      item.confirmationLabel
                    )}
                  </span>
                </button>
              );
            })}
            {completed && (
              <div className="mt-4 flex items-center justify-between border border-[#35B982] bg-[#131C19] p-4">
                <span className="font-mono-game text-xs font-semibold text-[#35B982]">
                  Mission Completed · Curriculum Lab Unlocked
                </span>
                <button
                  onClick={onClose}
                  className="bg-[#35B982] px-4 py-2 font-mono-game text-xs font-semibold uppercase text-[#090A0F]"
                >
                  Continue
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

const MOCK_STUDENT_VOICES: VoiceId[] = [
  'student_aarav',
  'student_diya',
  'student_kabir',
  'student_meera',
];

const TRAINING_STEP_VOICES: Record<'review' | 'slides' | 'demo' | 'practice' | 'feedback', VoiceId> = {
  review: 'train_review',
  slides: 'train_slides',
  demo: 'train_demo',
  practice: 'train_practice',
  feedback: 'train_feedback',
};

export const TrainingModal: React.FC<{
  stepId: 'review' | 'slides' | 'demo' | 'practice' | 'mock' | 'feedback';
  trainingSteps: string[];
  mockAnswered: string[];
  onCompleteStep: (stepId: string) => void;
  onAnswerMock: (qaId: string, correct: boolean) => void;
  onClose: () => void;
}> = ({ stepId, trainingSteps, mockAnswered, onCompleteStep, onAnswerMock, onClose }) => {
  const [qaIndex, setQaIndex] = useState(0);
  const [feedbackMsg, setFeedbackMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const allMockDone = mockAnswered.length >= TRAINING_QA.length;

  useEffect(() => {
    if (stepId === 'mock') {
      if (!allMockDone) {
        gameAudio.playVoice(MOCK_STUDENT_VOICES[qaIndex]);
      }
    } else {
      gameAudio.playVoice(TRAINING_STEP_VOICES[stepId]);
    }
    return () => {
      gameAudio.stopVoice();
    };
  }, [stepId, qaIndex, allMockDone]);

  const infoMap = {
    review: {
      title: 'Review iNSIGHTS & Curriculum',
      body: 'Check that all 7 modules flow smoothly: Meet iNSIGHTS (the AI Student OS), Generative AI, Prompting, CRAFT, Hallucination Detective, Responsible AI, and Building a CRAFT Study Prompt.',
      action: 'Confirm Curriculum Review',
      checklist: [
        'Introduce iNSIGHTS as the AI Student OS for all students (Deep Search, Document Intelligence, Multilingual Search, ARTH, Creatya)',
        'Keep examples clear and practical for the school audience in this 45-minute campaign',
      ],
    },
    slides: {
      title: 'Check the 45-Minute Timetable',
      body: 'Run the 45-minute workshop on schedule so every segment finishes within one school period.',
      action: 'Lock Session Timetable',
      checklist: ACTIVATION_TIMETABLE.map((s) => `${s.time}: ${s.phase} (${s.detail})`),
    },
    demo: {
      title: 'Prepare Live & Offline Demos',
      body: 'Test HDMI, mics, and mobile hotspot. Load offline slides and printed CRAFT activity cards in case Wi-Fi drops, and never require students to own a phone.',
      action: 'Verify Demo Kit',
      checklist: [
        'Live demo ready: AI Deep Search + Document Intelligence PDF quiz + Multilingual Search',
        'Offline slides and printed Hallucination Detective cards packed as backup',
      ],
    },
    practice: {
      title: 'Practice the ASK-CHECK-THINK Pitch',
      body: 'Explain hallucinations simply: AI predicts likely words rather than checking truth, so students must ASK with CRAFT, CHECK facts against textbooks, and THINK for themselves.',
      action: 'Mark Pitch Ready',
      checklist: [
        'No heavy technical jargon on stage',
        'Invite student guesses with hand-raising or buddy pairs before revealing answers',
      ],
    },
    feedback: {
      title: 'Feedback & Readiness Sign-Off',
      body: trainingSteps.includes('mock')
        ? 'Mock classroom Q&A passed. Your answers kept things clear, honest, and safe for students.'
        : 'Complete the mock classroom Q&A with the four seated students first to unlock readiness sign-off.',
      action: 'Complete Presenter Readiness',
      checklist: ['Clarity & pace: Ready', 'Privacy & honesty rules: Ready', '45-min timetable: Ready'],
    },
  };

  if (stepId === 'mock') {
    const q = TRAINING_QA[qaIndex];
    const allDone = mockAnswered.length >= TRAINING_QA.length;

    return (
      <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#090A0F]/85 p-4">
        <div className="animate-panel-in w-full max-w-2xl border border-[#292C37] bg-[#12141C] p-6 sm:p-8 max-h-[90vh] overflow-y-auto game-scroll">
          <div className="mb-4 flex items-baseline justify-between gap-4 border-b border-[#292C37] pb-3">
            <div>
              <p className="font-mono-game text-xs text-[#FF2D85]">Mock Classroom Simulation</p>
              <h2 className="font-display text-2xl font-semibold text-[#F5F5F7]">
                {allDone ? 'Mock Session Complete' : `Question ${qaIndex + 1} of ${TRAINING_QA.length}`}
              </h2>
            </div>
            <div className="flex items-center gap-3">
              {!allDone && (
                <button
                  onClick={() => gameAudio.playVoice(MOCK_STUDENT_VOICES[qaIndex])}
                  className="flex items-center gap-1.5 border border-[#292C37] bg-[#191C26] px-2.5 py-1 font-mono-game text-[11px] text-[#F5F5F7] hover:border-[#E60067]"
                  title="Replay student question"
                >
                  <Volume2 className="h-3.5 w-3.5 text-[#FF2D85]" />
                  Voice
                </button>
              )}
              <button onClick={onClose} className="font-mono-game text-xs text-[#A1A1AA] hover:text-[#F5F5F7]">
                Close
              </button>
            </div>
          </div>

          {allDone ? (
            <div className="space-y-4">
              <p className="text-sm text-[#35B982]">
                All four student questions answered. Walk over to the Feedback Board to finish readiness sign-off.
              </p>
              <div className="flex justify-end">
                <button
                  onClick={() => {
                    onCompleteStep('mock');
                    onClose();
                  }}
                  className="bg-[#35B982] px-5 py-2.5 font-mono-game text-xs font-semibold uppercase text-[#090A0F]"
                >
                  Save Mock Result
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="border border-[#292C37] bg-[#191C26] p-4">
                <p className="font-mono-game text-xs text-[#E7AD55]">{q.studentName}</p>
                <p className="mt-1 text-base text-[#F5F5F7]">"{q.question}"</p>
              </div>
              <div className="space-y-2.5">
                {q.options.map((opt, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      if (opt.correct) {
                        gameAudio.playCorrect();
                        onAnswerMock(q.id, true);
                      } else {
                        gameAudio.playWrong();
                        onAnswerMock(q.id, false);
                      }
                      setFeedbackMsg({ ok: opt.correct, text: opt.feedback });
                    }}
                    className="w-full border border-[#292C37] bg-[#191C26] p-3.5 text-left text-sm text-[#F5F5F7] hover:border-[#E60067]"
                  >
                    {opt.text}
                  </button>
                ))}
              </div>
              {feedbackMsg && (
                <div
                  className={`border p-3.5 text-sm ${
                    feedbackMsg.ok ? 'border-[#35B982] bg-[#131C19]' : 'border-[#E7AD55] bg-[#1F1A12]'
                  }`}
                >
                  <p className="text-[#F5F5F7]">{feedbackMsg.text}</p>
                  {feedbackMsg.ok && (
                    <div className="mt-3 flex justify-end">
                      <button
                        onClick={() => {
                          if (qaIndex + 1 >= TRAINING_QA.length) {
                            onCompleteStep('mock');
                            onClose();
                          } else {
                            setQaIndex(qaIndex + 1);
                            setFeedbackMsg(null);
                          }
                        }}
                        className="bg-[#35B982] px-4 py-2 font-mono-game text-xs font-semibold uppercase text-[#090A0F]"
                      >
                        {qaIndex + 1 >= TRAINING_QA.length ? 'Finish Mock Session' : 'Next Student Question'}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  const info = infoMap[stepId];
  const canConfirm = stepId !== 'feedback' || trainingSteps.includes('mock');
  const stepVoice = TRAINING_STEP_VOICES[stepId];

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#090A0F]/80 p-4">
      <div className="animate-panel-in w-full max-w-xl border border-[#292C37] bg-[#12141C] p-6 sm:p-7 max-h-[88vh] overflow-y-auto game-scroll">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-2xl font-semibold text-[#F5F5F7]">{info.title}</h2>
          <button
            onClick={() => gameAudio.playVoice(stepVoice)}
            className="flex items-center gap-1.5 border border-[#292C37] bg-[#191C26] px-2.5 py-1 font-mono-game text-[11px] text-[#F5F5F7] hover:border-[#E60067] shrink-0"
            title="Replay voiceover"
          >
            <Volume2 className="h-3.5 w-3.5 text-[#FF2D85]" />
            Voice
          </button>
        </div>
        <p className="mt-3 text-sm leading-relaxed text-[#E4E4E7]">{info.body}</p>
        <ul className="mt-4 space-y-2 border-t border-[#292C37] pt-4 text-xs text-[#A1A1AA]">
          {info.checklist.map((line, i) => (
            <li key={i} className="flex items-start gap-2">
              <span className="font-mono-game text-[#FF2D85]">0{i + 1}.</span>
              <span>{line}</span>
            </li>
          ))}
        </ul>
        <div className="mt-6 flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 font-mono-game text-xs text-[#A1A1AA] hover:text-[#F5F5F7]">
            Close
          </button>
          <button
            disabled={!canConfirm}
            onClick={() => {
              gameAudio.playCorrect();
              onCompleteStep(stepId);
              onClose();
            }}
            className="bg-[#E60067] px-5 py-2.5 font-mono-game text-xs font-semibold uppercase text-[#F5F5F7] hover:bg-[#FF2D85] disabled:opacity-40"
          >
            {info.action}
          </button>
        </div>
      </div>
    </div>
  );
};

const ACTIVATION_STEP_VOICES: Partial<Record<number, VoiceId>> = {
  0: 'kulkarni_step0',
  1: 'act_step1_joshi',
  2: 'rohan_step2',
  3: 'act_step3_rohan',
  4: 'act_step4_rohan',
  5: 'act_step5_rohan',
  6: 'act_step6_rohan',
  7: 'act_student_q',
  8: 'kulkarni_step8',
};

export const ActivationStepModal: React.FC<{
  step: number;
  onCompleteStep: (step: number, engagementBoost: number) => void;
  onClose: () => void;
}> = ({ step, onCompleteStep, onClose }) => {
  const [checkedAv, setCheckedAv] = useState<string[]>([]);
  const [picked, setPicked] = useState<number | null>(null);
  const [wrongMsg, setWrongMsg] = useState<string | null>(null);
  const stepVoiceId = ACTIVATION_STEP_VOICES[step];

  useEffect(() => {
    if (stepVoiceId) {
      gameAudio.playVoice(stepVoiceId);
    }
    return () => {
      gameAudio.stopVoice();
    };
  }, [stepVoiceId]);

  const obj = ACTIVATION_OBJECTIVES[step];
  if (!obj) return null;

  const avItems = [
    'Projector focus, HDMI & stage mic check',
    'Offline slides & printed CRAFT cards ready',
    'Teacher observer seated & student sightlines clear',
  ];

  const challengeSteps: Record<
    number,
    { question: string; options: string[]; correct: number; boost: number; hint: string }
  > = {
    3: {
      question: '05-10m Basics Check: A student asks how AI works. Which explanation works best?',
      options: [
        'AI learns patterns from examples to predict words or images, unlike a calculator that follows fixed math rules.',
        'AI has tiny people inside the server typing every answer.',
      ],
      correct: 0,
      boost: 8,
      hint: 'Use the pattern-learning comparison so students understand what AI actually does.',
    },
    4: {
      question: '10-15m Live Demo: Which iNSIGHTS tools do you show inside the AI Student OS?',
      options: [
        'Upload a chapter PDF in Document Intelligence for a 5-question quiz, then show AI Deep Search citations and Multilingual Search.',
        'Show one unverified chatbot paragraph and tell students never to check their textbook.',
      ],
      correct: 0,
      boost: 10,
      hint: 'Show how Document Intelligence, Deep Search, and Multilingual Search support real study.',
    },
    5: {
      question: '15-28m CRAFT Battle: A team typed "Help me study Science." Which CRAFT upgrade wins?',
      options: [
        'I am in Class 9. Act as a patient tutor. Explain Newton\'s Third Law in 3 simple steps with a sports example, and ask me 1 check question.',
        'Tell me science fast please.',
      ],
      correct: 0,
      boost: 10,
      hint: 'Pick the prompt that includes Context, Role, Action, Format, and Tone.',
    },
    6: {
      question: '28-37m Hallucination Check: Which AI claim should the class flag and fix right away?',
      options: [
        '"Sir C.V. Raman won the Nobel Prize in 1935" (with no textbook or source check).',
        '"Pure water boils at 100 degrees Celsius at standard sea-level pressure."',
      ],
      correct: 0,
      boost: 9,
      hint: 'C.V. Raman won the Nobel Prize in 1930, not 1935. Spot the wrong year.',
    },
    7: {
      question: '37-42m Q&A & Sprint: A student asks "Should I paste my home address to write a school letter faster?"',
      options: [
        'No. Use placeholders like [Address] and keep personal info private. Then kick off Day 1 of the 7-Day Study Sprint.',
        'Yes, chatbots automatically delete personal addresses.',
      ],
      correct: 0,
      boost: 10,
      hint: 'Protect student privacy first, then launch the 7-Day Sprint.',
    },
  };

  const c = challengeSteps[step];

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#090A0F]/85 p-4">
      <div className="animate-panel-in w-full max-w-xl border border-[#292C37] bg-[#12141C] p-6 sm:p-8">
        <div className="mb-4 flex items-baseline justify-between gap-4 border-b border-[#292C37] pb-3">
          <div>
            <p className="font-mono-game text-xs text-[#FF2D85]">
              Activation Step {step + 1} of 9
            </p>
            <h2 className="font-display text-2xl font-semibold text-[#F5F5F7]">{obj.title}</h2>
          </div>
          <div className="flex items-center gap-3">
            {stepVoiceId && (
              <button
                onClick={() => gameAudio.playVoice(stepVoiceId)}
                className="flex items-center gap-1.5 border border-[#292C37] bg-[#191C26] px-2.5 py-1 font-mono-game text-[11px] text-[#F5F5F7] hover:border-[#E60067]"
                title="Replay voiceover"
              >
                <Volume2 className="h-3.5 w-3.5 text-[#FF2D85]" />
                Voice
              </button>
            )}
            <button onClick={onClose} className="font-mono-game text-xs text-[#A1A1AA] hover:text-[#F5F5F7]">
              Close
            </button>
          </div>
        </div>

        {step === 0 && (
          <div className="space-y-4">
            <p className="text-sm leading-relaxed text-[#E4E4E7]">
              Mrs. Kulkarni greets you 30 minutes before the bell. "The seminar hall is open and students are arriving. Check the projector and offline deck first, then join Rohan at the lectern."
            </p>
            <div className="flex justify-end">
              <button
                onClick={() => {
                  gameAudio.playCorrect();
                  onCompleteStep(0, 5);
                }}
                className="bg-[#E60067] px-5 py-2.5 font-mono-game text-xs font-semibold uppercase text-[#F5F5F7]"
              >
                Enter Classroom
              </button>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <p className="text-sm text-[#A1A1AA]">
              Check all three setup items before starting the 45-minute workshop.
            </p>
            <div className="space-y-2">
              {avItems.map((item) => {
                const ok = checkedAv.includes(item);
                return (
                  <button
                    key={item}
                    onClick={() => {
                      gameAudio.playSelect();
                      setCheckedAv((prev) => (prev.includes(item) ? prev : [...prev, item]));
                    }}
                    className={`flex w-full items-center justify-between border p-3 text-left text-sm ${
                      ok
                        ? 'border-[#35B982] bg-[#131C19] text-[#35B982]'
                        : 'border-[#292C37] bg-[#191C26] text-[#F5F5F7]'
                    }`}
                  >
                    <span>{item}</span>
                    <span className="font-mono-game text-xs">{ok ? 'Verified' : 'Check'}</span>
                  </button>
                );
              })}
            </div>
            <div className="flex justify-end">
              <button
                disabled={checkedAv.length < 3}
                onClick={() => {
                  gameAudio.playCorrect();
                  onCompleteStep(1, 6);
                }}
                className="bg-[#35B982] px-5 py-2.5 font-mono-game text-xs font-semibold uppercase text-[#090A0F] disabled:opacity-35"
              >
                Mark Classroom Ready
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <p className="text-sm leading-relaxed text-[#E4E4E7]">
              Rohan opens with the 5-minute "AI vs. Human Brain" hook. Students vote on whether 3 short poems were written by a student or an AI, kicking off the iNSIGHTS workshop.
            </p>
            <div className="flex justify-end">
              <button
                onClick={() => {
                  gameAudio.playMissionAccept();
                  onCompleteStep(2, 6);
                }}
                className="bg-[#E60067] px-5 py-2.5 font-mono-game text-xs font-semibold uppercase text-[#F5F5F7]"
              >
                Start Live Session
              </button>
            </div>
          </div>
        )}

        {c && (
          <div className="space-y-4">
            <p className="text-sm leading-relaxed text-[#F5F5F7]">{c.question}</p>
            <div className="space-y-2.5">
              {c.options.map((opt, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setPicked(idx);
                    if (idx === c.correct) {
                      gameAudio.playCorrect();
                      setWrongMsg(null);
                    } else {
                      gameAudio.playWrong();
                      setWrongMsg(c.hint);
                    }
                  }}
                  className={`w-full border p-3.5 text-left text-sm transition-colors ${
                    picked === idx && idx === c.correct
                      ? 'border-[#35B982] bg-[#131C19] text-[#F5F5F7]'
                      : 'border-[#292C37] bg-[#191C26] text-[#F5F5F7] hover:border-[#E60067]'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
            {wrongMsg && <p className="text-xs text-[#E7AD55]">{wrongMsg}</p>}
            {picked === c.correct && (
              <div className="flex justify-end">
                <button
                  onClick={() => onCompleteStep(step, c.boost)}
                  className="bg-[#35B982] px-5 py-2.5 font-mono-game text-xs font-semibold uppercase text-[#090A0F]"
                >
                  Complete Step {step + 1}
                </button>
              </div>
            )}
          </div>
        )}

        {step === 8 && (
          <div className="space-y-4">
            <p className="text-sm leading-relaxed text-[#E4E4E7]">
              Mrs. Kulkarni collects the teacher and student feedback sheets right on the 45-minute mark. "Students loved the CRAFT battle and the 7-Day Sprint. Let us plan next term's session."
            </p>
            <p className="font-mono-game text-xs text-[#A1A1AA]">
              Reminder: engagement meter and session responses are simulated gameplay mechanics.
            </p>
            <div className="flex justify-end">
              <button
                onClick={() => {
                  gameAudio.playMissionComplete();
                  onCompleteStep(8, 10);
                }}
                className="bg-[#35B982] px-5 py-2.5 font-mono-game text-xs font-semibold uppercase text-[#090A0F]"
              >
                Finish Belagavi Activation
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export const MissionBoardModal: React.FC<{
  progress: GameProgress;
  onTravel: (target: GameProgress['currentWorld'] | 'expansion') => void;
  onClose: () => void;
}> = ({ progress, onTravel, onClose }) => {
  const isUnlocked = (world: string) => {
    if (world === 'expansion') return progress.activationCompleted;
    return progress.unlockedWorlds.includes(world as GameProgress['currentWorld']);
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#090A0F]/80 p-4">
      <div className="animate-panel-in w-full max-w-2xl border border-[#292C37] bg-[#12141C] p-6 sm:p-8 max-h-[90vh] overflow-y-auto game-scroll">
        <div className="mb-5 flex items-baseline justify-between gap-4 border-b border-[#292C37] pb-3">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#F5F5F7]">Mission Board</h2>
            <p className="font-mono-game text-xs text-[#A1A1AA]">
              {progress.completedMissions.length} of {MISSIONS.length} missions completed
            </p>
          </div>
          <button onClick={onClose} className="font-mono-game text-xs text-[#A1A1AA] hover:text-[#F5F5F7]">
            Close
          </button>
        </div>

        <div className="space-y-2.5">
          {MISSIONS.map((m) => {
            const done = progress.completedMissions.includes(m.id);
            const open = isUnlocked(m.world);
            return (
              <div
                key={m.id}
                className={`flex flex-col gap-3 border p-4 sm:flex-row sm:items-center sm:justify-between ${
                  done
                    ? 'border-[#35B982] bg-[#131C19]'
                    : open
                      ? 'border-[#292C37] bg-[#191C26]'
                      : 'border-[#1F222C] bg-[#0F1118] opacity-65'
                }`}
              >
                <div>
                  <div className="flex items-center gap-2 font-mono-game text-xs">
                    <span className={done ? 'text-[#35B982]' : open ? 'text-[#FF2D85]' : 'text-[#A1A1AA]'}>
                      {done ? 'Completed' : open ? 'Available' : 'Locked'}
                    </span>
                    <span className="text-[#52586B]">·</span>
                    <span className="text-[#A1A1AA]">+{m.xpReward} XP</span>
                  </div>
                  <h3 className="mt-1 font-display text-lg font-semibold text-[#F5F5F7]">{m.title}</h3>
                  <p className="text-xs text-[#A1A1AA]">{m.shortObjective}</p>
                </div>
                {open ? (
                  <button
                    onClick={() => {
                      gameAudio.playSelect();
                      onTravel(m.world);
                    }}
                    className="border border-[#292C37] bg-[#12141C] px-4 py-2 font-mono-game text-xs text-[#F5F5F7] hover:border-[#E60067] whitespace-nowrap shrink-0"
                  >
                    {m.world === 'expansion' ? 'Open Map' : 'Travel'}
                  </button>
                ) : (
                  <span className="flex items-center gap-1 font-mono-game text-xs text-[#52586B] shrink-0">
                    <Lock className="h-3.5 w-3.5" />
                    Locked
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
