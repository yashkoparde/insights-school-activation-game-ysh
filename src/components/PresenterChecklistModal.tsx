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
