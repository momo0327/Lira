export type Position = 'PG' | 'SG' | 'SF' | 'PF' | 'C';
export type SkillLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export interface Profile {
  id: string;
  name: string;
  position: Position | null;
  skill_level: SkillLevel | null;
  city: string | null;
  avatar_url: string | null;
  created_at: string;
}
