// Survey contracts: optional exploration orders the shepherd works
// alongside the harvest. Five contracts queue in order — chart the
// relic, purify ICE in the vent plume, chart the wreck, salvage its
// pod, mine the spire twice — and each pays bonus cargo the moment
// its work is done. Progress counts whenever the work happens, so a
// contract can complete out of order; the active contract is simply
// the first one still open, and the chip strip always shows the last
// one earned, the one in hand and the one waiting next.
import { pushLog, showBanner } from './state.js';
import { playTone } from './audio.js';

// `event` is the world happening the contract counts; `chip` is the
// short name the log panel's chip strip has room for.
export const SURVEYS = [
  { key: 'chart-relic', label: 'CHART RELIC', chip: 'RELIC', need: 1, bonus: 6, event: 'chart:relic' },
  { key: 'vent-ice', label: 'VENT ICE', chip: 'VENT ICE', need: 1, bonus: 4, event: 'ventBoost' },
  { key: 'chart-wreck', label: 'CHART WRECK', chip: 'WRECK', need: 1, bonus: 5, event: 'chart:wreck' },
  { key: 'salvage-wreck', label: 'WRECK POD', chip: 'POD', need: 1, bonus: 5, event: 'salvage' },
  { key: 'mine-spire', label: 'MINE SPIRE', chip: 'SPIRE', need: 2, bonus: 8, event: 'mine' },
];

export function surveyByKey(key) {
  return SURVEYS.find((s) => s.key === key) || null;
}

export function surveyDone(state, key) {
  return state.surveys.done.includes(key);
}

export function surveyProgressOf(state, key) {
  return state.surveys.progress[key] || 0;
}

// The contract in hand: the first one not yet earned, or null when
// the whole queue is filed.
export function activeSurvey(state) {
  return SURVEYS.find((s) => !surveyDone(state, s.key)) || null;
}

export function surveysDoneCount(state) {
  return state.surveys.done.length;
}

// Every bonus the exploration layers have paid: contracts + sectors.
export function explorationBonus(state) {
  return state.surveys.bonus + state.sectorBonus;
}

// The three chips the log panel shows: the last contract earned, the
// one in hand and the next one waiting — sliding along the queue as
// contracts land, so the strip always reads done → active → next.
export function surveyChips(state) {
  const active = activeSurvey(state);
  const chips = [];
  if (!active) {
    return SURVEYS.slice(-3).map((s) => ({ survey: s, status: 'done' }));
  }
  const doneKeys = state.surveys.done;
  if (doneKeys.length) {
    chips.push({ survey: surveyByKey(doneKeys[doneKeys.length - 1]), status: 'done' });
  }
  chips.push({ survey: active, status: 'active' });
  const after = SURVEYS.slice(SURVEYS.indexOf(active) + 1).filter((s) => !surveyDone(state, s.key));
  for (const s of after) {
    if (chips.length >= 3) break;
    chips.push({ survey: s, status: 'next' });
  }
  return chips;
}

// A world event lands: every open contract counting it ticks up, and
// a contract whose need is met pays its bonus cargo on the spot —
// log line, banner headline, a pop where the work happened and a
// flash on its chip. Returns the surveys completed by this event.
export function onSurveyEvent(state, event, x = state.tug.x, y = state.tug.y) {
  if (state.mode !== 'play') return [];
  const completed = [];
  for (const survey of SURVEYS) {
    if (survey.event !== event || surveyDone(state, survey.key)) continue;
    state.surveys.progress[survey.key] = surveyProgressOf(state, survey.key) + 1;
    if (state.surveys.progress[survey.key] < survey.need) continue;
    state.surveys.done.push(survey.key);
    state.surveys.bonus += survey.bonus;
    state.cargo += survey.bonus;
    state.surveyFlash = { key: survey.key, ttl: 2.4 };
    completed.push(survey);
    pushLog(state, `SURVEY — ${survey.label} complete +${survey.bonus} cargo`);
    showBanner(state, `SURVEY COMPLETE — ${survey.label} +${survey.bonus} CARGO`, 3);
    state.pops.push({ x, y: y - 34, text: `+${survey.bonus} SURVEY`, ttl: 1.8, color: '#9fe8c9' });
    playTone(659, 0.13, 'triangle', 0.06);
    playTone(988, 0.17, 'triangle', 0.05);
    playTone(1319, 0.2, 'triangle', 0.04);
  }
  return completed;
}
