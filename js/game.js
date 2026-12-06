export const huntSeconds = 90;
export const huntLives = 3;
export const unlockThreshold = 0.7;
export const millisecondsPerDay = 86_400_000;

export const badges = [
  { id: 'rookie', name: 'Radon Rookie', icon: 'flag', description: 'Finish the first level.' },
  { id: 'sharp', name: 'Sharp Eye', icon: 'target', description: 'Find every hazard in a scene without selecting a decoy.' },
  { id: 'seal', name: 'Seal Master', icon: 'shield', description: 'Get every fix right in a scene with at least one fix.' },
  { id: 'zero', name: 'Zero Bq', icon: 'star', description: 'Earn three stars on every level in one mission.' },
];

export function calculateScore(hazardPoints, fixesCorrect, secondsLeft) {
  return hazardPoints + fixesCorrect * 5 + secondsLeft;
}

export function dailyChallenge(objects, date = new Date()) {
  const hazards = [...objects].filter(item => item.isHazard);
  if (!hazards.length) return undefined;
  const day = Math.floor(date.getTime() / millisecondsPerDay);
  const cycle = Math.floor(day / hazards.length);
  const index = day - cycle * hazards.length;
  if (hazards.length < 3) return hazards[index];
  const order = challengeOrder(hazards, cycle);

  // Avoid a repeat where two shuffled cycles meet.
  if (index < 2 && order[0] === challengeOrder(hazards, cycle - 1).at(-1)) {
    [order[0], order[1]] = [order[1], order[0]];
  }
  return order[index];
}

function challengeOrder(hazards, seed) {
  const order = [...hazards];
  for (let i = order.length - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = Math.floor((seed / 2 ** 32) * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

export function startHunt(objects, now = performance.now(), challengeId = '') {
  return {
    hazards: objects.filter(item => item.isHazard), found: [], selected: new Set(),
    lives: huntLives, hazardPoints: 0, secondsLeft: huntSeconds,
    deadline: now + huntSeconds * 1000, endReason: '', challengeId,
    fixesCorrect: 0, questionIndex: 0,
  };
}

export function tick(hunt, now = performance.now()) {
  if (hunt.endReason) return;
  hunt.secondsLeft = Math.max(0, Math.ceil((hunt.deadline - now) / 1000));
  if (hunt.secondsLeft === 0) hunt.endReason = 'time';
}

export function endHuntEarly(hunt, now = performance.now()) {
  tick(hunt, now);
  if (hunt.endReason) return;
  hunt.secondsLeft = 0;
  hunt.endReason = 'early';
}

export function pointsForHazard(hunt, item) {
  return item.points * (item.id === hunt.challengeId ? 2 : 1);
}

export function selectObject(hunt, item, now = performance.now()) {
  tick(hunt, now);
  if (hunt.endReason || hunt.selected.has(item.id)) return false;
  hunt.selected.add(item.id);
  if (item.isHazard) {
    hunt.found.push(item);
    hunt.hazardPoints += pointsForHazard(hunt, item);
    if (hunt.found.length === hunt.hazards.length) hunt.endReason = 'all';
  } else {
    hunt.lives--;
    if (hunt.lives === 0) hunt.endReason = 'lives';
  }
  return true;
}

function shuffle(items) {
  const shuffled = [...items];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export function makeQuestions(found, mitigations) {
  return found.map(item => ({
    item,
    options: shuffle([item.mitigation, ...shuffle(mitigations.filter(option => option !== item.mitigation)).slice(0, 2)]),
  }));
}

export function getResult(hunt, level) {
  const missed = hunt.hazards.filter(item => !hunt.selected.has(item.id));
  const allFound = missed.length === 0;
  const allFixed = hunt.found.length > 0 && hunt.fixesCorrect === hunt.found.length;
  const passed = hunt.found.length >= Math.ceil(hunt.hazards.length * unlockThreshold);
  const earned = [];
  if (level === 0) earned.push('rookie');
  if (allFound && hunt.lives === huntLives) earned.push('sharp');
  if (allFixed) earned.push('seal');
  return {
    missed, passed, earned, stars: allFound && allFixed ? 3 : passed ? 2 : 1,
    score: calculateScore(hunt.hazardPoints, hunt.fixesCorrect, hunt.secondsLeft),
  };
}
