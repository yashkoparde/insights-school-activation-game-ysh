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
