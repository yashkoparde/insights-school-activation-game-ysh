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
      { id: 'trn_board', kind: 'screen', x: 106, y: 492, w: 150, h: 36, color: '#181B25', accentColor: '#E7AD55', solid: true, label: 'Training Wing' },
      { id: 'trn_lect', kind: 'lectern', x: 256, y: 550, w: 40, h: 32, color: '#282D3D', solid: true },
      // Operations Board (bottom right)
      { id: 'ops_brd', kind: 'board', x: 866, y: 494, w: 164, h: 36, color: '#1E2230', accentColor: '#E60067', solid: true, label: 'Field Ops' },
      { id: 'ops_desk', kind: 'desk', x: 888, y: 560, w: 120, h: 42, color: '#242938', solid: true },
      // Plants for warmth & Stardew grounding
      { id: 'p1', kind: 'plant', x: 326, y: 76, w: 34, h: 34, solid: true },
      { id: 'p2', kind: 'plant', x: 802, y: 76, w: 34, h: 34, solid: true },
      { id: 'p3', kind: 'plant', x: 66, y: 604, w: 34, h: 34, solid: true },
      { id: 'p4', kind: 'plant', x: 1054, y: 604, w: 34, h: 34, solid: true },
      // Couches
      { id: 'c1', kind: 'couch', x: 68, y: 314, w: 72, h: 36, color: '#252938', solid: true },
      { id: 'c2', kind: 'couch', x: 1018, y: 314, w: 72, h: 36, color: '#252938', solid: true },
      // South door
      { id: 'hq_door', kind: 'door', x: 520, y: 676, w: 120, h: 24, color: '#E60067', label: 'EXIT TO CITY', solid: false },
    ],
    npcs: [
      {
        id: 'director',
        name: 'Mission Director',
        role: 'iNSIGHTS AI Program Lead',
        x: 580,
        y: 230,
        dir: 'down',
        shirtColor: '#E60067',
        hairColor: '#1E1B24',
        skinColor: '#D6A584',
        hasQuest: !progress.introAccepted,
        interactLabel: 'Talk to Mission Director',
        interactAction: 'npc_director',
      },
      {
        id: 'analyst',
        name: 'Rohan',
        role: 'Curriculum Fellow',
        x: 938,
        y: 215,
        dir: 'left',
        shirtColor: '#35B982',
        hairColor: '#1A1E28',
        skinColor: '#C99776',
        interactLabel: 'Enter Curriculum Lab',
        interactAction: 'hq_curriculum',
      },
    ],
    interactables: [
      {
        id: 'hq_director',
        label: 'Mission Director',
        sublabel: progress.introAccepted ? 'Get Next Briefing' : 'Accept First Mission',
        x: 580,
        y: 238,
        radius: 78,
        action: 'npc_director',
        highlight: !progress.introAccepted,
      },
      {
        id: 'hq_mc',
        label: 'Mission Control',
        sublabel: 'Open Mission Board',
        x: 580,
        y: 146,
        radius: 68,
        action: 'open_mission_board',
      },
      {
        id: 'hq_research',
        label: 'Research Desk',
        sublabel: 'Go to School Discovery',
        x: 180,
        y: 196,
        radius: 74,
        action: 'go_discovery',
        highlight: nextActionHighlight === 'hq_research',
      },
      {
        id: 'hq_curriculum',
        label: 'Curriculum Lab',
        sublabel: progress.unlockedWorlds.includes('curriculum') ? 'Enter Curriculum Lab' : 'Locked · Complete Outreach',
        x: 942,
        y: 198,
        radius: 74,
        action: 'go_curriculum',
        highlight: nextActionHighlight === 'hq_curriculum',
      },
      {
        id: 'hq_map',
        label: progress.activationCompleted ? 'Submit Presentation & Certificate' : 'Belagavi City Map',
        sublabel: progress.activationCompleted
          ? 'Belagavi Done · Submit & Generate Certificate'
          : 'View Belagavi Launch Hub',
        x: 580,
        y: 382,
        radius: 92,
        action: 'open_india_map',
        highlight: nextActionHighlight === 'hq_map',
      },
      {
        id: 'hq_training',
        label: 'Presenter Training Room',
        sublabel: progress.unlockedWorlds.includes('training') ? 'Enter Training Room' : 'Locked · Complete Curriculum',
        x: 182,
        y: 556,
        radius: 80,
        action: 'go_training',
        highlight: nextActionHighlight === 'hq_training',
      },
      {
        id: 'hq_ops',
        label: 'Operations Board',
        sublabel: progress.unlockedWorlds.includes('activation') ? 'Deploy to School Activation' : 'Locked · Complete Training',
        x: 948,
        y: 556,
        radius: 80,
        action: 'go_activation',
        highlight: nextActionHighlight === 'hq_ops',
      },
      {
        id: 'hq_exit',
        label: 'Belagavi City Access',
        sublabel: progress.outreachCompleted
          ? 'Travel to Active Mission'
          : progress.discoveryCompleted
            ? 'Enter School Outreach'
            : 'Travel to School Discovery',
        x: 580,
        y: 660,
        radius: 68,
        action: 'hq_south_exit',
        highlight: nextActionHighlight === 'hq_exit',
      },
    ],
  };
}

function buildDiscoveryWorld(progress: GameProgress): WorldDefinition {
  const w = 1320;
  const h = 820;

  return {
    id: 'discovery',
    name: 'Belagavi District',
    subtitle: 'School Discovery · Fictional Gameplay Map',
    width: w,
    height: h,
    bgColor: '#090A0F',
    spawnX: 660,
    spawnY: 720,
    floors: [
      // City grounds
      { x: 28, y: 28, w: w - 56, h: h - 56, color: '#111618', tileGrid: 64, kind: 'grass' },
      // Roads
      { x: 590, y: 28, w: 140, h: h - 56, color: '#191C26', kind: 'road' },
      { x: 28, y: 400, w: w - 56, h: 120, color: '#191C26', kind: 'road' },
      // Sidewalks
      { x: 70, y: 120, w: 460, h: 250, color: '#151821', borderColor: '#292C37', kind: 'sidewalk', label: 'NORTH-WEST BLOCK' },
      { x: 790, y: 120, w: 460, h: 250, color: '#151821', borderColor: '#292C37', kind: 'sidewalk', label: 'NORTH-EAST BLOCK' },
      { x: 790, y: 545, w: 460, h: 215, color: '#151821', borderColor: '#292C37', kind: 'sidewalk', label: 'SOUTH-EAST BLOCK' },
      { x: 70, y: 545, w: 460, h: 215, color: '#151821', borderColor: '#292C37', kind: 'sidewalk', label: 'CIVIC PLAZA' },
      // Crosswalk lines
      { x: 590, y: 382, w: 140, h: 18, color: '#292C37', kind: 'crosswalk' },
      { x: 590, y: 520, w: 140, h: 18, color: '#292C37', kind: 'crosswalk' },
      // HQ Return Pad
      { x: 600, y: 742, w: 120, h: 48, color: '#1F141D', borderColor: '#E60067', kind: 'carpet', label: 'TO HQ' },
    ],
    walls: makeBorderWalls(w, h, 28),
    props: [
      // Demo School 01 (best fit!)
      { id: 'sch_01', kind: 'school_bldg', x: 170, y: 140, w: 260, h: 150, color: '#1E2230', accentColor: '#E60067', solid: true, label: 'Demo School 01', variant: 1 },
      // Demo School 02
      { id: 'sch_02', kind: 'school_bldg', x: 890, y: 140, w: 260, h: 150, color: '#1B1E28', accentColor: '#64748B', solid: true, label: 'Demo School 02', variant: 2 },
      // Demo School 03
      { id: 'sch_03', kind: 'school_bldg', x: 890, y: 565, w: 260, h: 140, color: '#1B1E28', accentColor: '#64748B', solid: true, label: 'Demo School 03', variant: 3 },
      // Civic plaza benches & research kiosk
      { id: 'plaza_term', kind: 'terminal', x: 240, y: 605, w: 120, h: 42, color: '#191C26', accentColor: '#E60067', solid: true, label: 'Evaluation Desk' },
      { id: 'b1', kind: 'bench', x: 140, y: 675, w: 80, h: 24, solid: true },
      { id: 'b2', kind: 'bench', x: 380, y: 675, w: 80, h: 24, solid: true },
      // Trees & lamps
      { id: 't1', kind: 'tree', x: 90, y: 150, w: 46, h: 46, solid: true },
      { id: 't2', kind: 'tree', x: 470, y: 150, w: 46, h: 46, solid: true },
      { id: 't3', kind: 'tree', x: 810, y: 150, w: 46, h: 46, solid: true },
      { id: 't4', kind: 'tree', x: 1185, y: 150, w: 46, h: 46, solid: true },
      { id: 't5', kind: 'tree', x: 90, y: 565, w: 46, h: 46, solid: true },
      { id: 't6', kind: 'tree', x: 468, y: 565, w: 46, h: 46, solid: true },
      { id: 't7', kind: 'tree', x: 1185, y: 585, w: 46, h: 46, solid: true },
      { id: 'l1', kind: 'lamp', x: 560, y: 290, w: 16, h: 16, solid: false },
      { id: 'l2', kind: 'lamp', x: 744, y: 290, w: 16, h: 16, solid: false },
      { id: 'l3', kind: 'lamp', x: 560, y: 590, w: 16, h: 16, solid: false },
      { id: 'l4', kind: 'lamp', x: 744, y: 590, w: 16, h: 16, solid: false },
    ],
    npcs: [
      {
        id: 'scout',
        name: 'Vikram',
        role: 'District Guide (Fictional)',
        x: 540,
        y: 660,
        dir: 'right',
        shirtColor: '#E7AD55',
        hairColor: '#1F1B1D',
        skinColor: '#CC9A79',
        interactLabel: 'Ask District Guide',
        interactAction: 'npc_guide',
      },
    ],
    interactables: [
      {
        id: 'int_school_01',
        label: 'Demo School 01',
        sublabel: progress.inspectedSchools.includes('school_01') ? 'Inspected · View Profile' : 'Investigate School',
        x: 300,
        y: 315,
        radius: 78,
        action: 'inspect_school_01',
        highlight: !progress.inspectedSchools.includes('school_01'),
      },
      {
        id: 'int_school_02',
        label: 'Demo School 02',
        sublabel: progress.inspectedSchools.includes('school_02') ? 'Inspected · View Profile' : 'Investigate School',
        x: 1020,
        y: 315,
        radius: 78,
        action: 'inspect_school_02',
        highlight: !progress.inspectedSchools.includes('school_02'),
      },
      {
        id: 'int_school_03',
        label: 'Demo School 03',
        sublabel: progress.inspectedSchools.includes('school_03') ? 'Inspected · View Profile' : 'Investigate School',
        x: 1020,
        y: 725,
        radius: 78,
        action: 'inspect_school_03',
        highlight: !progress.inspectedSchools.includes('school_03'),
      },
      {
        id: 'int_eval_desk',
        label: 'School Selection Desk',
        sublabel: progress.discoveryCompleted ? 'Selection Complete' : 'Compare & Select Best School',
        x: 300,
        y: 654,
        radius: 78,
        action: 'open_school_eval',
        highlight: progress.inspectedSchools.length >= 3 && !progress.discoveryCompleted,
      },
      {
        id: 'int_guide',
        label: 'Vikram (District Guide)',
        sublabel: 'Ask for tips',
        x: 540,
        y: 668,
        radius: 66,
        action: 'npc_guide',
      },
      {
        id: 'int_return_hq',
        label: 'Return to HQ',
        sublabel: 'Go back to Headquarters',
        x: 660,
        y: 760,
        radius: 64,
        action: 'go_hq',
        highlight: progress.discoveryCompleted,
      },
    ],
  };
}

function buildOutreachWorld(progress: GameProgress): WorldDefinition {
  const w = 1040;
  const h = 680;
  return {
    id: 'outreach',
    name: 'Coordinator Office',
    subtitle: 'School Outreach & Approval · Demo School 01',
    width: w,
    height: h,
    bgColor: '#090A0F',
    spawnX: 520,
    spawnY: 560,
    floors: [
      { x: 28, y: 28, w: w - 56, h: h - 56, color: '#12141C', tileGrid: 48, kind: 'floor' },
      // Principal office rug
      { x: 280, y: 120, w: 480, h: 250, color: '#1A1620', borderColor: '#292C37', kind: 'carpet', label: 'COORDINATOR SUITE' },
      // Waiting lounge
      { x: 76, y: 400, w: 280, h: 190, color: '#161922', borderColor: '#292C37', kind: 'floor', label: 'RECEPTION' },
      // Approval station
      { x: 684, y: 400, w: 280, h: 190, color: '#161922', borderColor: progress.outreachDialogueComplete ? '#E60067' : '#292C37', kind: 'floor', label: 'APPROVAL DESK' },
      // Return mat
      { x: 460, y: 604, w: 120, h: 48, color: '#1F141D', borderColor: '#E60067', kind: 'carpet', label: 'TO HQ' },
    ],
    walls: makeBorderWalls(w, h, 28),
    props: [
      { id: 'coord_desk', kind: 'desk', x: 410, y: 190, w: 220, h: 64, color: '#27212C', accentColor: '#E60067', solid: true, label: 'Coordinator Desk' },
      { id: 'shelf_a', kind: 'bookshelf', x: 300, y: 54, w: 130, h: 36, color: '#1D202C', solid: true },
      { id: 'shelf_b', kind: 'bookshelf', x: 610, y: 54, w: 130, h: 36, color: '#1D202C', solid: true },
      { id: 'app_desk', kind: 'terminal', x: 754, y: 468, w: 140, h: 50, color: '#1E2230', accentColor: '#35B982', solid: true, label: 'Approval Clipboard' },
      { id: 'rec_sofa', kind: 'couch', x: 112, y: 472, w: 100, h: 38, color: '#252938', solid: true },
      { id: 'rec_desk', kind: 'reception_desk', x: 244, y: 472, w: 80, h: 42, color: '#1F2330', solid: true },
      { id: 'p_o1', kind: 'plant', x: 70, y: 74, w: 36, h: 36, solid: true },
      { id: 'p_o2', kind: 'plant', x: 930, y: 74, w: 36, h: 36, solid: true },
    ],
    npcs: [
      {
        id: 'coordinator',
        name: 'Mrs. Anita Kulkarni',
        role: 'School Coordinator (Fictional)',
        x: 520,
        y: 162,
        dir: 'down',
        shirtColor: '#E60067',
        hairColor: '#1E1B24',
        skinColor: '#D1A080',
        hasQuest: !progress.outreachDialogueComplete,
        interactLabel: 'Speak with Coordinator',
        interactAction: 'open_outreach_dialogue',
      },
    ],
    interactables: [
      {
        id: 'int_coordinator',
        label: 'Mrs. Anita Kulkarni',
        sublabel: progress.outreachDialogueComplete ? 'Briefing Complete' : 'Present Program & Answer Questions',
        x: 520,
        y: 268,
        radius: 88,
        action: 'open_outreach_dialogue',
        highlight: !progress.outreachDialogueComplete,
      },
      {
        id: 'int_approval',
        label: 'Approval Clipboard',
        sublabel: progress.outreachDialogueComplete
          ? `${progress.approvalChecklist.length}/7 Objectives Complete`
          : 'Speak to Coordinator First',
        x: 824,
        y: 526,
        radius: 84,
        action: 'open_approval_checklist',
        highlight: progress.outreachDialogueComplete && !progress.outreachCompleted,
      },
      {
        id: 'int_outreach_exit',
        label: 'Return to HQ',
        sublabel: 'Go back to Headquarters',
        x: 520,
        y: 620,
        radius: 62,
        action: 'go_hq',
        highlight: progress.outreachCompleted,
      },
    ],
  };
}

function buildCurriculumWorld(progress: GameProgress): WorldDefinition {
  const w = 1160;
  const h = 720;

  return {
    id: 'curriculum',
    name: 'The Curriculum Lab',
    subtitle: `${progress.completedModules.length}/7 Modules Complete`,
    width: w,
    height: h,
    bgColor: '#090A0F',
    spawnX: 580,
    spawnY: 632,
    floors: [
      { x: 28, y: 28, w: w - 56, h: h - 56, color: '#12141C', tileGrid: 48, kind: 'floor' },
      { x: 390, y: 244, w: 380, h: 196, color: '#1B141D', borderColor: '#E60067', kind: 'carpet', label: 'CENTRAL MAINFRAME' },
      { x: 520, y: 636, w: 120, h: 52, color: '#1F141D', borderColor: '#E60067', kind: 'carpet', label: 'TO HQ' },
    ],
    walls: makeBorderWalls(w, h, 28),
    props: [
      { id: 'mainframe', kind: 'server', x: 510, y: 298, w: 140, h: 86, color: '#191C26', accentColor: '#E60067', solid: true, label: 'Curriculum Core' },
      ...CURRICULUM_MODULES.map((mod) => ({
        id: `mod_prop_${mod.id}`,
        kind: 'terminal' as const,
        x: mod.consoleX - 48,
        y: mod.consoleY - 26,
        w: 96,
        h: 48,
        color: '#191C26',
        accentColor: progress.completedModules.includes(mod.id) ? '#35B982' : '#E60067',
        solid: true,
        label: `M${mod.number}`,
      })),
      { id: 'lab_p1', kind: 'plant', x: 70, y: 74, w: 34, h: 34, solid: true },
      { id: 'lab_p2', kind: 'plant', x: 1054, y: 74, w: 34, h: 34, solid: true },
      { id: 'lab_p3', kind: 'plant', x: 70, y: 616, w: 34, h: 34, solid: true },
      { id: 'lab_p4', kind: 'plant', x: 1054, y: 616, w: 34, h: 34, solid: true },
    ],
    npcs: [
      {
        id: 'lab_lead',
        name: 'Ananya',
        role: 'Curriculum Designer',
        x: 454,
        y: 340,
        dir: 'right',
        shirtColor: '#35B982',
        hairColor: '#1E1B24',
        skinColor: '#D6A584',
        interactLabel: 'Open Curriculum Overview',
        interactAction: 'open_curriculum_hub',
      },
    ],
    interactables: [
      {
        id: 'int_mainframe',
        label: 'Central Curriculum Computer',
        sublabel: `${progress.completedModules.length}/7 Modules Ready`,
        x: 580,
        y: 396,
        radius: 86,
        action: 'open_curriculum_hub',
        highlight: !progress.curriculumCompleted,
      },
      ...CURRICULUM_MODULES.map((mod) => ({
        id: `int_mod_${mod.id}`,
        label: `Module ${mod.number}: ${mod.title}`,
        sublabel: progress.completedModules.includes(mod.id) ? 'Completed · Replay' : 'Start Activity',
        x: mod.consoleX,
        y: mod.consoleY + 34,
        radius: 66,
        action: `open_module_${mod.id}`,
        highlight: !progress.completedModules.includes(mod.id),
      })),
      {
        id: 'int_cur_exit',
        label: 'Return to HQ',
        sublabel: 'Go back to Headquarters',
        x: 580,
        y: 652,
        radius: 64,
        action: 'go_hq',
        highlight: progress.curriculumCompleted,
      },
    ],
  };
}

function buildTrainingWorld(progress: GameProgress): WorldDefinition {
  const w = 1120;
  const h = 700;
  const done = (id: string) => progress.trainingSteps.includes(id);

  return {
    id: 'training',
    name: 'Presenter Training Room',
    subtitle: progress.trainingCompleted ? 'Readiness Complete' : 'Prepare & Run Mock Classroom',
    width: w,
    height: h,
    bgColor: '#090A0F',
    spawnX: 560,
    spawnY: 600,
    floors: [
      { x: 28, y: 28, w: w - 56, h: h - 56, color: '#12141C', tileGrid: 48, kind: 'floor' },
      { x: 220, y: 74, w: 680, h: 170, color: '#1A1620', borderColor: '#292C37', kind: 'carpet', label: 'STAGE & MOCK PODIUM' },
      { x: 500, y: 616, w: 120, h: 52, color: '#1F141D', borderColor: '#E60067', kind: 'carpet', label: 'TO HQ' },
    ],
    walls: makeBorderWalls(w, h, 28),
    props: [
      { id: 'trn_screen', kind: 'screen', x: 400, y: 68, w: 320, h: 40, color: '#181B25', accentColor: '#E60067', solid: true, label: 'Presentation Screen' },
      { id: 'trn_lectern', kind: 'lectern', x: 530, y: 162, w: 60, h: 42, color: '#272C3D', accentColor: '#E7AD55', solid: true, label: 'Presenter Desk' },
      { id: 'prac_term', kind: 'terminal', x: 96, y: 164, w: 110, h: 46, color: '#1E2230', accentColor: done('review') ? '#35B982' : '#E60067', solid: true, label: 'Practice Terminal' },
      { id: 'demo_rig', kind: 'terminal', x: 910, y: 164, w: 110, h: 46, color: '#1E2230', accentColor: done('demo') ? '#35B982' : '#E60067', solid: true, label: 'Demo Rig' },
      { id: 'fb_board', kind: 'board', x: 866, y: 420, w: 156, h: 38, color: '#1E2230', accentColor: done('feedback') ? '#35B982' : '#E7AD55', solid: true, label: 'Feedback Board' },
      // Mock student desks
      { id: 'sd1', kind: 'student_desk', x: 300, y: 340, w: 110, h: 44, solid: true },
      { id: 'sd2', kind: 'student_desk', x: 495, y: 340, w: 110, h: 44, solid: true },
      { id: 'sd3', kind: 'student_desk', x: 690, y: 340, w: 110, h: 44, solid: true },
      { id: 'sd4', kind: 'student_desk', x: 395, y: 445, w: 110, h: 44, solid: true },
      { id: 'sd5', kind: 'student_desk', x: 595, y: 445, w: 110, h: 44, solid: true },
    ],
    npcs: [
      { id: 'ms1', name: 'Aarav', role: 'Mock Student', x: 355, y: 398, dir: 'up', shirtColor: '#4F647A', hairColor: '#1E1B24', skinColor: '#D6A584', seated: true, interactLabel: 'Start Mock Session', interactAction: 'train_mock' },
      { id: 'ms2', name: 'Diya', role: 'Mock Student', x: 550, y: 398, dir: 'up', shirtColor: '#7A5470', hairColor: '#16141A', skinColor: '#CC9A79', seated: true, interactLabel: 'Start Mock Session', interactAction: 'train_mock' },
      { id: 'ms3', name: 'Kabir', role: 'Mock Student', x: 745, y: 398, dir: 'up', shirtColor: '#4F7A68', hairColor: '#241D1B', skinColor: '#BF8A69', seated: true, interactLabel: 'Start Mock Session', interactAction: 'train_mock' },
      { id: 'ms4', name: 'Meera', role: 'Mock Student', x: 450, y: 503, dir: 'up', shirtColor: '#E7AD55', hairColor: '#1A161E', skinColor: '#D1A080', seated: true, interactLabel: 'Start Mock Session', interactAction: 'train_mock' },
    ],
    interactables: [
      { id: 'int_t_review', label: 'Practice Terminal', sublabel: done('review') ? 'Curriculum Reviewed' : 'Review Curriculum', x: 150, y: 224, radius: 74, action: 'train_review', highlight: !done('review') },
      { id: 'int_t_slides', label: 'Presentation Screen', sublabel: done('slides') ? 'Flow Understood' : 'Understand Presentation', x: 560, y: 128, radius: 76, action: 'train_slides', highlight: done('review') && !done('slides') },
      { id: 'int_t_demo', label: 'Demo Rig', sublabel: done('demo') ? 'Demos Ready' : 'Prepare Demonstrations', x: 964, y: 224, radius: 74, action: 'train_demo', highlight: done('slides') && !done('demo') },
      { id: 'int_t_practice', label: 'Presenter Lectern', sublabel: done('practice') ? 'Pitch Practiced' : 'Practice Explaining Concepts', x: 560, y: 218, radius: 72, action: 'train_practice', highlight: done('demo') && !done('practice') },
      { id: 'int_t_mock', label: 'Mock Classroom', sublabel: done('mock') ? 'Mock Session Passed' : 'Run Student Q&A Simulation', x: 550, y: 400, radius: 98, action: 'train_mock', highlight: done('practice') && !done('mock') },
      { id: 'int_t_fb', label: 'Feedback Board', sublabel: done('feedback') ? 'Readiness Complete' : 'Review Feedback & Assess', x: 944, y: 472, radius: 80, action: 'train_feedback', highlight: done('mock') && !done('feedback') },
      { id: 'int_t_exit', label: 'Return to HQ', sublabel: 'Go back to Headquarters', x: 560, y: 632, radius: 64, action: 'go_hq', highlight: progress.trainingCompleted },
    ],
  };
}

function buildActivationWorld(progress: GameProgress): WorldDefinition {
  const w = 1280;
  const h = 800;
  const step = progress.activationStep;

  return {
    id: 'activation',
    name: 'Demo School 01: Live Activation',
    subtitle: progress.activationCompleted ? 'First Classroom Activated' : `Objective ${Math.min(step + 1, 9)} of 9`,
    width: w,
    height: h,
    bgColor: '#090A0F',
    spawnX: 200,
    spawnY: 640,
    floors: [
      // School entrance courtyard
      { x: 28, y: 28, w: 340, h: h - 56, color: '#111618', tileGrid: 64, kind: 'grass', label: 'SCHOOL ENTRANCE' },
      // Reception wing
      { x: 110, y: 310, w: 210, h: 200, color: '#161922', borderColor: '#292C37', kind: 'floor', label: 'RECEPTION' },
      // Main classroom
      { x: 396, y: 56, w: 828, h: h - 112, color: '#131620', tileGrid: 48, kind: 'floor' },
      // Front stage carpet
      { x: 460, y: 92, w: 700, h: 165, color: '#1C141E', borderColor: '#E60067', kind: 'carpet', label: 'LIVE SESSION STAGE' },
      // Walkway between reception and classroom
      { x: 310, y: 375, w: 100, h: 90, color: '#191C26', borderColor: '#292C37', kind: 'carpet' },
      // Return HQ mat
      { x: 132, y: 708, w: 130, h: 48, color: '#1F141D', borderColor: '#E60067', kind: 'carpet', label: 'TO HQ' },
    ],
    walls: [
      ...makeBorderWalls(w, h, 28),
      // Wall separating courtyard/reception and classroom with wide doorway at y 360..480
      { x: 372, y: 28, w: 20, h: 330 },
      { x: 372, y: 480, w: 20, h: 292 },
    ],
    props: [
      { id: 'rec_desk_act', kind: 'reception_desk', x: 164, y: 382, w: 106, h: 44, color: '#27212C', accentColor: '#E60067', solid: true, label: 'Reception' },
      { id: 'act_screen', kind: 'screen', x: 600, y: 78, w: 420, h: 44, color: '#141722', accentColor: '#E60067', solid: true, label: 'Interactive Screen' },
      { id: 'act_proj', kind: 'projector', x: 786, y: 274, w: 48, h: 40, color: '#232837', accentColor: step >= 1 ? '#35B982' : '#E7AD55', solid: true, label: 'Projector' },
      { id: 'act_lect', kind: 'lectern', x: 520, y: 184, w: 54, h: 38, color: '#2A2F40', accentColor: '#E60067', solid: true },
      // Classroom rows of desks
      { id: 'cd1', kind: 'student_desk', x: 470, y: 365, w: 130, h: 46, solid: true },
      { id: 'cd2', kind: 'student_desk', x: 745, y: 365, w: 130, h: 46, solid: true },
      { id: 'cd3', kind: 'student_desk', x: 1015, y: 365, w: 130, h: 46, solid: true },
      { id: 'cd4', kind: 'student_desk', x: 470, y: 500, w: 130, h: 46, solid: true },
      { id: 'cd5', kind: 'student_desk', x: 745, y: 500, w: 130, h: 46, solid: true },
      { id: 'cd6', kind: 'student_desk', x: 1015, y: 500, w: 130, h: 46, solid: true },
      // Greenery outside
      { id: 'at1', kind: 'tree', x: 64, y: 92, w: 48, h: 48, solid: true },
      { id: 'at2', kind: 'tree', x: 266, y: 92, w: 48, h: 48, solid: true },
      { id: 'at3', kind: 'tree', x: 64, y: 636, w: 48, h: 48, solid: true },
      { id: 'ap1', kind: 'plant', x: 416, y: 80, w: 34, h: 34, solid: true },
      { id: 'ap2', kind: 'plant', x: 1168, y: 80, w: 34, h: 34, solid: true },
    ],
    npcs: [
      {
        id: 'act_coord',
        name: 'Mrs. Anita Kulkarni',
        role: 'School Coordinator',
        x: 217,
        y: 356,
        dir: 'down',
        shirtColor: '#E60067',
        hairColor: '#1E1B24',
        skinColor: '#D1A080',
        hasQuest: step === 0 || step === 8,
        interactLabel: step === 8 ? 'Complete Session & Feedback' : 'Greet Coordinator',
        interactAction: step === 8 ? 'act_step_8' : 'act_step_0',
      },
      {
        id: 'act_presenter',
        name: 'Rohan (Presenter)',
        role: 'Trained Presenter',
        x: 547,
        y: 162,
        dir: 'down',
        shirtColor: '#35B982',
        hairColor: '#1A1E28',
        skinColor: '#C99776',
        hasQuest: step === 2,
        interactLabel: 'Introduce Session',
        interactAction: 'act_step_2',
      },
      {
        id: 'act_teacher',
        name: 'Mr. Joshi',
        role: 'Faculty Observer',
        x: 1106,
        y: 220,
        dir: 'left',
        shirtColor: '#E7AD55',
        hairColor: '#222126',
        skinColor: '#D1A080',
        interactLabel: 'Faculty Observer',
        interactAction: 'act_step_1',
      },
      // Students
      { id: 'st1', name: 'Neha', role: 'Student', x: 535, y: 425, dir: 'up', shirtColor: '#5B6C82', hairColor: '#16141A', skinColor: '#D6A584', seated: true, interactLabel: 'Student Q&A', interactAction: 'act_step_7' },
      { id: 'st2', name: 'Arjun', role: 'Student', x: 810, y: 425, dir: 'up', shirtColor: '#825B70', hairColor: '#1E1B24', skinColor: '#C99776', seated: true, interactLabel: 'Student Q&A', interactAction: 'act_step_7' },
      { id: 'st3', name: 'Sara', role: 'Student', x: 1080, y: 425, dir: 'up', shirtColor: '#5B8271', hairColor: '#1A161E', skinColor: '#D1A080', seated: true, interactLabel: 'Student Q&A', interactAction: 'act_step_7' },
      { id: 'st4', name: 'Dev', role: 'Student', x: 535, y: 560, dir: 'up', shirtColor: '#7A705B', hairColor: '#241D1B', skinColor: '#BF8A69', seated: true, interactLabel: 'Student Q&A', interactAction: 'act_step_7' },
      { id: 'st5', name: 'Isha', role: 'Student', x: 810, y: 560, dir: 'up', shirtColor: '#5B6C82', hairColor: '#16141A', skinColor: '#D6A584', seated: true, interactLabel: 'Student Q&A', interactAction: 'act_step_7' },
      { id: 'st6', name: 'Riya', role: 'Student', x: 1080, y: 560, dir: 'up', shirtColor: '#825B70', hairColor: '#1E1B24', skinColor: '#CC9A79', seated: true, interactLabel: 'Student Q&A', interactAction: 'act_step_7' },
    ],
    interactables: [
      { id: 'int_act_0', label: 'School Reception', sublabel: step === 0 ? 'Step 1 · Arrive & Greet' : step === 8 ? 'Step 9 · Closing Feedback' : 'Coordinator Desk', x: 217, y: 446, radius: 80, action: step === 8 ? 'act_step_8' : 'act_step_0', highlight: step === 0 || step === 8 },
      { id: 'int_act_1', label: 'Projector Cart', sublabel: step === 1 ? 'Step 2 · Prepare Classroom' : 'AV Checked', x: 810, y: 318, radius: 74, action: 'act_step_1', highlight: step === 1 },
      { id: 'int_act_2', label: 'Presenter Lectern', sublabel: step === 2 ? 'Step 3 · Introduce Session' : 'Session Intro', x: 547, y: 230, radius: 78, action: 'act_step_2', highlight: step === 2 },
      { id: 'int_act_screen', label: 'Interactive Screen', sublabel: step >= 3 && step <= 6 ? `Step ${step + 1} · Run Activity` : 'Classroom Board', x: 810, y: 152, radius: 112, action: step >= 3 && step <= 6 ? `act_step_${step}` : 'act_screen_info', highlight: step >= 3 && step <= 6 },
      { id: 'int_act_students', label: 'Student Seating', sublabel: step === 7 ? 'Step 8 · Answer Student Questions' : 'Classroom Audience', x: 810, y: 455, radius: 98, action: 'act_step_7', highlight: step === 7 },
      { id: 'int_act_exit', label: 'Return to HQ', sublabel: 'Go back to Headquarters', x: 196, y: 726, radius: 64, action: 'go_hq', highlight: progress.activationCompleted },
    ],
  };
}
