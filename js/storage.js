const storageKey = 'radon-hazard-hunt-v1';
export const nicknameKey = name => name.trim().toLocaleLowerCase('en');
const emptyData = () => ({ players: [], leaderboard: [], current: '' });

export function readProgress() {
  try {
    const data = JSON.parse(localStorage.getItem(storageKey));
    if (data && Array.isArray(data.players) && Array.isArray(data.leaderboard)) return data;
  } catch {
    // The game can still run when browser storage is unavailable.
  }
  return emptyData();
}

export function saveProgress(data) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

export function findPlayer(data, nickname) {
  return data.players.find(player => nicknameKey(player.name) === nicknameKey(nickname));
}

export function selectPlayer(data, nickname) {
  let player = findPlayer(data, nickname);
  if (!player) {
    player = { name: nickname, unlocked: 1, badges: [], stars: [0, 0, 0], scores: [0, 0, 0], mission: null };
    data.players.push(player);
  }
  data.current = player.name;
  return player;
}

export function saveLeaderboardEntry(data, name, score, date = new Date().toISOString()) {
  const existing = data.leaderboard.find(entry => nicknameKey(entry.name) === nicknameKey(name));
  if (existing && existing.score >= score) return;
  data.leaderboard = data.leaderboard.filter(entry => nicknameKey(entry.name) !== nicknameKey(name));
  data.leaderboard.push({ name, score, date });
  data.leaderboard.sort((a, b) => b.score - a.score || a.date.localeCompare(b.date) || a.name.localeCompare(b.name));
  data.leaderboard = data.leaderboard.slice(0, 10);
}
