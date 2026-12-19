import React, { useState } from 'react';
import { Award, Check, Lock } from 'lucide-react';
import { gameAudio } from '../game/audio';
import { ACHIEVEMENTS, getLevelInfo, MISSIONS } from '../game/data';
import { GameProgress, WorldId } from '../game/types';

interface PauseMenuProps {
  progress: GameProgress;
  onResume: () => void;
  onOpenJournal: () => void;
  onOpenMap: () => void;
  onTravelWorld: (world: WorldId) => void;
  onResetConfirm: () => void;
  onMainMenu: () => void;
}

const WORLD_LABELS: { id: WorldId; label: string }[] = [
  { id: 'hq', label: 'Headquarters' },
  { id: 'discovery', label: 'School Discovery' },
  { id: 'outreach', label: 'Coordinator Office' },
  { id: 'curriculum', label: 'Curriculum Lab' },
  { id: 'training', label: 'Training Room' },
  { id: 'activation', label: 'School Activation' },
];

export const PauseMenu: React.FC<PauseMenuProps> = ({
