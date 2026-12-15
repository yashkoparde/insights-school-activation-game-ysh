import React, { useEffect, useState } from 'react';
import { Check, ClipboardCheck, Copy, Pause, Play, RotateCcw } from 'lucide-react';
import { gameAudio } from '../game/audio';

const CHECKLIST_STORAGE_KEY = 'insights_presenter_checklist_v1';

interface LiveChecklistState {
  schoolName: string;
  coordinatorRoom: string;
  studentCount: number;
  networkMode: 'wifi' | 'hotspot' | 'offline';
  checkedIds: string[];
  attendedCount: number;
  questionsCount: number;
  signupsCount: number;
  timerRunning: boolean;
  accumulatedSeconds: number;
  startedAtMs: number | null;
}

const DEFAULT_STATE: LiveChecklistState = {
  schoolName: 'Sahyadri Public Academy',
  coordinatorRoom: 'Mrs. Kulkarni · Auditorium',
  studentCount: 120,
  networkMode: 'wifi',
  checkedIds: [],
  attendedCount: 0,
  questionsCount: 0,
  signupsCount: 0,
  timerRunning: false,
  accumulatedSeconds: 0,
  startedAtMs: null,
};

const PRESENTER_CHECK_ITEMS = [
  { id: 'perm', phase: 'T-15m', label: 'Principal / Coordinator permission confirmed' },
  { id: 'av', phase: 'T-15m', label: 'Projector, HDMI/Type-C dongle, and stage mic tested' },
  { id: 'offline', phase: 'T-15m', label: 'Offline slide deck and printed CRAFT cards ready' },
  { id: 'devices', phase: 'T-10m', label: 'Group setup verified (no student smartphone needed)' },
  { id: 'safety', phase: 'Live', label: 'Teacher observer in room and privacy rule stated' },
  { id: 'feedback', phase: 'Post', label: 'Student and teacher feedback forms collected' },
  { id: 'log', phase: 'Post', label: 'Headcount, sprint signups, and Fellow nominees logged' },
];

const PACING_SEGMENTS = [
  { startMin: 0, endMin: 5, label: '00-05m · Curiosity Hook ("AI vs. Human Brain")' },
  { startMin: 5, endMin: 15, label: '05-15m · Live iNSIGHTS Demo (Deep Search, Doc Intel, Multilingual)' },
  { startMin: 15, endMin: 28, label: '15-28m · CRAFT Prompt Battle on Stage' },
  { startMin: 28, endMin: 37, label: '28-37m · Hallucination Detective Check' },
  { startMin: 37, endMin: 42, label: '37-42m · Student Q&A & 7-Day Sprint Launch' },
  { startMin: 42, endMin: 45, label: '42-45m · Closing Badges & Feedback Forms' },
