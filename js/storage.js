import { badges } from './game.js';
import { levels } from './scenes.js';

const storageKey = 'radon-hazard-hunt-v1';
const maxStoredLength = 1_000_000;
const maxLeaderboardEntries = 10;
const maxLevelScore = 1000;
const levelCount = levels.length;
const badgeIds = new Set(badges.map(badge => badge.id));

export const maxNicknameLength = 24;
export const nicknameKey = name => name.trim().toLocaleLowerCase('en');
const emptyData = () => ({ players: [], leaderboard: [], current: '' });

const boundedInteger = (value, min, max) => Number.isInteger(value) && value >= min && value <= max;
const validNickname = name => typeof name === 'string' && name.length <= maxNicknameLength &&
  name.length > 0 && name === name.trim() && !/[\r\n]/.test(name);
const validLevelValues = (values, max) => Array.isArray(values) && values.length === levelCount &&
  values.every(value => boundedInteger(value, 0, max));

function readMission(mission, unlocked) {
  if (!mission || !boundedInteger(mission.next, 0, levelCount) ||
      mission.complete !== (mission.next === levelCount) ||
      unlocked < Math.min(mission.next + 1, levelCount) ||
      !validLevelValues(mission.scores, maxLevelScore) || !validLevelValues(mission.stars, 3)) {
    return null;
  }
  const { next, scores, stars, complete } = mission;
  return { next, scores, stars, complete };
}

function readPlayers(players) {
  const valid = [];
  const names = new Set();
  for (const player of Array.isArray(players) ? players : []) {
    if (!player || !validNickname(player.name) || !boundedInteger(player.unlocked, 1, levelCount) ||
        !validLevelValues(player.scores, maxLevelScore) || !validLevelValues(player.stars, 3)) continue;
    const { name, unlocked, stars, scores, mission } = player;
    const key = nicknameKey(name);
    if (names.has(key)) continue;
    names.add(key);
    const earned = Array.isArray(player.badges) && player.badges.length <= badgeIds.size
      ? [...new Set(player.badges.filter(id => badgeIds.has(id)))]
      : [];
    valid.push({ name, unlocked, badges: earned, stars, scores, mission: readMission(mission, unlocked) });
  }
  return valid;
}

function readLeaderboard(entries) {
  const data = { leaderboard: [] };
  if (!Array.isArray(entries)) return data.leaderboard;
  for (const entry of entries) {
    if (!entry || !validNickname(entry.name) || !boundedInteger(entry.score, 0, maxLevelScore * levelCount) ||
        typeof entry.date !== 'string' || entry.date.length !== 24) continue;
    const parsedDate = new Date(entry.date);
    if (!Number.isFinite(parsedDate.getTime()) || parsedDate.toISOString() !== entry.date) continue;
    saveLeaderboardEntry(data, entry.name, entry.score, entry.date);
  }
  return data.leaderboard;
}

export function readProgress() {
  try {
    const raw = localStorage.getItem(storageKey);
    if (!raw || raw.length > maxStoredLength) return emptyData();
    const saved = JSON.parse(raw);
    if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return emptyData();
    const data = { players: readPlayers(saved.players), leaderboard: readLeaderboard(saved.leaderboard), current: '' };
    if (validNickname(saved.current)) data.current = findPlayer(data, saved.current)?.name ?? '';
    return data;
  } catch {
    // The game can still run when browser storage is unavailable.
  }
  return emptyData();
}

export function saveProgress(data) {
  try {
    const raw = JSON.stringify(data);
    if (raw.length > maxStoredLength) return false;
    localStorage.setItem(storageKey, raw);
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
    player = { name: nickname, unlocked: 1, badges: [], stars: Array(levelCount).fill(0), scores: Array(levelCount).fill(0), mission: null };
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
  data.leaderboard = data.leaderboard.slice(0, maxLeaderboardEntries);
}
