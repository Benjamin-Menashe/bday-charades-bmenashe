
export interface Card {
  id: number;
  text: string;
}

export interface TeamCard {
  card: Card;
  success: boolean;
  timeTaken?: number; // Time in seconds for successful guesses
}

export interface Team {
  id: number;
  name: string;
  score: number;
  cards: TeamCard[];
}

export interface GameStats {
  teams: Team[];
  currentTeam: number;
  usedCards: Set<number>;
}
