import type { Player, BoardGame } from './types';

const PLAYERS_KEY = 'game-report-players';
const GAMES_KEY = 'game-report-board-games';

function loadPlayers(): Player[] {
  try {
    const raw = localStorage.getItem(PLAYERS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function savePlayers(players: Player[]) {
  localStorage.setItem(PLAYERS_KEY, JSON.stringify(players));
}

function loadBoardGames(): BoardGame[] {
  try {
    const raw = localStorage.getItem(GAMES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveBoardGames(games: BoardGame[]) {
  localStorage.setItem(GAMES_KEY, JSON.stringify(games));
}

export const store = {
  getPlayers: loadPlayers,
  setPlayers: savePlayers,
  addPlayer: (p: Player) => {
    const list = loadPlayers();
    if (list.some((x) => x.id === p.id)) return;
    list.push(p);
    savePlayers(list);
  },
  getBoardGames: loadBoardGames,
  setBoardGames: saveBoardGames,
  addBoardGame: (g: BoardGame) => {
    const list = loadBoardGames();
    if (list.some((x) => x.id === g.id)) return;
    list.push(g);
    saveBoardGames(list);
  },
};
