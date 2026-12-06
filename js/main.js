import { loadHazards } from './hazards.js';
import { levels, sceneMarkup } from './scenes.js';
import {
  badges, dailyChallenge, endHuntEarly, getResult, huntLives, huntSeconds, makeQuestions,
  millisecondsPerDay, pointsForHazard, selectObject, startHunt, tick, unlockThreshold,
} from './game.js';
import { findPlayer, readProgress, saveLeaderboardEntry, saveProgress, selectPlayer } from './storage.js';
import { icon } from './icons.js';

const app = document.querySelector('#app');
const dialog = document.querySelector('#instructions');
const data = readProgress();
let catalog;
let player = findPlayer(data, data.current ?? '');
let nicknameDraft = player?.name ?? '';
let levelIndex = 0;
let hunt;
let questions;
let answer;
let result;
let phase = 'start';
let timer;
let challengeTimer;

const hintAfterSeconds = 60;
const rangerHints = {
  house_slab: 'Start where the building touches the ground. Look along the floor and where services pass through it.',
  house_basement: 'Look below the living space. Think about how air near the soil could reach the rooms above.',
  office_ground: 'Follow the paths air could take from lower levels, and look for places with little fresh air.',
};

const number = new Intl.NumberFormat('en');
const date = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium' });
const escape = value => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);
const stars = count => `<span class="stars" role="img" aria-label="${count} out of 3 stars">${[1, 2, 3].map(i => icon('star', i <= count ? 'earned' : '')).join('')}</span>`;
const action = (name, label, style = 'secondary', symbol = '') =>
  `<button class="button ${style}" data-action="${name}">${label}${symbol ? icon(symbol) : ''}</button>`;
const heading = (eyebrow, title, copy = '') =>
  `<div class="page-heading"><span class="eyebrow">${eyebrow}</span><h1 tabindex="-1">${title}</h1>${copy ? `<p>${copy}</p>` : ''}</div>`;
const currentLevel = () => levels[levelIndex];
const currentRoute = () => ['leaderboard', 'profile'].includes(location.hash.slice(1)) ? location.hash.slice(1) : 'mission';

function persist() {
  if (!saveProgress(data)) document.querySelector('#save-status').textContent = 'Browser storage unavailable. Progress lasts for this session.';
}

function blankMission() {
  return { next: 0, scores: [0, 0, 0], stars: [0, 0, 0], complete: false };
}

function levelCards(activePlayer) {
  return levels.map((level, index) => {
    const locked = index >= (activePlayer?.unlocked ?? 1);
    const rating = activePlayer?.stars[index] ?? 0;
    return `<article class="level-card panel">
      <div class="level-card-top"><span class="tile-icon">${icon(level.icon)}</span><span class="level-state${locked ? ' locked' : ''}">${locked ? icon('lock') + ' Locked' : rating ? icon('check') + ' Surveyed' : '<span class="status-dot"></span> Available'}</span></div>
      <span class="eyebrow">LEVEL 0${index + 1}</span><h3>${level.title}</h3>
      <p>${level.description}</p>${rating ? stars(rating) : ''}
    </article>`;
  }).join('');
}

function refreshDailyChallenge() {
  const target = document.querySelector('#daily-target');
  if (!target) return;
  const now = new Date();
  const challenge = dailyChallenge(catalog.byId.values(), now);
  const site = levels.find(level => level.id === challenge.scene);
  target.textContent = challenge.label + ' · ' + site.title;
  challengeTimer = setTimeout(refreshDailyChallenge, millisecondsPerDay - now.getTime() % millisecondsPerDay);
}

function startScreen() {
  const hasMission = player?.mission && !player.mission.complete;
  return `<div class="start-layout">
    <section class="hero">
      <div class="hero-copy">
        <span class="eyebrow hero-label"><span></span> INTERACTIVE FIELD TRAINING</span>
        <h1 tabindex="-1">Radon<br>Hazard <em>Hunt</em></h1>
        <p>Inspect three buildings, spot where radon gets in, and choose the right fixes.</p>
        <form id="start-form">
          <label for="nickname">Player nickname</label>
          <div class="start-controls"><input id="nickname" name="nickname" required maxlength="24" placeholder="Enter your nickname" autocomplete="off" value="${escape(nicknameDraft)}"><button class="button primary">${hasMission ? 'Resume mission' : 'Start mission'}${icon('arrow')}</button></div>
        </form>
        <button class="text-button" data-action="instructions">${icon('help')} How to play</button>
        <section class="daily-challenge panel" aria-labelledby="daily-title">
          <h2 id="daily-title">${icon('target')} Daily challenge</h2>
          <p><strong id="daily-target"></strong></p>
          <p>Find it during the hunt for double hazard points.</p>
        </section>
      </div>
      <div class="hero-drawing panel">
        <div class="drawing-header"><span>${icon('layers')} BUILDING CROSS-SECTION</span><span>LEVEL 01</span></div>
        ${sceneMarkup(levels[0], catalog.byScene.get(levels[0].id), true)}
        <div class="drawing-footer"><span><span class="status-dot"></span> Slab-on-ground house</span><span>01 / 03</span></div>
      </div>
    </section>
    <aside class="brief panel"><span class="tile-icon">${icon('info')}</span><div><h2>Field briefing</h2><p>Radon is a radioactive gas from the soil. It can enter through parts of a building that touch the ground.</p></div><div class="reference"><strong>300 <small>Bq/m³</small></strong><span>Estonian indoor reference level</span></div></aside>
    <section class="training"><div class="section-heading"><span class="eyebrow">MISSION ROUTE</span><h2>Training sites</h2></div><div class="level-grid">${levelCards(player)}</div></section>
  </div>`;
}

function huntScreen() {
  const level = currentLevel();
  return `${heading(`LEVEL 0${levelIndex + 1} / 03 · HUNT PHASE`, level.title, 'Select objects in the drawing that could let radon in or cause it to build up.')}
    <div class="hud panel">
      <div class="hud-stat">${icon('clock')}<div><span>Time left</span><strong id="hunt-time"></strong></div></div>
      <div class="hud-stat">${icon('zap')}<div><span>Hunt points</span><strong id="hunt-points"></strong></div></div>
      <div class="hud-stat"><div><span>Lives</span><strong id="hunt-lives" class="hearts" role="img"></strong></div></div>
      <div class="hud-progress"><label for="hunt-progress">Hazards found <strong id="hunt-count"></strong></label><progress id="hunt-progress" max="${hunt.hazards.length}"></progress></div>
      <div id="hunt-stop">${action('end-hunt', "I'm done – end hunt")}</div>
    </div>
    <div class="hunt-layout">
      <section class="panel stage"><div class="drawing-header"><span>${icon('layers')} SITE CROSS-SECTION</span><span>${catalog.byScene.get(level.id).length} OBJECTS</span></div>
        <div class="ranger">
          <div class="ranger-avatar" aria-hidden="true"><span class="ranger-helmet"></span><span class="ranger-face"></span><span class="ranger-jacket"></span></div>
          <div class="ranger-balloon"><strong>Radon Ranger</strong><p id="ranger-tip" aria-live="polite">I’ll share a field tip after one minute.</p></div>
        </div>
        <div class="scene-scroll">${sceneMarkup(level, catalog.byScene.get(level.id))}</div>
        <div class="drawing-footer"><span><span class="status-dot"></span> Select a marked object to inspect it</span><span class="scroll-hint">Swipe to pan</span></div>
      </section>
      <aside class="panel feedback-panel"><h2>Inspection notes</h2><p id="hunt-end" role="status" hidden></p><div id="hunt-feedback" aria-live="polite"></div><div id="hunt-next" hidden>${action('fix', hunt.found.length ? 'Continue to Fix-it' : 'See results', 'primary', 'arrow')}</div></aside>
    </div>`;
}

function updateHunt() {
  tick(hunt);
  if (hunt.endReason) clearInterval(timer);
  if (currentRoute() !== 'mission' || phase !== 'hunt') return;
  const time = document.querySelector('#hunt-time');
  if (!time) return;
  const timeText = Math.floor(hunt.secondsLeft / 60) + ':' + String(hunt.secondsLeft % 60).padStart(2, '0');
  if (time.textContent !== timeText) time.textContent = timeText;
  time.classList.toggle('urgent', hunt.secondsLeft <= 15);
  const tip = document.querySelector('#ranger-tip');
  if (!hunt.endReason && huntSeconds - hunt.secondsLeft >= hintAfterSeconds) {
    const hint = rangerHints[currentLevel().id];
    if (tip.textContent !== hint) {
      tip.textContent = hint;
      tip.closest('.ranger').classList.add('has-hint');
    }
  }
  if (document.querySelector('#hunt-points').textContent === '' ||
      (hunt.endReason && document.querySelector('#hunt-next').hidden)) {
    paintHunt();
  }
}

function paintHunt() {
  document.querySelector('#hunt-points').textContent = hunt.hazardPoints;
  const lives = document.querySelector('#hunt-lives');
  lives.setAttribute('aria-label', hunt.lives + ' of ' + huntLives + ' lives left');
  lives.innerHTML = Array.from({ length: huntLives }, (_, index) => icon('heart', index < hunt.lives ? 'full' : '')).join('');
  document.querySelector('#hunt-count').textContent = hunt.found.length + ' / ' + hunt.hazards.length;
  document.querySelector('#hunt-progress').value = hunt.found.length;
  document.querySelectorAll('.scene-object').forEach(group => {
    const selected = hunt.selected.has(group.id);
    group.classList.toggle('found', selected && catalog.byId.get(group.id).isHazard);
    group.classList.toggle('decoy', selected && !catalog.byId.get(group.id).isHazard);
    group.setAttribute('aria-disabled', String(selected || Boolean(hunt.endReason)));
    group.setAttribute('tabindex', selected || hunt.endReason ? '-1' : '0');
  });
  const feedback = document.querySelector('#hunt-feedback');
  const item = hunt.feedback;
  if (feedback.dataset.item !== (item?.id ?? '')) {
    feedback.dataset.item = item?.id ?? '';
    feedback.innerHTML = item ? `<div class="note ${item.isHazard ? 'positive' : 'negative'}">
      <span class="eyebrow">${item.isHazard ? icon('check') + ' HAZARD FOUND · +' + pointsForHazard(hunt, item) + ' POINTS' + (item.id === hunt.challengeId ? ' · DAILY CHALLENGE' : '') : icon('close') + ' DECOY · −1 HEART'}</span>
      <h3>${escape(item.label)}</h3><p>${escape(item.explanation)}</p></div>`
      : `<div class="empty-note">${icon('target')}<p>Inspect a marked object to see what it means for radon.</p></div>`;
  }
  if (hunt.endReason) {
    const end = document.querySelector('#hunt-end');
    end.hidden = false;
    end.textContent = { all: 'All hazards found.', time: 'Time is up.', lives: 'All hearts used.' }[hunt.endReason];
    const next = document.querySelector('#hunt-next');
    next.hidden = false;
    const button = next.querySelector('button');
    button.firstChild.textContent = hunt.found.length ? 'Continue to Fix-it' : 'See results';
    const stop = document.querySelector('#hunt-stop');
    if (stop.contains(document.activeElement)) button.focus();
    stop.hidden = true;
  }
}

function openLevel(index) {
  clearInterval(timer);
  levelIndex = index;
  const challenge = dailyChallenge(catalog.byId.values());
  hunt = startHunt(catalog.byScene.get(currentLevel().id), performance.now(), challenge.id);
  phase = 'hunt';
  render(true);
  timer = setInterval(updateHunt, 200);
}

function inspect(group) {
  if (phase !== 'hunt' || currentRoute() !== 'mission') return;
  const item = catalog.byId.get(group.id);
  if (selectObject(hunt, item)) {
    hunt.feedback = item;
    paintHunt();
  }
  updateHunt();
  if (hunt.endReason && document.activeElement === group) document.querySelector('#hunt-next button').focus();
}

function advanceToFix() {
  clearInterval(timer);
  questions = makeQuestions(hunt.found, catalog.mitigations);
  answer = undefined;
  if (!questions.length) {
    finishLevel();
    return;
  }
  phase = 'fix';
  render(true);
}

function fixScreen() {
  const question = questions[hunt.questionIndex];
  const answered = answer !== undefined;
  return `${heading(`LEVEL 0${levelIndex + 1} / 03 · FIX-IT PHASE`, 'Choose the right fix', currentLevel().title)}
    <section class="panel fix-panel">
      <div class="fix-top"><span class="eyebrow">FIX ${hunt.questionIndex + 1} / ${questions.length}</span><span>${icon('zap')} +5 points per correct fix</span></div>
      <progress aria-label="Fix-it progress" max="${questions.length}" value="${hunt.questionIndex + Number(answered)}"></progress>
      <h2 tabindex="-1" id="fix-question">${escape(question.item.label)}</h2><p>${escape(question.item.explanation)}</p>
      <div class="options">${question.options.map((option, index) => {
        const correct = option === question.item.mitigation;
        const chosen = index === answer;
        const state = answered ? correct ? ' correct' : chosen ? ' incorrect' : '' : '';
        return `<button class="option${state}" data-option="${index}"${answered ? ' disabled' : ''}><span class="option-letter">${'ABC'[index]}</span><span>${escape(option)}</span>${state ? icon(correct ? 'check' : 'close') : ''}</button>`;
      }).join('')}</div>
      ${answered ? `<div class="fix-feedback ${question.options[answer] === question.item.mitigation ? 'positive' : 'negative'}" role="status">${question.options[answer] === question.item.mitigation ? 'Correct mitigation. +5 points.' : 'Correct mitigation: ' + escape(question.item.mitigation)}</div><div class="actions">${action('next-fix', hunt.questionIndex + 1 === questions.length ? 'See results' : 'Next fix', 'primary', 'arrow')}</div>` : ''}
    </section>`;
}

function finishLevel() {
  result = getResult(hunt, levelIndex);
  const mission = player.mission;
  mission.scores[levelIndex] = Math.max(mission.scores[levelIndex], result.score);
  mission.stars[levelIndex] = Math.max(mission.stars[levelIndex], result.stars);
  player.scores[levelIndex] = Math.max(player.scores[levelIndex], result.score);
  player.stars[levelIndex] = Math.max(player.stars[levelIndex], result.stars);
  if (result.passed) {
    player.unlocked = Math.max(player.unlocked, Math.min(levels.length, levelIndex + 2));
    mission.next = Math.max(mission.next, levelIndex + 1);
  }
  if (mission.stars.every(star => star === 3)) result.earned.push('zero');
  result.newBadges = badges.filter(badge => result.earned.includes(badge.id) && !player.badges.includes(badge.id));
  player.badges.push(...result.newBadges.map(badge => badge.id));

  if (mission.next === levels.length) {
    mission.complete = true;
    saveLeaderboardEntry(data, player.name, mission.scores.reduce((total, points) => total + points, 0));
  }
  persist();
  phase = 'result';
  render(true);
}

function resultScreen() {
  const level = currentLevel();
  const canAdvance = player.mission.next > levelIndex;
  const finished = canAdvance && levelIndex === levels.length - 1;
  const status = finished ? 'Mission complete' : 'Level complete';
  const next = canAdvance
    ? finished ? '<a href="#leaderboard" class="button primary">Leaderboard' + icon('arrow') + '</a>'
      : action('next-level', 'Next level', 'primary', 'arrow')
    : action('retry', 'Retry level', 'primary', 'arrow');
  const total = player.mission.scores.reduce((sum, score) => sum + score, 0);
  return `${heading(`LEVEL 0${levelIndex + 1} / 03 · RESULTS`, status, level.title)}
    <section class="panel result-panel">
      <div class="celebration">${stars(result.stars)}</div>
      <div class="metrics">
        <div><span>Hazards found</span><strong>${hunt.found.length} / ${hunt.hazards.length}</strong></div>
        <div><span>Correct fixes</span><strong>${hunt.fixesCorrect} / ${hunt.found.length}</strong></div>
        <div><span>Time bonus</span><strong>+${hunt.secondsLeft}</strong></div>
        <div><span>Level score</span><strong>${number.format(result.score)}</strong></div>
      </div>
      <p>${finished ? `Total mission score: <strong>${number.format(total)} points</strong>.` : canAdvance ? 'The next site is unlocked.' : `Find at least ${Math.ceil(hunt.hazards.length * unlockThreshold)} hazards to unlock the next site.`}</p>
      <div class="actions">${next}${canAdvance ? action('retry', 'Retry level') : ''}${action('home', 'Mission overview', 'text-button')}</div>
    </section>
    <div class="result-details">
      <section class="panel detail-panel"><h2>Missed hazards</h2>${result.missed.length ? `<ul class="review-list">${result.missed.map(item => `<li><strong>${escape(item.label)}</strong><p>${escape(item.explanation)}</p></li>`).join('')}</ul>` : '<p>You found every hazard in this scene.</p>'}</section>
      <section class="panel detail-panel"><h2>New badges</h2>${result.newBadges.length ? result.newBadges.map(badge => `<div class="new-badge"><span class="tile-icon">${icon(badge.icon)}</span><div><strong>${badge.name}</strong><p>${badge.description}</p></div></div>`).join('') : '<p>No new badges this level.</p>'}</section>
    </div>`;
}

function leaderboardScreen() {
  return `${heading('FIELD TRAINING', 'Leaderboard', 'The top 10 completed missions, with each player’s best score.')}
    <section class="panel leaderboard">
      ${data.leaderboard.length ? `<table><thead><tr><th scope="col">Rank</th><th scope="col">Player</th><th scope="col">Score</th><th scope="col">Date</th></tr></thead><tbody>
      ${data.leaderboard.map((entry, index) => `<tr><td>${index + 1}</td><th scope="row">${escape(entry.name)}</th><td>${number.format(entry.score)}</td><td><time datetime="${escape(entry.date)}">${date.format(new Date(entry.date))}</time></td></tr>`).join('')}</tbody></table>`
        : `<div class="empty-state"><span class="tile-icon">${icon('trophy')}</span><h2>No scores yet</h2><p>Finish all three levels to record your first score.</p><a class="button primary" href="#mission">Mission${icon('arrow')}</a></div>`}
    </section>`;
}

function profileScreen() {
  return `${heading('FIELD TRAINING', 'Player profile', player ? `Showing progress for <strong>${escape(player.name)}</strong>.` : 'Enter a nickname on the mission screen to start tracking your progress.')}
    <div class="section-heading"><h2>Badges</h2><span>${player?.badges.length ?? 0} / ${badges.length} earned</span></div>
    <div class="badge-grid">${badges.map(badge => {
      const earned = player?.badges.includes(badge.id);
      return `<article class="panel badge-card"><span class="tile-icon${earned ? ' earned' : ''}">${icon(badge.icon)}</span><div><h3>${badge.name}</h3><p>${badge.description}</p></div><span class="level-state ${earned ? '' : 'locked'}">${icon(earned ? 'check' : 'lock')}${earned ? 'Earned' : 'Locked'}</span></article>`;
    }).join('')}</div>
    <div class="section-heading profile-levels"><h2>Site progress</h2></div><div class="level-grid">${levelCards(player)}</div>`;
}

function render(focus = false) {
  if (!catalog) return;
  clearTimeout(challengeTimer);
  const route = currentRoute();
  document.querySelectorAll('[data-nav]').forEach(link => {
    if (link.dataset.nav === route) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  if (route === 'leaderboard') app.innerHTML = leaderboardScreen();
  else if (route === 'profile') app.innerHTML = profileScreen();
  else {
    app.innerHTML = { start: startScreen, hunt: huntScreen, fix: fixScreen, result: resultScreen }[phase]();
    if (phase === 'hunt') updateHunt();
    else if (phase === 'start') refreshDailyChallenge();
  }
  if (focus) {
    window.scrollTo(0, 0);
    app.querySelector('h1')?.focus({ preventScroll: true });
  }
}

app.addEventListener('submit', event => {
  if (event.target.id !== 'start-form') return;
  event.preventDefault();
  const field = event.target.elements.nickname;
  const nickname = field.value.trim();
  if (!nickname) {
    field.setCustomValidity('Enter a nickname.');
    field.reportValidity();
    return;
  }
  player = selectPlayer(data, nickname);
  nicknameDraft = player.name;
  if (!player.mission || player.mission.complete) player.mission = blankMission();
  persist();
  openLevel(player.mission.next);
});

app.addEventListener('input', event => {
  if (event.target.id !== 'nickname') return;
  event.target.setCustomValidity('');
  nicknameDraft = event.target.value;
  const activePlayer = findPlayer(data, nicknameDraft);
  const label = activePlayer?.mission && !activePlayer.mission.complete ? 'Resume mission' : 'Start mission';
  event.target.form.querySelector('button').firstChild.textContent = label;
});

app.addEventListener('click', event => {
  const group = event.target.closest('.scene-object[role="button"]');
  if (group) {
    inspect(group);
    return;
  }
  const option = event.target.closest('[data-option]');
  if (option && phase === 'fix' && answer === undefined) {
    answer = Number(option.dataset.option);
    const question = questions[hunt.questionIndex];
    if (question.options[answer] === question.item.mitigation) hunt.fixesCorrect++;
    render();
    app.querySelector('[data-action="next-fix"]').focus();
    return;
  }
  switch (event.target.closest('[data-action]')?.dataset.action) {
    case 'instructions':
      dialog.showModal();
      break;
    case 'end-hunt':
      if (phase !== 'hunt' || hunt.endReason) return;
      endHuntEarly(hunt);
      if (hunt.endReason === 'early') advanceToFix();
      else updateHunt();
      break;
    case 'fix':
      if (phase === 'hunt' && hunt.endReason) advanceToFix();
      break;
    case 'next-fix':
      hunt.questionIndex++;
      answer = undefined;
      if (hunt.questionIndex === questions.length) finishLevel();
      else {
        render();
        app.querySelector('#fix-question').focus();
      }
      break;
    case 'retry':
      openLevel(levelIndex);
      break;
    case 'next-level':
      openLevel(levelIndex + 1);
      break;
    case 'home':
      phase = 'start';
      render(true);
      break;
  }
});

app.addEventListener('keydown', event => {
  const group = event.target.closest('.scene-object[role="button"]');
  if (!group || ![' ', 'Enter'].includes(event.key)) return;
  event.preventDefault();
  if (!event.repeat) inspect(group);
});

window.addEventListener('hashchange', () => render(true));
document.querySelectorAll('[data-icon]').forEach(node => { node.innerHTML = icon(node.dataset.icon); });

try {
  const loaded = await loadHazards();
  levels.forEach(level => sceneMarkup(level, loaded.byScene.get(level.id)));
  catalog = loaded;
  render();
} catch (error) {
  app.innerHTML = `${heading('MISSION SETUP', 'Mission data unavailable')}
    <p role="alert">${escape(error.message)} Serve this folder with <code>py -m http.server 8000</code> and open <code>http://localhost:8000</code>.</p>`;
}
