import { gameAudio, SurfaceMaterial } from './audio';
import {
  Direction,
  InteractableZone,
  Rect,
  WorldDefinition,
  WorldProp,
} from './types';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  gravity?: number;
}

interface FloatingText {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
