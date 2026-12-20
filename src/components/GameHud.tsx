import React, { useRef } from 'react';
import { BookOpen, ClipboardCheck, Map, Menu, Music, Navigation, Volume2, VolumeX } from 'lucide-react';
import { gameAudio } from '../game/audio';
import { ACTIVATION_OBJECTIVES, getLevelInfo } from '../game/data';
import { MinimapState } from '../game/engine';
import { GameProgress, InteractableZone } from '../game/types';
import { Minimap } from './Minimap';

interface GameHudProps {
  progress: GameProgress;
  worldName: string;
  worldSubtitle: string;
  nearZone: InteractableZone | null;
  minimapState: MinimapState | null;
  showArrows: boolean;
  onInteract: () => void;
  onOpenMap: () => void;
  onOpenGuide: () => void;
  onOpenChecklist: () => void;
  onOpenPause: () => void;
  onToggleAudio: () => void;
  onToggleAmbient: () => void;
  onToggleArrows: () => void;
  onJoystickChange: (x: number, y: number) => void;
}
