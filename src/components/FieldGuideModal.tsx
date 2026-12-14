import React, { useState } from 'react';
import { BookOpen, Check } from 'lucide-react';
import { gameAudio } from '../game/audio';
import {
  ACTIVATION_TIMETABLE,
  CRAFT_STEPS,
  FIELD_ESSENTIALS,
  INSIGHTS_OVERVIEW,
  SCHOOL_FORMATS,
  STUDY_SPRINT_DAYS,
} from '../game/data';
import { GameProgress } from '../game/types';

type GuideTabId = 'insights' | 'basics' | 'craft' | 'timetable' | 'sprint' | 'safety';

const GUIDE_TABS: { id: GuideTabId; number: string; title: string }[] = [
  { id: 'insights', number: '01', title: 'Meet iNSIGHTS' },
  { id: 'basics', number: '02', title: 'AI Basics & 3-Word Code' },
  { id: 'craft', number: '03', title: 'CRAFT Prompting' },
  { id: 'timetable', number: '04', title: 'Activation Timetable' },
  { id: 'sprint', number: '05', title: '7-Day Study Sprint' },
  { id: 'safety', number: '06', title: 'Safety & Backup Plan' },
];

export const FieldGuideModal: React.FC<{
  progress: GameProgress;
  onClose: () => void;
}> = ({ progress, onClose }) => {
  const [selectedId, setSelectedId] = useState<GuideTabId>('insights');

  const completedStats = [
    { label: 'Discovery', done: progress.discoveryCompleted },
    { label: 'Outreach', done: progress.outreachCompleted },
    { label: 'Curriculum', done: `${progress.completedModules.length}/7` },
    { label: 'Training', done: `${progress.trainingSteps.length}/6` },
    { label: 'Activation', done: progress.activationCompleted ? 'Done' : `${progress.activationStep}/9` },
    { label: 'Certificate', done: progress.endingSeen ? 'Ready' : progress.activationCompleted ? 'Submit' : 'Locked' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#090A0F]/85 p-3 sm:p-6">
      <div className="animate-panel-in flex h-[86vh] w-full max-w-4xl flex-col border border-[#292C37] bg-[#12141C] overflow-hidden">
        <div className="flex items-center justify-between gap-4 border-b border-[#292C37] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <BookOpen className="h-5 w-5 text-[#FF2D85]" />
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#F5F5F7]">
                iNSIGHTS School Field Guide
              </h2>
              <p className="font-mono-game text-xs text-[#A1A1AA]">
                Platform intro, CRAFT prompting, session timetables, and classroom rules
              </p>
