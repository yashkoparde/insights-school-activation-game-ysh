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
