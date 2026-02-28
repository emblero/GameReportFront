export type Complexity = 'EASY' | 'MEDIUM' | 'HARD' | 'VERY_HARD' | 'HARDCORE';

export interface Player {
  id: number;
  name: string;
}

export interface BoardGame {
  id: number;
  gameName: string;
  minPlayers: number;
  maxPlayers: number;
  averageDuration: number;
  complexity: Complexity;
}

export interface PlayerResult {
  id: number;
  score: number;
  place: number;
  gameId: number;
  playerId: number;
}

export interface Game {
  id: number;
  startTime: string;
  game: { id: number };
  playerResults: PlayerResult[];
}

export interface CreatePlayerRequest {
  name: string;
}

export interface CreateBoardGameRequest {
  gameName: string;
  minPlayers: number;
  maxPlayers: number;
  averageDuration: number;
  complexity: Complexity;
}

export interface CreateGameRequest {
  startTime: string;
  game: { id: number };
}

export interface ResultItem {
  playerId: number;
  place: number;
  score: number;
}

export interface CreateGameWithResultsRequest {
  boardGameId: number;
  results: ResultItem[];
}

export interface CreateResultRequest {
  gameId: number;
  playerId: number;
  place: number;
  score: number;
}
