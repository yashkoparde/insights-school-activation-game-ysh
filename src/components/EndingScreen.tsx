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
  rankLabel: string,
  xp: number,
  dateStr: string
): void {
  const canvas = document.createElement('canvas');
  canvas.width = 1400;
  canvas.height = 920;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Background
  ctx.fillStyle = '#0B0D14';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle top bar glow
  const grad = ctx.createLinearGradient(0, 0, canvas.width, 0);
  grad.addColorStop(0, '#E60067');
  grad.addColorStop(0.5, '#FF2D85');
  grad.addColorStop(1, '#E7AD55');
  ctx.fillStyle = grad;
  ctx.fillRect(48, 48, canvas.width - 96, 8);

  // Outer and inner border frames
  ctx.strokeStyle = '#292C37';
  ctx.lineWidth = 3;
  ctx.strokeRect(48, 48, canvas.width - 96, canvas.height - 96);

  ctx.strokeStyle = '#E60067';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(66, 66, canvas.width - 132, canvas.height - 132);
