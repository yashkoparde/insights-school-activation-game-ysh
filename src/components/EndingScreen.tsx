import React, { useEffect, useState } from 'react';
import {
  Award,
  Download,
  ExternalLink,
  MessageCircle,
  Pencil,
  Printer,
  Volume2,
} from 'lucide-react';
import { gameAudio } from '../game/audio';
import {
  ACHIEVEMENTS,
  getLevelInfo,
  WHATSAPP_DISPLAY,
  WHATSAPP_URL,
} from '../game/data';
import { GameProgress } from '../game/types';
import { IndiaSvgMap } from './IndiaMapModal';

interface EndingScreenProps {
  progress: GameProgress;
  onSavePlayerName: (name: string) => void;
  onPlayAgain: () => void;
  onReturnToMap: () => void;
}

function downloadCertificatePng(
  recipientName: string,
