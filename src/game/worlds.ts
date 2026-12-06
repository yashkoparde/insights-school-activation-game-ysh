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
