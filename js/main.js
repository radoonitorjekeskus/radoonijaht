import { loadHazards } from './hazards.js';
import { levels, sceneMarkup } from './scenes.js';
import {
  answerRules, badges, dailyChallenge, endHuntEarly, getResult, huntLives, huntSeconds, makeQuestions,
  millisecondsPerDay, pointsForHazard, rulesBonus, selectObject, startHunt, tick,
} from './game.js';
import { findPlayer, maxNicknameLength, readProgress, saveLeaderboardEntry, saveProgress, selectPlayer } from './storage.js';
import { icon } from './icons.js';
import { translate } from './i18n.js';
import { factSources, hazardFacts, levelFacts, passiveFixes, sourceGroups, sourcePageFacts, sources } from './facts.js';

const app = document.querySelector('#app');
const dialog = document.querySelector('#instructions');
const data = readProgress();
const languageKey = 'radon-hazard-hunt-language';
const languageButtons = document.querySelectorAll('[data-language]');
const languageStatus = document.querySelector('#language-status');
const catalogs = new Map();
let language = readLanguage();
let languageRequest = 0;
let storageAvailable = true;
let catalog;
let player = findPlayer(data, data.current);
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
const t = (key, values) => translate(language, key, values);
const levelTitle = level => t('level_' + level.id);
const padLevel = count => String(count).padStart(2, '0');
const levelNumber = index => t('levelNumber', { level: padLevel(index + 1) });
const levelPhase = key => t('levelPhase', {
  level: padLevel(levelIndex + 1), total: padLevel(levels.length), phase: t(key),
});
let number;
let date;

const escape = value => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);
const stars = count => `<span class="stars" role="img" aria-label="${t('starRating', { count })}">${[1, 2, 3].map(i => icon('star', i <= count ? 'earned' : '')).join('')}</span>`;
const action = (name, label, style = 'secondary', symbol = '') =>
  `<button class="button ${style}" data-action="${name}">${label}${symbol ? icon(symbol) : ''}</button>`;
const heading = (eyebrow, title, copy = '') =>
  `<div class="page-heading"><span class="eyebrow">${eyebrow}</span><h1 tabindex="-1">${title}</h1>${copy ? `<p>${copy}</p>` : ''}</div>`;
const currentLevel = () => levels[levelIndex];
const currentRoute = () => ['leaderboard', 'profile', 'sources'].includes(location.hash.slice(1)) ? location.hash.slice(1) : 'mission';

const sourceLink = (id, short = false) => `<a href="${escape(sources[id])}" target="_blank" rel="noopener noreferrer">${t((short ? 'sourceShort_' : 'source_') + id)}</a>`;

function factLine(ids, title = '') {
  const refs = [...new Set(ids.flatMap(id => factSources[id]))];
  return `<p class="fact-line">${title ? `<strong>${title}</strong> ` : ''}${ids.map(id => t('fact_' + id)).join(' ')}
    <span class="fact-sources">${refs.map(id => sourceLink(id, true)).join(' · ')}</span></p>`;
}

function readLanguage() {
  try {
    return localStorage.getItem(languageKey) === 'et' ? 'et' : 'en';
  } catch {
    return 'en';
  }
}

function saveLanguage(choice) {
  try {
    localStorage.setItem(languageKey, choice);
  } catch {
    // The chosen language still applies for this session.
  }
}

function renderSaveStatus() {
  document.querySelector('#save-status').classList.toggle('storage-unavailable', !storageAvailable);
  document.querySelector('#save-message').textContent = t(storageAvailable ? 'saved' : 'storageUnavailable');
}

function persist() {
  storageAvailable = saveProgress(data);
  renderSaveStatus();
}

function blankMission() {
  return { next: 0, scores: Array(levels.length).fill(0), stars: Array(levels.length).fill(0), complete: false };
}

function levelCards(activePlayer) {
  return levels.map((level, index) => {
    const locked = index >= (activePlayer?.unlocked ?? 1);
    const rating = activePlayer?.stars[index] ?? 0;
    return `<article class="level-card panel">
      <div class="level-card-top"><span class="tile-icon">${icon(level.icon)}</span><span class="level-state${locked ? ' locked' : ''}">${locked ? icon('lock') + ' ' + t('locked') : rating ? icon('check') + ' ' + t('surveyed') : '<span class="status-dot"></span> ' + t('available')}</span></div>
      <span class="eyebrow">${levelNumber(index)}</span><h3>${levelTitle(level)}</h3>
      <p>${t('levelDesc_' + level.id)}</p>${rating ? stars(rating) : ''}
    </article>`;
  }).join('');
}

function refreshDailyChallenge() {
  const target = document.querySelector('#daily-target');
  if (!target) return;
  const now = new Date();
  const challenge = dailyChallenge(catalog.byId.values(), now);
  const site = levels.find(level => level.id === challenge.scene);
  target.textContent = t('dailyTarget', { hazard: challenge.label, site: levelTitle(site) });
  challengeTimer = setTimeout(refreshDailyChallenge, millisecondsPerDay - now.getTime() % millisecondsPerDay);
}

function missionActionLabel(nickname) {
  const mission = findPlayer(data, nickname)?.mission;
  return t(mission && !mission.complete ? 'resumeMission' : 'startMission');
}

function startScreen() {
  return `<div class="start-layout">
    <section class="hero">
      <div class="hero-copy">
        <span class="eyebrow hero-label"><span></span> ${t('heroLabel')}</span>
        <h1 tabindex="-1">${t('heroTitle')}</h1>
        <p>${t('heroCopy')}</p>
        <form id="start-form" novalidate>
          <label for="nickname">${t('nickname')}</label>
          <div class="start-controls"><input id="nickname" name="nickname" required maxlength="${maxNicknameLength}" placeholder="${t('nicknamePlaceholder')}" autocomplete="off" value="${escape(nicknameDraft)}"><button class="button primary">${missionActionLabel(nicknameDraft)}${icon('arrow')}</button></div>
        </form>
        <button class="text-button" data-action="instructions">${icon('help')} ${t('howToPlay')}</button>
        <section class="daily-challenge panel" aria-labelledby="daily-title">
          <h2 id="daily-title">${icon('target')} ${t('dailyChallenge')}</h2>
          <p><strong id="daily-target"></strong></p>
          <p>${t('dailyCopy')}</p>
        </section>
      </div>
      <div class="hero-drawing panel">
        <div class="drawing-header"><span>${icon('layers')} ${t('buildingSection')}</span><span>${levelNumber(0)}</span></div>
        ${sceneMarkup(levels[0], catalog.byScene.get(levels[0].id), language, true)}
        <div class="drawing-footer"><span><span class="status-dot"></span> ${levelTitle(levels[0])}</span><span>${padLevel(1)} / ${padLevel(levels.length)}</span></div>
      </div>
    </section>
    <aside class="brief panel"><span class="tile-icon">${icon('info')}</span><div><h2>${t('fieldBriefing')}</h2><p>${t('radonBriefing')}</p></div><div class="reference"><strong>${t('referenceValue')} <small>${t('referenceUnit')}</small></strong><span>${t('referenceLabel')}</span></div></aside>
    <section class="training"><div class="section-heading"><span class="eyebrow">${t('missionRoute')}</span><h2>${t('trainingSites')}</h2></div><div class="level-grid">${levelCards(player)}</div></section>
  </div>`;
}

function briefingScreen() {
  const level = currentLevel();
  return `${heading(levelPhase('briefingPhase'), levelTitle(level), t('levelDesc_' + level.id))}
    <section class="panel site-file">
      <h2>${t('siteFile')}</h2>
      ${factLine(['K1'])}
      ${factLine([levelFacts[level.id].briefing])}
      <div class="actions">${action('start-hunt', t('startHunt'), 'primary', 'arrow')}<span>${t('briefingTimer', { seconds: huntSeconds })}</span></div>
    </section>`;
}

function huntScreen() {
  const level = currentLevel();
  const challenge = catalog.byId.get(hunt.challengeId);
  return `${heading(levelPhase('huntPhase'), levelTitle(level), t('huntCopy'))}
    <div class="hud panel">
      <div class="hud-stat">${icon('clock')}<div><span>${t('timeLeft')}</span><strong id="hunt-time"></strong></div></div>
      <div class="hud-stat">${icon('zap')}<div><span>${t('huntPoints')}</span><strong id="hunt-points"></strong></div></div>
      <div class="hud-stat"><div><span>${t('lives')}</span><strong id="hunt-lives" class="hearts" role="img"></strong></div></div>
      <div class="hud-progress"><label for="hunt-progress">${t('hazardsFound')} <strong id="hunt-count"></strong></label><progress id="hunt-progress" max="${hunt.hazards.length}"></progress></div>
      <div id="hunt-stop">${action('end-hunt', t('endHunt'))}</div>
    </div>
    <div class="hunt-layout">
      <section class="panel stage"><div class="drawing-header"><span>${icon('layers')} ${t('siteSection')}</span><span>${t('objectCount', { count: catalog.byScene.get(level.id).length })}</span></div>
        <div class="ranger">
          <div class="ranger-avatar" aria-hidden="true"><span class="ranger-helmet"></span><span class="ranger-face"></span><span class="ranger-jacket"></span></div>
          <div class="ranger-balloon"><strong>${t('ranger')}</strong><p id="ranger-tip" aria-live="polite">${t('rangerWaiting')}</p>
            ${challenge?.scene === level.id ? `<p class="hunt-daily-target">${t('huntDailyTarget', { hazard: escape(challenge.label) })}</p>` : ''}
          </div>
        </div>
        <div class="scene-scroll">${sceneMarkup(level, catalog.byScene.get(level.id), language)}</div>
        <div class="drawing-footer"><span><span class="status-dot"></span> ${t('inspectPrompt')}</span><span class="scroll-hint">${t('swipe')}</span></div>
      </section>
      <aside class="panel feedback-panel"><h2>${t('inspectionNotes')}</h2><p id="hunt-end" role="status" hidden></p><div id="hunt-feedback" aria-live="polite"></div><div id="hunt-next" hidden>${action('fix', t(hunt.found.length ? 'continueFix' : 'seeResults'), 'primary', 'arrow')}</div></aside>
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
  if (huntSeconds - hunt.secondsLeft >= hintAfterSeconds) {
    const hint = t('ranger_' + currentLevel().id);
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
  lives.setAttribute('aria-label', t('livesLeft', { count: hunt.lives, total: huntLives }));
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
  const item = catalog.byId.get(hunt.feedback?.id);
  if (feedback.dataset.item !== (item?.id ?? '')) {
    feedback.dataset.item = item?.id ?? '';
    const facts = item?.isHazard && hazardFacts[item.id];
    feedback.innerHTML = item ? `<div class="note ${item.isHazard ? 'positive' : 'negative'}">
      <span class="eyebrow">${item.isHazard ? icon('check') + ' ' + t(item.id === hunt.challengeId ? 'challengeFound' : 'hazardFound', { points: pointsForHazard(hunt, item) }) : icon('close') + ' ' + t('decoy')}</span>
      <h3>${escape(item.label)}</h3><p>${escape(item.explanation)}</p>
      ${facts ? factLine(facts, t('whyItMatters')) : ''}</div>`
      : `<div class="empty-note">${icon('target')}<p>${t('inspectionEmpty')}</p></div>`;
  }
  if (hunt.endReason) {
    const end = document.querySelector('#hunt-end');
    end.hidden = false;
    end.textContent = t('huntEnd_' + hunt.endReason);
    const next = document.querySelector('#hunt-next');
    next.hidden = false;
    const button = next.querySelector('button');
    button.firstChild.textContent = t(hunt.found.length ? 'continueFix' : 'seeResults');
    const stop = document.querySelector('#hunt-stop');
    const focused = document.activeElement;
    if (stop.contains(focused) || focused?.matches('.scene-object[role="button"]')) button.focus();
    stop.hidden = true;
  }
}

function openLevel(index) {
  clearInterval(timer);
  levelIndex = index;
  phase = 'briefing';
  render(true);
}

function beginHunt() {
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
}

function advanceToFix() {
  clearInterval(timer);
  questions = makeQuestions(hunt.found.map(({ id }) => catalog.byId.get(id)), catalog.mitigations);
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
  const item = catalog.byId.get(question.itemId);
  const answered = answer !== undefined;
  const correctAnswer = question.options[answer]?.correct;
  return `${heading(levelPhase('fixPhase'), t('chooseFix'), levelTitle(currentLevel()))}
    <section class="panel fix-panel">
      <div class="fix-top"><span class="eyebrow">${t('fixCount', { index: hunt.questionIndex + 1, total: questions.length })}</span><span>${icon('zap')} ${t('fixPoints')}</span></div>
      <progress aria-label="${t('fixProgress')}" max="${questions.length}" value="${hunt.questionIndex + Number(answered)}"></progress>
      <h2 tabindex="-1" id="fix-question">${escape(item.label)}</h2><p>${escape(item.explanation)}</p>
      <div class="options">${question.options.map((option, index) => {
        const { correct } = option;
        const chosen = index === answer;
        const state = answered ? correct ? ' correct' : chosen ? ' incorrect' : '' : '';
        const label = option.key ? t(option.key) : catalog.byId.get(option.id)[option.field];
        return `<button class="option${state}" data-option="${index}"${answered ? ' disabled' : ''}><span class="option-letter">${t('optionLetters')[index]}</span><span>${escape(label)}</span>${state ? icon(correct ? 'check' : 'close') : ''}</button>`;
      }).join('')}</div>
      ${answered ? `<div class="fix-feedback ${correctAnswer ? 'positive' : 'negative'}" role="status">${correctAnswer ? t('fixCorrect') : t('fixIncorrect', { mitigation: escape(item.mitigation) })}</div>
        ${correctAnswer ? factLine(passiveFixes.has(item.id) ? ['K16', 'K13'] : ['K13']) : ''}
        <div class="actions">${action('next-fix', t(hunt.questionIndex + 1 === questions.length ? 'seeResults' : 'nextFix'), 'primary', 'arrow')}</div>` : ''}
    </section>`;
}

function finishLevel() {
  result = getResult(hunt, levelIndex);
  const mission = player.mission;
  mission.stars[levelIndex] = Math.max(mission.stars[levelIndex], result.stars);
  player.stars[levelIndex] = Math.max(player.stars[levelIndex], result.stars);
  if (result.passed) {
    player.unlocked = Math.max(player.unlocked, Math.min(levels.length, levelIndex + 2));
    mission.next = Math.max(mission.next, levelIndex + 1);
  }
  if (mission.stars.every(star => star === 3)) result.earned.push('zero');
  result.newBadges = badges.filter(badge => result.earned.includes(badge.id) && !player.badges.includes(badge.id));
  player.badges.push(...result.newBadges.map(badge => badge.id));

  mission.complete = mission.next === levels.length;
  recordScore();
  phase = 'result';
  render(true);
}

function recordScore() {
  const mission = player.mission;
  mission.scores[levelIndex] = Math.max(mission.scores[levelIndex], result.score);
  player.scores[levelIndex] = Math.max(player.scores[levelIndex], result.score);
  if (mission.complete) {
    saveLeaderboardEntry(data, player.name, mission.scores.reduce((total, points) => total + points, 0));
  }
  persist();
}

function rulesCard(rules) {
  const answered = hunt.rulesAnswer !== null;
  return `<section class="rules-card" aria-labelledby="rules-title">
    <h2 id="rules-title">${t('knowRules')}</h2>
    <p class="rules-optional">${t('rulesOptional', { points: rulesBonus })}</p>
    <p>${t(rules.statement)}</p>
    ${answered ? `<p id="rules-feedback" class="fix-feedback ${hunt.rulesAnswer ? 'positive' : 'negative'}" tabindex="-1">
      ${t(hunt.rulesAnswer ? 'rulesCorrect' : 'rulesIncorrect', { points: result.rulesBonus })}</p>
      ${factLine([rules.explanation])}`
      : `<div class="actions"><button class="button secondary" data-rules="true">${t('rulesTrue')}</button>
        <button class="button secondary" data-rules="false">${t('rulesFalse')}</button></div>`}
  </section>`;
}

function resultScreen() {
  const level = currentLevel();
  const rules = levelFacts[level.id];
  const canAdvance = player.mission.next > levelIndex;
  const isLastLevel = levelIndex === levels.length - 1;
  const finished = canAdvance && isLastLevel;
  const status = t(finished ? 'missionComplete' : result.passed ? 'levelComplete' : 'levelFinished');
  const next = canAdvance
    ? finished ? `<a href="#leaderboard" class="button primary">${t('leaderboard')}${icon('arrow')}</a>`
      : action('next-level', t('nextLevel'), 'primary', 'arrow')
    : action('retry', t('retryLevel'), 'primary', 'arrow');
  const total = player.mission.scores.reduce((sum, score) => sum + score, 0);
  const summary = finished ? t('totalScore', { score: number.format(total) })
    : canAdvance ? t('nextUnlocked')
    : t(isLastLevel ? 'completeMissionHint' : 'unlockHint', { count: result.requiredHazards });
  return `${heading(levelPhase('results'), status, levelTitle(level))}
    <section class="panel result-panel">
      <div class="celebration">${stars(result.stars)}</div>
      <div class="metrics">
        <div><span>${t('hazardsFound')}</span><strong>${hunt.found.length} / ${hunt.hazards.length}</strong></div>
        <div><span>${t('correctFixes')}</span><strong>${hunt.fixesCorrect} / ${hunt.found.length}</strong></div>
        <div><span>${t('timeBonus')}</span><strong>+${result.timeBonus}</strong></div>
        <div><span>${t('levelScore')}</span><strong>${number.format(result.score)}</strong></div>
      </div>
      <p>${summary}</p>
      ${rules.result ? factLine([rules.result]) : ''}
      ${rulesCard(rules)}
      <div class="actions">${next}${canAdvance ? action('retry', t('retryLevel')) : ''}${action('home', t('missionOverview'), 'text-button')}</div>
    </section>
    <div class="result-details">
      <section class="panel detail-panel"><h2>${t('missedHazards')}</h2>${result.missed.length ? `<ul class="review-list">${result.missed.map(({ id }) => {
        const item = catalog.byId.get(id);
        return `<li><strong>${escape(item.label)}</strong><p>${escape(item.explanation)}</p></li>`;
      }).join('')}</ul>` : `<p>${t('noneMissed')}</p>`}</section>
      <section class="panel detail-panel"><h2>${t('newBadges')}</h2>${result.newBadges.length ? result.newBadges.map(badge => `<div class="new-badge"><span class="tile-icon">${icon(badge.icon)}</span><div><strong>${t('badge_' + badge.id)}</strong><p>${t('badgeDesc_' + badge.id)}</p></div></div>`).join('') : `<p>${t('noNewBadges')}</p>`}</section>
    </div>`;
}

function leaderboardScreen() {
  return `${heading(t('fieldTraining'), t('leaderboard'), t('leaderboardCopy'))}
    <section class="panel leaderboard">
      ${data.leaderboard.length ? `<table><thead><tr><th scope="col">${t('rank')}</th><th scope="col">${t('player')}</th><th scope="col">${t('score')}</th><th scope="col">${t('date')}</th></tr></thead><tbody>
      ${data.leaderboard.map((entry, index) => `<tr><td>${index + 1}</td><th scope="row">${escape(entry.name)}</th><td>${number.format(entry.score)}</td><td><time datetime="${escape(entry.date)}">${date.format(new Date(entry.date))}</time></td></tr>`).join('')}</tbody></table>`
        : `<div class="empty-state"><span class="tile-icon">${icon('trophy')}</span><h2>${t('noScores')}</h2><p>${t('firstScore')}</p><a class="button primary" href="#mission">${t('mission')}${icon('arrow')}</a></div>`}
    </section>`;
}

function profileScreen() {
  return `${heading(t('fieldTraining'), t('playerProfile'), player ? t('profilePlayer', { name: escape(player.name) }) : t('profileEmpty'))}
    <div class="section-heading"><h2>${t('badges')}</h2><span>${t('badgesEarned', { count: player?.badges.length ?? 0, total: badges.length })}</span></div>
    <div class="badge-grid">${badges.map(badge => {
      const earned = player?.badges.includes(badge.id);
      return `<article class="panel badge-card"><span class="tile-icon${earned ? ' earned' : ''}">${icon(badge.icon)}</span><div><h3>${t('badge_' + badge.id)}</h3><p>${t('badgeDesc_' + badge.id)}</p></div><span class="level-state ${earned ? '' : 'locked'}">${icon(earned ? 'check' : 'lock')}${t(earned ? 'earned' : 'locked')}</span></article>`;
    }).join('')}</div>
    <div class="section-heading profile-levels"><h2>${t('siteProgress')}</h2></div><div class="level-grid">${levelCards(player)}</div>`;
}

function sourcesScreen() {
  return `${heading(t('sources'), t('sourcesHeading'))}
    <div class="sources-layout">
      <section class="panel detail-panel"><h2>${t('sourceFacts')}</h2>
        ${sourcePageFacts.map(id => factLine([id])).join('')}
      </section>
      <section class="panel detail-panel">
        ${Object.entries(sourceGroups).map(([group, ids]) => `<h2>${t('source_' + group)}</h2>
          <ul class="source-list">${ids.map(id => `<li>${sourceLink(id)}</li>`).join('')}</ul>`).join('')}
      </section>
    </div>`;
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
  else if (route === 'sources') app.innerHTML = sourcesScreen();
  else {
    app.innerHTML = { start: startScreen, briefing: briefingScreen, hunt: huntScreen, fix: fixScreen, result: resultScreen }[phase]();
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
  const nickname = field.value.slice(0, maxNicknameLength).trim();
  if (!nickname) {
    field.setCustomValidity(t('nicknameRequired'));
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
  event.target.form.querySelector('button').firstChild.textContent = missionActionLabel(nicknameDraft);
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
    if (question.options[answer].correct) hunt.fixesCorrect++;
    render();
    app.querySelector('[data-action="next-fix"]').focus();
    return;
  }
  const rulesOption = event.target.closest('[data-rules]');
  if (rulesOption && phase === 'result') {
    const { correct } = levelFacts[currentLevel().id];
    if (answerRules(hunt, rulesOption.dataset.rules === 'true', correct)) {
      if (hunt.rulesAnswer) {
        const { score, rulesBonus: bonus } = getResult(hunt, levelIndex);
        result.score = score;
        result.rulesBonus = bonus;
        recordScore();
      }
      render();
      app.querySelector('#rules-feedback').focus();
    }
    return;
  }
  switch (event.target.closest('[data-action]')?.dataset.action) {
    case 'instructions':
      dialog.showModal();
      break;
    case 'start-hunt':
      if (phase === 'briefing') beginHunt();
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

function renderChrome() {
  document.documentElement.lang = language;
  document.title = t('gameTitle');
  number = new Intl.NumberFormat(language);
  date = new Intl.DateTimeFormat(language === 'et' ? 'et-EE' : 'en-GB', { dateStyle: 'medium' });
  document.querySelectorAll('[data-i18n]').forEach(node => { node.textContent = t(node.dataset.i18n, { points: rulesBonus }); });
  document.querySelectorAll('[data-i18n-html]').forEach(node => { node.innerHTML = t(node.dataset.i18nHtml); });
  document.querySelectorAll('[data-i18n-label]').forEach(node => { node.setAttribute('aria-label', t(node.dataset.i18nLabel)); });
  document.querySelectorAll('[data-i18n-alt]').forEach(node => { node.alt = t(node.dataset.i18nAlt); });
  languageButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.language === language)));
  renderSaveStatus();
}

async function loadCatalog(choice) {
  if (!catalogs.has(choice)) {
    const loaded = await loadHazards(choice);
    levels.forEach(level => sceneMarkup(level, loaded.byScene.get(level.id), choice));
    catalogs.set(choice, loaded);
  }
  return catalogs.get(choice);
}

async function chooseLanguage(next) {
  const request = ++languageRequest;
  languageStatus.textContent = '';
  languageStatus.removeAttribute('lang');
  if (catalog && next === language) {
    saveLanguage(next);
    return;
  }
  if (!catalog) {
    language = next;
    renderChrome();
    app.innerHTML = `<p role="status">${t('loading')}</p>`;
  }
  let choice = next;
  let loaded;
  try {
    loaded = await loadCatalog(next);
  } catch (error) {
    if (request !== languageRequest) return;
    if (catalog) {
      languageStatus.textContent = t('switchFailed');
      return;
    }

    choice = next === 'en' ? 'et' : 'en';
    try {
      loaded = await loadCatalog(choice);
    } catch {
      if (request === languageRequest) {
        app.innerHTML = `${heading(t('setup'), t('dataUnavailable'))}
          <p role="alert">${escape(error.message)} ${t('dataHelp')}</p>`;
      }
      return;
    }
  }
  if (request !== languageRequest) return;

  const pan = app.querySelector('.scene-scroll')?.scrollLeft;
  language = choice;
  catalog = loaded;
  if (choice === next) {
    saveLanguage(choice);
  } else {
    languageStatus.lang = next;
    languageStatus.textContent = translate(next, 'languageFallback');
  }
  renderChrome();
  render();
  const scene = app.querySelector('.scene-scroll');
  if (scene && pan !== undefined) scene.scrollLeft = pan;
}

languageButtons.forEach(button => {
  button.addEventListener('click', () => chooseLanguage(button.dataset.language));
});
chooseLanguage(language);
