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
  private isMoving = false;
  private isSprinting = false;
  private squashY = 1;
  private wasMoving = false;
  private footstepCooldown = 0;
  private dustCooldown = 0;

  private camX = 0;
  private camY = 0;
  private shakeTimer = 0;
  private shakeMagnitude = 0;
  private transitionAlpha = 0;
  private elapsed = 0;

  private keys = new Set<string>();
  private joyVec = { x: 0, y: 0 };
  private activePointerId: number | null = null;
  private touchStartScreen = { x: 0, y: 0 };
  private touchCurrentScreen = { x: 0, y: 0 };
  private touchDragging = false;
  private touchStickVec = { x: 0, y: 0 };
  private moveTarget: { x: number; y: number; autoInteractId?: string } | null = null;
  private moveStuckTimer = 0;
  private lastTargetDist = Infinity;
  private controlsLocked = false;
  private showArrows = true;

  private rafId: number | null = null;
  private lastTime = 0;
  private activeInteractableId: string | null = null;
  private particles: Particle[] = [];
  private floatingTexts: FloatingText[] = [];
  private moveReportTimer = 0;
  private minimapTimer = 0;

  private readonly walkSpeed = 235;
  private readonly sprintSpeed = 335;
  private readonly accel = 1850;
  private readonly friction = 14;
  private readonly playerHalfW = 13;
  private readonly playerHalfH = 10;

  constructor(
    canvas: HTMLCanvasElement,
    initialWorld: WorldDefinition,
    callbacks: EngineCallbacks,
    startX?: number,
    startY?: number
  ) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) {
      throw new Error('Could not initialize 2D canvas context');
    }
    this.ctx = context;
    this.world = initialWorld;
    this.callbacks = callbacks;
    this.playerX = startX ?? initialWorld.spawnX;
    this.playerY = startY ?? initialWorld.spawnY;

    this.handleKeyDown = this.handleKeyDown.bind(this);
    this.handleKeyUp = this.handleKeyUp.bind(this);
    this.handlePointerDown = this.handlePointerDown.bind(this);
    this.handlePointerMove = this.handlePointerMove.bind(this);
    this.handlePointerUp = this.handlePointerUp.bind(this);
    this.handleResize = this.handleResize.bind(this);
    this.loop = this.loop.bind(this);
  }

  public start(): void {
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('resize', this.handleResize);
    this.canvas.addEventListener('pointerdown', this.handlePointerDown);
    window.addEventListener('pointermove', this.handlePointerMove);
    window.addEventListener('pointerup', this.handlePointerUp);
    window.addEventListener('pointercancel', this.handlePointerUp);
    this.handleResize();
    this.snapCamera();
    this.lastTime = performance.now();
    this.pushMinimap();
    this.rafId = requestAnimationFrame(this.loop);
  }

  public destroy(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('resize', this.handleResize);
    this.canvas.removeEventListener('pointerdown', this.handlePointerDown);
    window.removeEventListener('pointermove', this.handlePointerMove);
    window.removeEventListener('pointerup', this.handlePointerUp);
    window.removeEventListener('pointercancel', this.handlePointerUp);
  }

  public setWorld(world: WorldDefinition, keepPosition = false): void {
    this.world = world;
    this.vx = 0;
    this.vy = 0;
    this.moveTarget = null;
    this.activePointerId = null;
    this.touchDragging = false;
    this.touchStickVec = { x: 0, y: 0 };
    if (!keepPosition) {
      this.playerX = world.spawnX;
      this.playerY = world.spawnY;
      this.playerDir = 'up';
      this.snapCamera();
      this.particles = [];
      this.transitionAlpha = 0.85;
      gameAudio.playDoorTransition();
    }
    this.checkNearestInteractable(true);
    this.pushMinimap();
  }

  public updateWorldMetadata(world: WorldDefinition): void {
    this.world = world;
    this.checkNearestInteractable(true);
    this.pushMinimap();
  }

  public setControlsLocked(locked: boolean): void {
    this.controlsLocked = locked;
    if (locked) {
      this.keys.clear();
      this.joyVec = { x: 0, y: 0 };
      this.activePointerId = null;
      this.touchDragging = false;
      this.touchStickVec = { x: 0, y: 0 };
      this.moveTarget = null;
      this.isMoving = false;
      this.vx = 0;
      this.vy = 0;
    }
  }

  public setShowArrows(show: boolean): void {
    this.showArrows = show;
  }

  public setJoystickVector(x: number, y: number): void {
    this.joyVec = { x, y };
  }

  public triggerInteract(): void {
    if (this.controlsLocked) return;
    const zone = this.findNearestInteractable();
    if (zone) {
      gameAudio.playInteract();
      this.squashY = 0.86;
      this.spawnBurst(zone.x, zone.y - 10, '#FF2D85', 10, 80);
      this.callbacks.onInteract(zone.action, zone);
    }
  }

  public spawnBurst(x: number, y: number, color = '#E60067', count = 18, gravity = 120): void {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const speed = 55 + Math.random() * 145;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 22,
        life: 0.42 + Math.random() * 0.38,
        maxLife: 0.8,
        size: 3 + Math.random() * 4,
        color,
        gravity,
      });
    }
  }

  private spawnDust(x: number, y: number, color = '#3C4256', count = 2): void {
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: x + (Math.random() - 0.5) * 12,
        y: y + (Math.random() - 0.5) * 5,
        vx: (Math.random() - 0.5) * 28 - this.vx * 0.08,
        vy: -12 - Math.random() * 18,
        life: 0.25 + Math.random() * 0.16,
        maxLife: 0.41,
        size: 3 + Math.random() * 2,
        color,
        gravity: -12,
      });
    }
  }

  public spawnPlayerBurst(color = '#FF2D85', text?: string): void {
    this.spawnBurst(this.playerX, this.playerY - 12, color, 22, 130);
    this.squashY = 1.15;
    if (text) {
      this.floatingTexts.push({
        x: this.playerX,
        y: this.playerY - 48,
        text,
        color,
        life: 1.4,
        maxLife: 1.4,
      });
    }
  }

  public shake(magnitude = 5, duration = 0.18): void {
    this.shakeMagnitude = magnitude;
    this.shakeTimer = duration;
  }

  public getPlayerPosition(): { x: number; y: number } {
    return { x: this.playerX, y: this.playerY };
  }

  private pushMinimap(): void {
    this.callbacks.onMinimapTick?.({
      playerX: this.playerX,
      playerY: this.playerY,
      playerDir: this.playerDir,
      world: this.world,
    });
  }

  private handleResize(): void {
    const parent = this.canvas.parentElement;
    const cssW = parent ? parent.clientWidth : window.innerWidth;
    const cssH = parent ? parent.clientHeight : window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.max(1, Math.floor(cssW * dpr));
    this.canvas.height = Math.max(1, Math.floor(cssH * dpr));
    this.canvas.style.width = `${cssW}px`;
    this.canvas.style.height = `${cssH}px`;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  private handleKeyDown(e: KeyboardEvent): void {
    gameAudio.unlock();
    if (this.controlsLocked) return;
    const k = e.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) {
      e.preventDefault();
    }
    this.keys.add(k);
    if (k === 'e' || k === ' ') {
      if (!e.repeat) {
        this.triggerInteract();
      }
    }
  }

  private handleKeyUp(e: KeyboardEvent): void {
    this.keys.delete(e.key.toLowerCase());
  }

  private handlePointerDown(e: PointerEvent): void {
    gameAudio.unlock();
    if (this.controlsLocked) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (this.activePointerId !== null) return;

    this.activePointerId = e.pointerId;
    try {
      this.canvas.setPointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture is unavailable
    }

    this.touchStartScreen = { x: e.clientX, y: e.clientY };
    this.touchCurrentScreen = { x: e.clientX, y: e.clientY };
    this.touchDragging = false;
    this.touchStickVec = { x: 0, y: 0 };
  }

  private handlePointerMove(e: PointerEvent): void {
    if (e.pointerId !== this.activePointerId) return;
    if (this.controlsLocked) {
      this.activePointerId = null;
      this.touchDragging = false;
      this.touchStickVec = { x: 0, y: 0 };
      return;
    }

    this.touchCurrentScreen = { x: e.clientX, y: e.clientY };
    const dx = e.clientX - this.touchStartScreen.x;
    const dy = e.clientY - this.touchStartScreen.y;
    const dist = Math.hypot(dx, dy);

    if (dist > 14) {
      this.touchDragging = true;
      this.moveTarget = null;
      const maxDrag = 52;
      const strength = Math.min(dist, maxDrag) / maxDrag;
      this.touchStickVec = {
        x: (dx / dist) * strength,
        y: (dy / dist) * strength,
      };
    }
  }

  private handlePointerUp(e: PointerEvent): void {
    if (e.pointerId !== this.activePointerId) return;
    try {
      if (this.canvas.hasPointerCapture(e.pointerId)) {
        this.canvas.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore release errors
    }

    const wasDragging = this.touchDragging;
    this.activePointerId = null;
    this.touchDragging = false;
    this.touchStickVec = { x: 0, y: 0 };

    if (wasDragging || this.controlsLocked) return;

    const rect = this.canvas.getBoundingClientRect();
    const worldX = e.clientX - rect.left + this.camX;
    const worldY = e.clientY - rect.top + this.camY;

    // Check if the tap landed on an interactable zone
    let tappedZone: InteractableZone | null = null;
    let bestDist = Infinity;
    for (const z of this.world.interactables) {
      const hitRadius = Math.max(z.radius + 14, 48);
      const d = Math.hypot(worldX - z.x, worldY - z.y);
      if (d <= hitRadius && d < bestDist) {
        bestDist = d;
        tappedZone = z;
      }
    }

    if (tappedZone) {
      if (this.activeInteractableId === tappedZone.id) {
        this.moveTarget = null;
        this.triggerInteract();
        return;
      }
      this.moveTarget = { x: tappedZone.x, y: tappedZone.y, autoInteractId: tappedZone.id };
    } else {
      this.moveTarget = { x: worldX, y: worldY };
    }

    this.moveStuckTimer = 0;
    this.lastTargetDist = Infinity;
  }

  private getSurfaceAt(x: number, y: number): SurfaceMaterial {
    let mat: SurfaceMaterial = 'tile';
    for (const f of this.world.floors) {
      if (x >= f.x && x <= f.x + f.w && y >= f.y && y <= f.y + f.h) {
        if (f.kind === 'carpet') mat = 'carpet';
        else if (f.kind === 'grass') mat = 'grass';
        else if (f.kind === 'road' || f.kind === 'crosswalk') mat = 'road';
        else mat = 'tile';
      }
    }
    return mat;
  }

  private getCollisionBoxes(): Rect[] {
    const boxes: Rect[] = [...this.world.walls];
    for (const p of this.world.props) {
      if (p.solid) {
        boxes.push({ x: p.x, y: p.y + p.h * 0.28, w: p.w, h: p.h * 0.72 });
      }
    }
    for (const n of this.world.npcs) {
      if (!n.seated) {
        boxes.push({ x: n.x - 12, y: n.y - 8, w: 24, h: 18 });
      }
    }
    return boxes;
  }

  private collides(x: number, y: number, boxes: Rect[]): boolean {
    const left = x - this.playerHalfW;
    const right = x + this.playerHalfW;
    const top = y - this.playerHalfH;
    const bottom = y + this.playerHalfH;
    for (const b of boxes) {
      if (right > b.x && left < b.x + b.w && bottom > b.y && top < b.y + b.h) {
        return true;
      }
    }
    return false;
  }

  private findNearestInteractable(): InteractableZone | null {
    let best: InteractableZone | null = null;
    let bestDist = Infinity;
    for (const z of this.world.interactables) {
      const dist = Math.hypot(this.playerX - z.x, this.playerY - z.y);
      if (dist <= z.radius && dist < bestDist) {
        best = z;
        bestDist = dist;
      }
    }
    return best;
  }

  private findPrimaryObjective(): InteractableZone | null {
    let best: InteractableZone | null = null;
    let bestDist = Infinity;
    for (const z of this.world.interactables) {
      if (!z.highlight) continue;
      const dist = Math.hypot(this.playerX - z.x, this.playerY - z.y);
      if (dist < bestDist) {
        best = z;
        bestDist = dist;
      }
    }
    return best;
  }

  private checkNearestInteractable(force = false): void {
    const nearest = this.findNearestInteractable();
    const id = nearest ? nearest.id : null;
    if (force || id !== this.activeInteractableId) {
      if (id && id !== this.activeInteractableId && !force) {
        gameAudio.playProximityPing();
      }
      this.activeInteractableId = id;
      this.callbacks.onNearInteractableChange(nearest);
    }
  }

  private snapCamera(): void {
    const cssW = this.canvas.clientWidth || window.innerWidth;
    const cssH = this.canvas.clientHeight || window.innerHeight;
    this.camX = this.playerX - cssW / 2;
    this.camY = this.playerY - cssH / 2;
    this.clampCamera(cssW, cssH);
  }

  private clampCamera(cssW: number, cssH: number): void {
    if (this.world.width <= cssW) {
      this.camX = -(cssW - this.world.width) / 2;
    } else {
      this.camX = Math.max(0, Math.min(this.world.width - cssW, this.camX));
    }
    if (this.world.height <= cssH) {
      this.camY = -(cssH - this.world.height) / 2;
    } else {
      this.camY = Math.max(0, Math.min(this.world.height - cssH, this.camY));
    }
  }

  private update(dt: number): void {
    this.elapsed += dt;

    // Squash & stretch recovery spring
    this.squashY += (1 - this.squashY) * Math.min(1, dt * 14);

    if (this.transitionAlpha > 0) {
      this.transitionAlpha = Math.max(0, this.transitionAlpha - dt * 2.4);
    }

    if (!this.controlsLocked) {
      let ix = 0;
      let iy = 0;
      if (this.keys.has('w') || this.keys.has('arrowup')) iy -= 1;
      if (this.keys.has('s') || this.keys.has('arrowdown')) iy += 1;
      if (this.keys.has('a') || this.keys.has('arrowleft')) ix -= 1;
      if (this.keys.has('d') || this.keys.has('arrowright')) ix += 1;
      const keyInputActive = ix !== 0 || iy !== 0;
      this.isSprinting = this.keys.has('shift');

      const joyInputActive = Math.abs(this.joyVec.x) > 0.1 || Math.abs(this.joyVec.y) > 0.1;
      const touchDragActive =
        this.touchDragging &&
        (Math.abs(this.touchStickVec.x) > 0.08 || Math.abs(this.touchStickVec.y) > 0.08);

      if (keyInputActive || joyInputActive || touchDragActive) {
        this.moveTarget = null;
      }

      if (joyInputActive) {
        ix = this.joyVec.x;
        iy = this.joyVec.y;
        const mag = Math.hypot(ix, iy);
        this.isSprinting = mag > 0.88;
      } else if (!keyInputActive && touchDragActive) {
        ix = this.touchStickVec.x;
        iy = this.touchStickVec.y;
        const mag = Math.hypot(ix, iy);
        this.isSprinting = mag > 0.86;
      } else if (!keyInputActive && this.moveTarget) {
        const tx = this.moveTarget.x - this.playerX;
        const ty = this.moveTarget.y - this.playerY;
        const dist = Math.hypot(tx, ty);

        if (
          dist <= 10 ||
          (this.moveTarget.autoInteractId &&
            this.activeInteractableId === this.moveTarget.autoInteractId &&
            dist < 34)
        ) {
          const triggerId = this.moveTarget.autoInteractId;
          this.moveTarget = null;
          if (triggerId && this.activeInteractableId === triggerId) {
            this.triggerInteract();
          }
        } else {
          if (dist < this.lastTargetDist - 2) {
            this.lastTargetDist = dist;
            this.moveStuckTimer = 0;
          } else {
            this.moveStuckTimer += dt;
          }

          if (this.moveStuckTimer > 0.45) {
            this.moveTarget = null;
          } else {
            ix = tx / dist;
            iy = ty / dist;
            this.isSprinting = dist > 155;
          }
        }
      }

      const len = Math.hypot(ix, iy);
      if (len > 1) {
        ix /= len;
        iy /= len;
      }

      const targetMax = this.isSprinting ? this.sprintSpeed : this.walkSpeed;

      if (len > 0.05) {
        this.vx += ix * this.accel * dt;
        this.vy += iy * this.accel * dt;
        const spd = Math.hypot(this.vx, this.vy);
        if (spd > targetMax) {
          this.vx = (this.vx / spd) * targetMax;
          this.vy = (this.vy / spd) * targetMax;
        }
        if (Math.abs(ix) > Math.abs(iy)) {
          this.playerDir = ix > 0 ? 'right' : 'left';
        } else {
          this.playerDir = iy > 0 ? 'down' : 'up';
        }
      } else {
        const drag = Math.exp(-this.friction * dt);
        this.vx *= drag;
        this.vy *= drag;
        if (Math.hypot(this.vx, this.vy) < 4) {
          this.vx = 0;
          this.vy = 0;
        }
      }

      const speed = Math.hypot(this.vx, this.vy);
      this.isMoving = speed > 16;

      if (this.isMoving && !this.wasMoving) {
        this.squashY = 0.91;
      } else if (!this.isMoving && this.wasMoving) {
        this.squashY = 1.07;
      }
      this.wasMoving = this.isMoving;

      const boxes = this.getCollisionBoxes();
      const dx = this.vx * dt;
      const dy = this.vy * dt;
      let hitWall = false;

      // Axis-separated with gentle corner sliding so doorways never snag
      if (dx !== 0) {
        const nx = this.playerX + dx;
        if (!this.collides(nx, this.playerY, boxes)) {
          this.playerX = nx;
        } else {
          if (!this.collides(nx, this.playerY - 10, boxes)) {
            this.playerY -= Math.abs(dx) * 0.65;
          } else if (!this.collides(nx, this.playerY + 10, boxes)) {
            this.playerY += Math.abs(dx) * 0.65;
          } else {
            if (Math.abs(this.vx) > 150) hitWall = true;
            this.vx *= -0.15;
          }
        }
      }

      if (dy !== 0) {
        const ny = this.playerY + dy;
        if (!this.collides(this.playerX, ny, boxes)) {
          this.playerY = ny;
        } else {
          if (!this.collides(this.playerX - 10, ny, boxes)) {
            this.playerX -= Math.abs(dy) * 0.65;
          } else if (!this.collides(this.playerX + 10, ny, boxes)) {
            this.playerX += Math.abs(dy) * 0.65;
          } else {
            if (Math.abs(this.vy) > 150) hitWall = true;
            this.vy *= -0.15;
          }
        }
      }

      if (hitWall) {
        gameAudio.playBump();
        this.spawnDust(this.playerX, this.playerY + 4, '#52586B', 3);
      }

      if (this.isMoving) {
        const animSpeed = this.isSprinting ? 15 : 10.5;
        this.walkPhase += dt * animSpeed * Math.min(1.2, speed / this.walkSpeed);

        const surface = this.getSurfaceAt(this.playerX, this.playerY);
        this.footstepCooldown -= dt;
        if (this.footstepCooldown <= 0) {
          gameAudio.playStep(surface, this.isSprinting);
          this.footstepCooldown = this.isSprinting ? 0.2 : 0.29;
        }

        this.dustCooldown -= dt;
        if (this.dustCooldown <= 0) {
          const dustCol = surface === 'grass' ? '#295744' : surface === 'carpet' ? '#493145' : '#3C4256';
          this.spawnDust(this.playerX, this.playerY + 8, dustCol, this.isSprinting ? 2 : 1);
          this.dustCooldown = this.isSprinting ? 0.08 : 0.16;
        }

        this.moveReportTimer += dt;
        if (this.moveReportTimer >= 0.4 && this.callbacks.onPlayerMove) {
          this.moveReportTimer = 0;
          this.callbacks.onPlayerMove(Math.round(this.playerX), Math.round(this.playerY));
        }
      }
    }

    this.checkNearestInteractable();

    // Update minimap at smooth 15fps
    this.minimapTimer += dt;
    if (this.minimapTimer >= 0.065) {
      this.minimapTimer = 0;
      this.pushMinimap();
    }

    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += (p.gravity ?? 120) * dt;
      p.vx *= Math.exp(-2.2 * dt);
      p.life -= dt;
      if (p.life <= 0) this.particles.splice(i, 1);
    }

    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.y -= 36 * dt;
      ft.life -= dt;
      if (ft.life <= 0) this.floatingTexts.splice(i, 1);
    }

    // Smooth camera follow with subtle velocity look-ahead
    const cssW = this.canvas.clientWidth || window.innerWidth;
    const cssH = this.canvas.clientHeight || window.innerHeight;
    const lookAheadX = this.vx * 0.14;
    const lookAheadY = this.vy * 0.14;
    const targetX = this.playerX + lookAheadX - cssW / 2;
    const targetY = this.playerY + lookAheadY - cssH / 2;
    const lerp = 1 - Math.exp(-7.5 * dt);
    this.camX += (targetX - this.camX) * lerp;
    this.camY += (targetY - this.camY) * lerp;
    this.clampCamera(cssW, cssH);

    if (this.shakeTimer > 0) {
      this.shakeTimer = Math.max(0, this.shakeTimer - dt);
    }
  }

  private render(): void {
    const ctx = this.ctx;
    const cssW = this.canvas.clientWidth || window.innerWidth;
    const cssH = this.canvas.clientHeight || window.innerHeight;

    ctx.fillStyle = this.world.bgColor;
    ctx.fillRect(0, 0, cssW, cssH);

    let sx = 0;
    let sy = 0;
    if (this.shakeTimer > 0) {
      sx = (Math.random() - 0.5) * this.shakeMagnitude * 2;
      sy = (Math.random() - 0.5) * this.shakeMagnitude * 2;
    }

    ctx.save();
    ctx.translate(Math.round(-this.camX + sx), Math.round(-this.camY + sy));

    this.drawFloors(ctx);
    this.drawInteractablePads(ctx);

    if (this.moveTarget) {
      const pulse = 8 + Math.sin(this.elapsed * 8) * 3;
      ctx.save();
      ctx.strokeStyle = '#FF2D85';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(this.moveTarget.x, this.moveTarget.y, pulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#F5F5F7';
      ctx.beginPath();
      ctx.arc(this.moveTarget.x, this.moveTarget.y, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    const primaryObj = this.findPrimaryObjective();
    if (this.showArrows && primaryObj) {
      this.drawGroundGuideArrows(ctx, primaryObj);
    }

    this.drawWalls(ctx);

    // Collect Y-sorted drawables
    const drawList: { ySort: number; draw: () => void }[] = [];

    for (const p of this.world.props) {
      drawList.push({
        ySort: p.y + p.h,
        draw: () => this.drawProp(ctx, p),
      });
    }

    for (const npc of this.world.npcs) {
      // NPC faces player when close
      let dir = npc.dir;
      const dist = Math.hypot(this.playerX - npc.x, this.playerY - npc.y);
      if (!npc.seated && dist < 130) {
        const dx = this.playerX - npc.x;
        const dy = this.playerY - npc.y;
        dir =
          Math.abs(dx) > Math.abs(dy)
            ? dx > 0
              ? 'right'
              : 'left'
            : dy > 0
              ? 'down'
              : 'up';
      }
      drawList.push({
        ySort: npc.y + 8,
        draw: () =>
          this.drawCharacter(
            ctx,
            npc.x,
            npc.y,
            dir,
            npc.shirtColor,
            npc.hairColor,
            npc.skinColor,
            false,
            0,
            1,
            npc.name,
            npc.hasQuest,
            npc.seated
          ),
      });
    }

    drawList.push({
      ySort: this.playerY + 10,
      draw: () =>
        this.drawCharacter(
          ctx,
          this.playerX,
          this.playerY,
          this.playerDir,
          '#E60067',
          '#18161E',
          '#D7A885',
          this.isMoving,
          this.walkPhase,
          this.squashY,
          undefined,
          false,
          false,
          true
        ),
    });

    drawList.sort((a, b) => a.ySort - b.ySort);
    for (const item of drawList) item.draw();

    // Floating objective diamonds & animated downward arrows
    for (const z of this.world.interactables) {
      if (z.highlight) {
        const bob = Math.sin(this.elapsed * 4.5 + z.x * 0.02) * 5;
        const isNear = z.id === this.activeInteractableId;
        this.drawObjectiveArrowBeacon(ctx, z.x, z.y - 62 + bob, isNear ? '#FF2D85' : '#E60067');
      }
    }

    // Particles
    for (const p of this.particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    }
    ctx.globalAlpha = 1;

    // Floating feedback text
    ctx.font = '600 13px "IBM Plex Mono", monospace';
    ctx.textAlign = 'center';
    for (const ft of this.floatingTexts) {
      const t = ft.life / ft.maxLife;
      ctx.globalAlpha = Math.min(1, t * 1.4);
      ctx.fillStyle = '#090A0F';
      ctx.fillText(ft.text, ft.x + 1.5, ft.y + 1.5);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
    }
    ctx.globalAlpha = 1;

    ctx.restore();

    // Off-screen world-edge waypoint arrow
    if (this.showArrows && primaryObj) {
      this.drawEdgeWaypointArrow(ctx, primaryObj, cssW, cssH);
    }

    // Screen-space floating touch drag indicator
    if (this.touchDragging) {
      const rect = this.canvas.getBoundingClientRect();
      const ox = this.touchStartScreen.x - rect.left;
      const oy = this.touchStartScreen.y - rect.top;
      const maxR = 52;
      const nx = ox + this.touchStickVec.x * maxR;
      const ny = oy + this.touchStickVec.y * maxR;

      ctx.save();
      ctx.strokeStyle = 'rgba(255, 45, 133, 0.55)';
      ctx.fillStyle = 'rgba(18, 20, 28, 0.45)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(ox, oy, maxR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = 'rgba(230, 0, 103, 0.85)';
      ctx.strokeStyle = '#FF2D85';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(nx, ny, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Flat transition curtain fade
    if (this.transitionAlpha > 0) {
      ctx.fillStyle = `rgba(9, 10, 15, ${this.transitionAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, cssW, cssH);
    }
  }

  private drawGroundGuideArrows(ctx: CanvasRenderingContext2D, target: InteractableZone): void {
    const dx = target.x - this.playerX;
    const dy = target.y - this.playerY;
    const dist = Math.hypot(dx, dy);
    if (dist < 50) return;

    const angle = Math.atan2(dy, dx);
    const maxDraw = Math.min(dist - 44, 240);
    const spacing = 42;
    const scroll = (this.elapsed * 48) % spacing;

    ctx.save();
    for (let d = 48 + scroll; d < maxDraw; d += spacing) {
      const ax = this.playerX + Math.cos(angle) * d;
      const ay = this.playerY + Math.sin(angle) * d;
      const fade = Math.max(0.18, 1 - d / 260);
      ctx.save();
      ctx.translate(ax, ay);
      ctx.rotate(angle);
      ctx.globalAlpha = fade * 0.85;
      ctx.strokeStyle = '#FF2D85';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-6, -7);
      ctx.lineTo(4, 0);
      ctx.lineTo(-6, 7);
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  private drawEdgeWaypointArrow(
    ctx: CanvasRenderingContext2D,
    target: InteractableZone,
    cssW: number,
    cssH: number
  ): void {
    const screenX = target.x - this.camX;
    const screenY = target.y - this.camY;
    const pad = 54;
    if (screenX > pad && screenX < cssW - pad && screenY > pad && screenY < cssH - pad) {
      return;
    }

    const cx = cssW / 2;
    const cy = cssH / 2;
    const angle = Math.atan2(screenY - cy, screenX - cx);
    const clampedX = Math.max(pad, Math.min(cssW - pad, screenX));
    const clampedY = Math.max(pad + 36, Math.min(cssH - pad - 24, screenY));
    const distMeters = Math.max(1, Math.round(Math.hypot(target.x - this.playerX, target.y - this.playerY) / 36));

    ctx.save();
    ctx.translate(clampedX, clampedY);

    // Compact dark backing square
    ctx.fillStyle = '#12141C';
    ctx.strokeStyle = '#E60067';
    ctx.lineWidth = 1.5;
    ctx.fillRect(-20, -20, 40, 40);
    ctx.strokeRect(-20, -20, 40, 40);

    // Directional arrow
    ctx.save();
    ctx.rotate(angle);
    ctx.fillStyle = '#FF2D85';
    ctx.beginPath();
    ctx.moveTo(10, 0);
    ctx.lineTo(-6, -7);
    ctx.lineTo(-3, 0);
    ctx.lineTo(-6, 7);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Distance label
    ctx.font = '600 10px "IBM Plex Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#F5F5F7';
    ctx.fillText(`${distMeters}m`, 0, 32);
    ctx.restore();
  }

  private drawFloors(ctx: CanvasRenderingContext2D): void {
    for (const f of this.world.floors) {
      ctx.fillStyle = f.color;
      ctx.fillRect(f.x, f.y, f.w, f.h);

      if (f.tileGrid && f.kind !== 'road') {
        ctx.strokeStyle = f.kind === 'grass' ? '#161E20' : '#181B25';
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let x = f.x + f.tileGrid; x < f.x + f.w; x += f.tileGrid) {
          ctx.moveTo(x + 0.5, f.y);
          ctx.lineTo(x + 0.5, f.y + f.h);
        }
        for (let y = f.y + f.tileGrid; y < f.y + f.h; y += f.tileGrid) {
          ctx.moveTo(f.x, y + 0.5);
          ctx.lineTo(f.x + f.w, y + 0.5);
        }
        ctx.stroke();
      }

      if (f.kind === 'road') {
        ctx.fillStyle = '#262A36';
        if (f.w < f.h) {
          for (let y = f.y + 18; y < f.y + f.h - 18; y += 44) {
            ctx.fillRect(f.x + f.w / 2 - 3, y, 6, 22);
          }
        } else {
          for (let x = f.x + 18; x < f.x + f.w - 18; x += 44) {
            ctx.fillRect(x, f.y + f.h / 2 - 3, 22, 6);
          }
        }
      }

      if (f.kind === 'crosswalk') {
        ctx.fillStyle = '#2E3342';
        for (let x = f.x + 10; x < f.x + f.w - 10; x += 24) {
          ctx.fillRect(x, f.y + 3, 12, f.h - 6);
        }
      }

      if (f.borderColor) {
        ctx.strokeStyle = f.borderColor;
        ctx.lineWidth = 1.5;
        ctx.strokeRect(f.x + 0.5, f.y + 0.5, f.w - 1, f.h - 1);
      }

      if (f.label) {
        ctx.font = '500 10px "IBM Plex Mono", monospace';
        ctx.fillStyle = '#60677C';
        ctx.textAlign = 'left';
        ctx.fillText(f.label, f.x + 14, f.y + 19);
      }
    }
  }

  private drawInteractablePads(ctx: CanvasRenderingContext2D): void {
    for (const z of this.world.interactables) {
      const isNear = z.id === this.activeInteractableId;
      if (!isNear && !z.highlight) continue;

      const pulse = Math.sin(this.elapsed * 3.8 + z.x) * 4;
      const w = (isNear ? 48 : 34) + pulse;
      const h = (isNear ? 24 : 17) + pulse * 0.5;
      ctx.strokeStyle = isNear ? '#FF2D85' : '#E60067';
      ctx.lineWidth = isNear ? 2 : 1.2;
      ctx.setLineDash(isNear ? [] : [5, 5]);
      ctx.strokeRect(z.x - w / 2, z.y - h / 2, w, h);
      ctx.setLineDash([]);

      // Directional doorway chevron for exit pads
      if (z.action === 'go_hq' || z.action === 'hq_south_exit') {
        const cb = Math.sin(this.elapsed * 5) * 3;
        ctx.strokeStyle = '#FF2D85';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(z.x - 8, z.y - 3 + cb);
        ctx.lineTo(z.x, z.y + 5 + cb);
        ctx.lineTo(z.x + 8, z.y - 3 + cb);
        ctx.stroke();
      }
    }
  }

  private drawWalls(ctx: CanvasRenderingContext2D): void {
    for (const w of this.world.walls) {
      ctx.fillStyle = '#0D0F16';
      ctx.fillRect(w.x, w.y, w.w, w.h);
      ctx.fillStyle = '#292C37';
      ctx.fillRect(w.x, w.y + w.h - 4, w.w, 4);
      ctx.fillStyle = '#1E2230';
      ctx.fillRect(w.x, w.y, w.w, 3);
    }
  }

  private drawProp(ctx: CanvasRenderingContext2D, p: WorldProp): void {
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.fillRect(p.x + 4, p.y + 6, p.w, p.h);

    if (p.kind === 'desk' || p.kind === 'reception_desk' || p.kind === 'student_desk') {
      ctx.fillStyle = p.color || '#222634';
      ctx.fillRect(p.x, p.y, p.w, p.h);
      ctx.fillStyle = '#2E3345';
      ctx.fillRect(p.x + 2, p.y + 2, p.w - 4, p.h * 0.45);
      ctx.fillStyle = p.accentColor || '#292C37';
      ctx.fillRect(p.x, p.y + p.h - 4, p.w, 4);
      if (p.kind === 'desk') {
        ctx.fillStyle = '#0F1118';
        ctx.fillRect(p.x + p.w * 0.25, p.y + 6, 36, 18);
        ctx.fillStyle = p.accentColor || '#E60067';
        ctx.fillRect(p.x + p.w * 0.25 + 4, p.y + 10, 14, 2);
      }
      if (p.kind === 'student_desk') {
        ctx.fillStyle = '#F5F5F7';
        ctx.fillRect(p.x + 24, p.y + 8, 16, 11);
        ctx.fillRect(p.x + p.w - 40, p.y + 8, 16, 11);
      }
    } else if (p.kind === 'terminal') {
      ctx.fillStyle = p.color || '#191C26';
      ctx.fillRect(p.x, p.y, p.w, p.h);
      ctx.strokeStyle = p.accentColor || '#E60067';
      ctx.lineWidth = 2;
      ctx.strokeRect(p.x + 2, p.y + 2, p.w - 4, p.h - 4);
      const blink = Math.floor(this.elapsed * 2.8 + p.x) % 2 === 0;
      const barW = 10 + Math.abs(Math.sin(this.elapsed * 2.2 + p.y)) * Math.max(8, p.w - 40);
      ctx.fillStyle = '#0D1017';
      ctx.fillRect(p.x + 8, p.y + 7, p.w - 16, p.h - 16);
      ctx.fillStyle = p.accentColor || '#E60067';
      ctx.fillRect(p.x + 12, p.y + 12, Math.min(p.w - 28, barW), 3);
      ctx.fillStyle = blink ? '#F5F5F7' : '#5E6478';
      ctx.fillRect(p.x + 12, p.y + 19, Math.max(8, p.w - 50), 2);
    } else if (p.kind === 'server') {
      ctx.fillStyle = p.color || '#181B25';
      ctx.fillRect(p.x, p.y, p.w, p.h);
      ctx.strokeStyle = '#292C37';
      ctx.lineWidth = 2;
      ctx.strokeRect(p.x, p.y, p.w, p.h);
      for (let i = 0; i < 4; i++) {
        const yOff = p.y + 12 + i * 16;
        ctx.fillStyle = '#0B0D13';
        ctx.fillRect(p.x + 6, yOff, p.w - 12, 9);
        const lit = (Math.floor(this.elapsed * 4) + i + Math.floor(p.x)) % 3 !== 0;
        ctx.fillStyle = lit ? p.accentColor || '#E60067' : '#292C37';
        ctx.fillRect(p.x + 9, yOff + 3, 6, 3);
        ctx.fillStyle = (Math.floor(this.elapsed * 2.5) + i) % 2 === 0 ? '#35B982' : '#E7AD55';
        ctx.fillRect(p.x + p.w - 14, yOff + 3, 4, 3);
      }
    } else if (p.kind === 'table_map') {
      ctx.fillStyle = p.color || '#191C26';
      ctx.fillRect(p.x, p.y, p.w, p.h);
      ctx.strokeStyle = '#E60067';
      ctx.lineWidth = 2;
      ctx.strokeRect(p.x, p.y, p.w, p.h);
      const cx = p.x + p.w / 2;
      const cy = p.y + p.h / 2;
      ctx.fillStyle = '#281C28';
      ctx.beginPath();
      ctx.moveTo(cx - 10, cy - 22);
      ctx.lineTo(cx + 12, cy - 16);
      ctx.lineTo(cx + 26, cy - 6);
      ctx.lineTo(cx + 8, cy + 12);
      ctx.lineTo(cx, cy + 24);
      ctx.lineTo(cx - 14, cy + 6);
      ctx.lineTo(cx - 22, cy - 8);
      ctx.closePath();
      ctx.fill();
      // Animated city beacon wave across table dots
      const dots = [
        [-8, 6], [-2, 14], [-10, -2], [4, 4], [8, 6], [0, -10], [6, -9],
      ];
      const activeIdx = Math.floor(this.elapsed * 2.5) % dots.length;
      dots.forEach(([dx, dy], idx) => {
        ctx.fillStyle = idx === activeIdx ? '#F5F5F7' : '#FF2D85';
        const s = idx === activeIdx ? 6 : 4;
        ctx.fillRect(cx + dx - s / 2, cy + dy - s / 2, s, s);
      });
    } else if (p.kind === 'board' || p.kind === 'screen') {
      ctx.fillStyle = '#0D1017';
      ctx.fillRect(p.x, p.y, p.w, p.h);
      ctx.strokeStyle = p.accentColor || '#E60067';
      ctx.lineWidth = 2;
      ctx.strokeRect(p.x, p.y, p.w, p.h);
      ctx.fillStyle = p.accentColor || '#E60067';
      ctx.fillRect(p.x + 12, p.y + 10, p.w * 0.38, 4);
      const scanX = ((this.elapsed * 60) % Math.max(20, p.w - 30)) + p.x + 12;
      ctx.fillStyle = '#4B5164';
      ctx.fillRect(p.x + 12, p.y + 20, p.w * 0.65, 3);
      ctx.fillRect(p.x + 12, p.y + 27, p.w * 0.45, 3);
      ctx.fillStyle = '#FF2D85';
      ctx.fillRect(scanX, p.y + 20, 12, 3);
    } else if (p.kind === 'bookshelf') {
      ctx.fillStyle = '#202432';
      ctx.fillRect(p.x, p.y, p.w, p.h);
      ctx.strokeStyle = '#2F3446';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(p.x, p.y, p.w, p.h);
      const cols = ['#E60067', '#35B982', '#E7AD55', '#5C6D8A'];
      for (let i = 0; i < 4; i++) {
        ctx.fillStyle = cols[i % cols.length];
        if (p.w > p.h) {
          ctx.fillRect(p.x + 10 + i * 26, p.y + 8, 16, p.h - 16);
        } else {
          ctx.fillRect(p.x + 7, p.y + 10 + i * 24, p.w - 14, 14);
        }
      }
    } else if (p.kind === 'couch') {
      ctx.fillStyle = '#272B3B';
      ctx.fillRect(p.x, p.y, p.w, p.h);
      ctx.fillStyle = '#33384C';
      ctx.fillRect(p.x + 6, p.y + 4, p.w - 12, 14);
      ctx.fillRect(p.x + 6, p.y + 20, p.w / 2 - 8, 12);
      ctx.fillRect(p.x + p.w / 2 + 2, p.y + 20, p.w / 2 - 8, 12);
    } else if (p.kind === 'plant') {
      const sway = Math.sin(this.elapsed * 2 + p.x) * 1.6;
      ctx.fillStyle = '#3B2C28';
      ctx.fillRect(p.x + 7, p.y + 14, p.w - 14, p.h - 14);
      ctx.fillStyle = '#277C5B';
      ctx.fillRect(p.x + 3 + sway * 0.5, p.y + 2, p.w - 6, 18);
      ctx.fillStyle = '#35B982';
      ctx.fillRect(p.x + 8 + sway, p.y - 3, p.w - 16, 13);
    } else if (p.kind === 'tree') {
      const sway = Math.sin(this.elapsed * 1.7 + p.x * 0.05) * 2.4;
      ctx.fillStyle = '#40302A';
      ctx.fillRect(p.x + p.w / 2 - 6, p.y + p.h - 14, 12, 14);
      ctx.fillStyle = '#1D5642';
      ctx.fillRect(p.x + 2 + sway * 0.5, p.y + 4, p.w - 4, p.h - 16);
      ctx.fillStyle = '#29795B';
      ctx.fillRect(p.x + 8 + sway, p.y - 6, p.w - 16, p.h - 18);
    } else if (p.kind === 'lamp') {
      ctx.fillStyle = '#2E3345';
      ctx.fillRect(p.x + 6, p.y - 26, 4, 42);
      ctx.fillStyle = Math.floor(this.elapsed * 0.8 + p.x) % 5 === 0 ? '#F0C476' : '#E7AD55';
      ctx.fillRect(p.x + 2, p.y - 30, 12, 6);
    } else if (p.kind === 'bench') {
      ctx.fillStyle = '#383032';
      ctx.fillRect(p.x, p.y, p.w, p.h);
      ctx.fillStyle = '#4A3E40';
      ctx.fillRect(p.x + 2, p.y + 2, p.w - 4, 8);
    } else if (p.kind === 'lectern') {
      ctx.fillStyle = '#282D3E';
      ctx.fillRect(p.x, p.y, p.w, p.h);
      ctx.fillStyle = p.accentColor || '#E7AD55';
      ctx.fillRect(p.x + 4, p.y + 4, p.w - 8, 6);
    } else if (p.kind === 'projector') {
      ctx.fillStyle = '#222636';
      ctx.fillRect(p.x, p.y, p.w, p.h);
      ctx.fillStyle = p.accentColor || '#E7AD55';
      ctx.fillRect(p.x + p.w / 2 - 8, p.y - 4, 16, 10);
      const beamAlpha = 0.06 + Math.abs(Math.sin(this.elapsed * 3.5)) * 0.04;
      ctx.fillStyle = `rgba(230, 0, 103, ${beamAlpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(p.x + p.w / 2 - 6, p.y);
      ctx.lineTo(p.x + p.w / 2 + 6, p.y);
      ctx.lineTo(p.x + p.w / 2 + 170, p.y - 165);
      ctx.lineTo(p.x + p.w / 2 - 170, p.y - 165);
      ctx.closePath();
      ctx.fill();
    } else if (p.kind === 'door') {
      ctx.fillStyle = p.color || '#E60067';
      ctx.fillRect(p.x, p.y, p.w, p.h);
      ctx.fillStyle = '#090A0F';
      ctx.fillRect(p.x + 6, p.y + 5, p.w - 12, p.h - 10);
    } else if (p.kind === 'school_bldg') {
      ctx.fillStyle = '#191C26';
      ctx.fillRect(p.x, p.y + 24, p.w, p.h - 24);
      ctx.fillStyle = p.accentColor || '#E60067';
      ctx.fillRect(p.x - 6, p.y, p.w + 12, 26);
      ctx.fillStyle = '#0E1017';
      ctx.fillRect(p.x, p.y + 4, p.w, 16);
      ctx.fillStyle = p.accentColor || '#E60067';
      ctx.fillRect(p.x + 12, p.y + 10, 42, 4);
      for (let row = 0; row < 2; row++) {
        for (let col = 0; col < 5; col++) {
          const wx = p.x + 22 + col * 46;
          const wy = p.y + 42 + row * 34;
          if (row === 1 && col === 2) continue;
          ctx.fillStyle = col % 2 === 0 ? '#273142' : '#1F2633';
          ctx.fillRect(wx, wy, 30, 20);
          ctx.fillStyle = p.accentColor === '#E60067' && col === 1 ? '#E7AD55' : '#354054';
          ctx.fillRect(wx + 4, wy + 4, 22, 4);
        }
      }
      ctx.fillStyle = '#0A0B10';
      ctx.fillRect(p.x + p.w / 2 - 22, p.y + p.h - 52, 44, 52);
      ctx.strokeStyle = p.accentColor || '#292C37';
      ctx.lineWidth = 2;
      ctx.strokeRect(p.x + p.w / 2 - 22, p.y + p.h - 52, 44, 52);
    }

    if (p.label) {
      ctx.font = '500 10px "IBM Plex Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#A1A1AA';
      ctx.fillText(p.label, p.x + p.w / 2, p.y - 7);
    }
  }

  private drawCharacter(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    dir: Direction,
    shirtColor: string,
    hairColor: string,
    skinColor: string,
    moving: boolean,
    phase: number,
    squashY = 1,
    label?: string,
    hasQuest?: boolean,
    seated?: boolean,
    isPlayer?: boolean
  ): void {
    const bob = moving ? Math.abs(Math.sin(phase)) * 3.5 : Math.sin(this.elapsed * 2.5 + x) * 1.1;
    const legSwing = moving ? Math.sin(phase) * 4.5 : 0;
    const armSwing = moving ? -Math.sin(phase) * 3.5 : 0;
    const blinking = Math.sin(this.elapsed * 1.3 + x * 0.1) > 0.985;

    ctx.fillStyle = 'rgba(0,0,0,0.44)';
    ctx.fillRect(x - 13, y + 6, 26, 9);

    ctx.save();
    ctx.translate(x, y + 6);
    ctx.scale(2 - squashY, squashY);
    ctx.translate(-x, -(y + 6));

    if (!seated) {
      ctx.fillStyle = '#1D2230';
      ctx.fillRect(x - 8, y - 4 + legSwing * 0.55, 6, 12);
      ctx.fillRect(x + 2, y - 4 - legSwing * 0.55, 6, 12);
    }

    const bodyY = y - 22 - bob;
    // Arms swinging subtly
    ctx.fillStyle = shirtColor;
    ctx.fillRect(x - 14, bodyY + 2 + armSwing * 0.6, 3, 14);
    ctx.fillRect(x + 11, bodyY + 2 - armSwing * 0.6, 3, 14);

    // Torso
    ctx.fillRect(x - 11, bodyY, 22, 20);
    if (isPlayer) {
      ctx.fillStyle = '#F5F5F7';
      ctx.fillRect(x - 2, bodyY + 2, 4, 16);
      ctx.fillStyle = '#090A0F';
      ctx.fillRect(x - 9, bodyY + 4, 4, 4);
    }

    const headY = bodyY - 19;
    ctx.fillStyle = skinColor;
    ctx.fillRect(x - 10, headY, 20, 18);

    ctx.fillStyle = hairColor;
    ctx.fillRect(x - 11, headY - 4, 22, 8);
    if (dir !== 'up') {
      ctx.fillRect(x - 11, headY, 3, 6);
      ctx.fillRect(x + 8, headY, 3, 6);
    }

    if (!blinking) {
      ctx.fillStyle = '#090A0F';
      if (dir === 'down') {
        ctx.fillRect(x - 6, headY + 9, 3, 3);
        ctx.fillRect(x + 3, headY + 9, 3, 3);
      } else if (dir === 'left') {
        ctx.fillRect(x - 8, headY + 9, 3, 3);
      } else if (dir === 'right') {
        ctx.fillRect(x + 5, headY + 9, 3, 3);
      }
    } else if (dir === 'down') {
      ctx.fillStyle = '#090A0F';
      ctx.fillRect(x - 6, headY + 10, 3, 1);
      ctx.fillRect(x + 3, headY + 10, 3, 1);
    }

    ctx.restore();

    if (isPlayer) {
      ctx.strokeStyle = this.isSprinting ? '#F5F5F7' : '#FF2D85';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x - 14, y + 4, 28, 11);
    }

    if (hasQuest) {
      const qBob = Math.sin(this.elapsed * 5) * 4;
      this.drawObjectiveArrowBeacon(ctx, x, headY - 22 + qBob, '#FF2D85');
    }

    if (label) {
      ctx.font = '500 10px "IBM Plex Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#090A0F';
      ctx.fillText(label, x + 1, headY - 7);
      ctx.fillStyle = '#D4D4D8';
      ctx.fillText(label, x, headY - 8);
    }
  }

  private drawObjectiveArrowBeacon(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    color: string
  ): void {
    // Crisp flat downward arrow + diamond cap
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, 12);
    ctx.lineTo(-9, 1);
    ctx.lineTo(-3, 1);
    ctx.lineTo(-3, -8);
    ctx.lineTo(3, -8);
    ctx.lineTo(3, 1);
    ctx.lineTo(9, 1);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#F5F5F7';
    ctx.fillRect(-1.5, -5, 3, 3);
    ctx.restore();
  }

  private loop(now: number): void {
    const dt = Math.min(0.05, (now - this.lastTime) / 1000);
    this.lastTime = now;
    this.update(dt);
    this.render();
    this.rafId = requestAnimationFrame(this.loop);
  }
}
