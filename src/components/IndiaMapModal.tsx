import React from 'react';
import { Award, Check, ExternalLink, MapPin, MessageCircle } from 'lucide-react';
import { gameAudio } from '../game/audio';
import { CITIES, WHATSAPP_DISPLAY, WHATSAPP_URL } from '../game/data';
import { GameProgress } from '../game/types';

// Accurate simplified geographic boundary polygon [lon, lat] for India
const INDIA_OUTLINE: [number, number][] = [
  [74.0, 36.8], [76.2, 36.5], [78.4, 35.4], [79.1, 34.0], [78.6, 32.5],
  [79.7, 31.1], [80.9, 30.2], [80.1, 29.0], [81.6, 27.9], [84.1, 27.4],
  [86.5, 26.8], [88.2, 27.9], [88.9, 27.3], [89.8, 26.8], [91.5, 26.9],
  [92.4, 27.7], [94.2, 28.4], [96.0, 29.1], [97.3, 28.2], [96.2, 26.9],
  [95.1, 25.4], [94.3, 24.1], [93.2, 22.1], [92.4, 22.6], [92.2, 24.1],
  [91.4, 24.9], [89.9, 25.3], [89.1, 24.3], [88.9, 22.0], [88.0, 21.6],
  [86.9, 21.4], [86.0, 20.3], [84.8, 19.2], [83.3, 17.7], [82.2, 16.7],
  [80.9, 15.8], [80.1, 14.3], [80.3, 13.0], [79.9, 11.4], [79.2, 10.2],
  [78.2, 8.8], [77.5, 8.08], [76.9, 8.5], [76.2, 10.1], [75.4, 11.8],
  [74.7, 13.3], [74.1, 15.0], [73.4, 16.9], [72.8, 19.0], [72.7, 20.8],
  [72.2, 21.6], [71.1, 20.8], [69.7, 21.5], [68.4, 22.8], [68.9, 23.6],
  [70.3, 24.4], [70.2, 25.7], [69.5, 26.9], [70.9, 28.2], [72.7, 29.8],
  [73.8, 31.1], [74.6, 32.3], [73.6, 33.8], [74.0, 35.4], [74.0, 36.8],
];

export function projectIndiaCoord(lat: number, lon: number): { x: number; y: number } {
  const minLon = 67.2;
  const maxLon = 98.2;
  const minLat = 6.8;
