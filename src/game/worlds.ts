import { CURRICULUM_MODULES } from './data';
import { GameProgress, WorldDefinition, WorldId } from './types';

function makeBorderWalls(w: number, h: number, t = 28) {
  return [
    { x: 0, y: 0, w, h: t },
    { x: 0, y: h - t, w, h: t },
    { x: 0, y: 0, w: t, h },
    { x: w - t, y: 0, w: t, h },
  ];
}

export function buildWorld(worldId: WorldId, progress: GameProgress): WorldDefinition {
  if (worldId === 'hq') return buildHqWorld(progress);
  if (worldId === 'discovery') return buildDiscoveryWorld(progress);
  if (worldId === 'outreach') return buildOutreachWorld(progress);
  if (worldId === 'curriculum') return buildCurriculumWorld(progress);
  if (worldId === 'training') return buildTrainingWorld(progress);
  return buildActivationWorld(progress);
}

function buildHqWorld(progress: GameProgress): WorldDefinition {
  const w = 1160;
  const h = 720;

  const nextActionHighlight = !progress.introAccepted
    ? 'npc_director'
    : !progress.discoveryCompleted
      ? 'hq_research'
      : !progress.outreachCompleted
        ? 'hq_exit'
        : !progress.curriculumCompleted
          ? 'hq_curriculum'
          : !progress.trainingCompleted
            ? 'hq_training'
            : !progress.activationCompleted
              ? 'hq_ops'
              : 'hq_map';

  return {
    id: 'hq',
    name: 'iNSIGHTS Headquarters',
    subtitle: 'Operations Hub · Belagavi',
    width: w,
    height: h,
    bgColor: '#090A0F',
    spawnX: 580,
    spawnY: 455,
    floors: [
      { x: 28, y: 28, w: w - 56, h: h - 56, color: '#12141C', tileGrid: 48, kind: 'floor' },
      // Central walkway carpet
      { x: 500, y: 280, w: 160, h: 410, color: '#191C26', borderColor: '#292C37', kind: 'carpet' },
      { x: 200, y: 310, w: 760, h: 120, color: '#191C26', borderColor: '#292C37', kind: 'carpet' },
      // Room floor pads
      { x: 56, y: 56, w: 320, h: 210, color: '#161922', borderColor: '#292C37', label: 'RESEARCH DESK', kind: 'floor' },
      { x: 420, y: 56, w: 320, h: 200, color: '#161922', borderColor: '#292C37', label: 'MISSION CONTROL', kind: 'floor' },
      { x: 784, y: 56, w: 320, h: 210, color: '#161922', borderColor: '#292C37', label: 'CURRICULUM LAB', kind: 'floor' },
      { x: 56, y: 450, w: 320, h: 214, color: '#161922', borderColor: '#292C37', label: 'TRAINING ROOM', kind: 'floor' },
      { x: 784, y: 450, w: 320, h: 214, color: '#161922', borderColor: '#292C37', label: 'OPERATIONS BOARD', kind: 'floor' },
      // Map table rug
      { x: 448, y: 322, w: 264, h: 112, color: '#1F141D', borderColor: '#E60067', kind: 'carpet' },
    ],
    walls: [
      ...makeBorderWalls(w, h, 28),
      // Interior subtle dividers leaving wide doorways
      { x: 376, y: 28, w: 14, h: 160 },
      { x: 770, y: 28, w: 14, h: 160 },
    ],
    props: [
      // Research desk (top left)
      { id: 'res_desk', kind: 'desk', x: 110, y: 120, w: 140, h: 52, color: '#242938', accentColor: '#E60067', solid: true, label: 'School Records' },
      { id: 'res_term', kind: 'terminal', x: 150, y: 102, w: 56, h: 24, color: '#0E1118', accentColor: '#35B982', solid: false },
      { id: 'hq_shelf1', kind: 'bookshelf', x: 58, y: 66, w: 36, h: 110, color: '#1E2230', solid: true },
      // Mission Control (top center)
      { id: 'mc_term', kind: 'terminal', x: 500, y: 92, w: 160, h: 42, color: '#1E2230', accentColor: '#E60067', solid: true, label: 'Mission Board' },
      { id: 'mc_srv1', kind: 'server', x: 438, y: 74, w: 38, h: 78, color: '#181B25', accentColor: '#E60067', solid: true },
      { id: 'mc_srv2', kind: 'server', x: 684, y: 74, w: 38, h: 78, color: '#181B25', accentColor: '#35B982', solid: true },
      // Curriculum Lab access (top right)
      { id: 'cur_desk', kind: 'desk', x: 868, y: 118, w: 150, h: 54, color: '#242938', accentColor: '#35B982', solid: true, label: 'Lab Access' },
      { id: 'cur_srv', kind: 'server', x: 1044, y: 80, w: 38, h: 86, color: '#181B25', accentColor: '#FF2D85', solid: true },
      // Central India Expansion Map Table
      { id: 'map_tbl', kind: 'table_map', x: 486, y: 344, w: 188, h: 68, color: '#191C26', accentColor: '#E60067', solid: true, label: 'India Map' },
      // Presenter Training access (bottom left)
