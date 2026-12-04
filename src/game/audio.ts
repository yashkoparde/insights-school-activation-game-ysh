export type SurfaceMaterial = 'tile' | 'carpet' | 'grass' | 'road';

type SoundId =
  | 'select'
  | 'step_tile'
  | 'step_grass'
  | 'step_carpet'
  | 'step_road'
  | 'bump'
  | 'door'
  | 'proximity'
  | 'interact'
  | 'dialogue'
  | 'mission_accept'
  | 'correct'
  | 'wrong'
  | 'xp'
  | 'achievement'
  | 'city_unlock'
  | 'mission_complete'
  | 'ambient';

export type VoiceId =
  | 'director_intro'
  | 'director_tip_discovery'
  | 'director_tip_outreach'
  | 'director_tip_curriculum'
  | 'director_tip_training'
