export type CourtType = 'indoor' | 'outdoor';

export interface Player {
  id: string;
  name: string;
  joinedAt: string;
}

export interface CourtPost {
  id: string;
  creatorId: string;
  creatorName: string;
  courtName: string;
  address: string;
  courtType: CourtType;
  playersNeeded: number;
  gameTime: string;
  description: string;
  players: Player[];
  createdAt: string;
}
