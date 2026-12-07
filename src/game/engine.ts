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
}

export interface MinimapState {
  playerX: number;
  playerY: number;
  playerDir: Direction;
  world: WorldDefinition;
}

export interface EngineCallbacks {
  onInteract: (action: string, zone: InteractableZone) => void;
  onNearInteractableChange: (zone: InteractableZone | null) => void;
  onPlayerMove?: (x: number, y: number) => void;
  onMinimapTick?: (state: MinimapState) => void;
}

export class GameCanvasEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private world: WorldDefinition;
  private callbacks: EngineCallbacks;

  private playerX = 560;
  private playerY = 440;
  private vx = 0;
  private vy = 0;
  private playerDir: Direction = 'down';
  private walkPhase = 0;
