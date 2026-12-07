// Kapitelverwaltung: führt Story-Daten aller Kapitel zusammen und leitet die Missionslogik an das aktive Kapitel weiter.
import * as s1 from './ch1/story.js';
import * as s2 from './ch2/story.js';
import * as s3 from './ch3/story.js';
import * as s4 from './ch4/story.js';
import { Mission } from './ch1/mission.js';
import { Mission2 } from './ch2/mission.js';
import { Mission3 } from './ch3/mission.js';
import { Mission4 } from './ch4/mission.js';

export const CHAPTERS = [
  { ...s1.CHAPTER, intro: s1.INTRO_CARDS, playable: true },
  { ...s2.CHAPTER, intro: s2.INTRO_CARDS, playable: true },
  { ...s3.CHAPTER, intro: s3.INTRO_CARDS, playable: true },
  { ...s4.CHAPTER, intro: s4.INTRO_CARDS, playable: true },
];

const STORIES = [s1, s2, s3, s4];
export const SPEAKERS = { ...s1.SPEAKERS, ...s2.SPEAKERS, ...s3.SPEAKERS, ...s4.SPEAKERS };
export const INTRO_CARDS = s1.INTRO_CARDS;
export const DIALOGUES = Object.assign({}, ...STORIES.map((S) => S.DIALOGUES));
export const NOTES = Object.assign({}, ...STORIES.map((S) => S.NOTES));
export const SCANS = Object.assign({}, ...STORIES.map((S) => S.SCANS));
export const ITEMS = Object.assign({}, ...STORIES.map((S) => S.ITEMS));
/** Terminals aller Kapitel; spätere Kapitel hängen Einträge an frühere Terminals an (TERMINAL_EXTRA, mit minCh). */
export const TERMINALS = Object.assign({}, ...STORIES.map((S) => S.TERMINALS));
for (const S of STORIES) for (const [k, extra] of Object.entries(S.TERMINAL_EXTRA || {})) TERMINALS[k] = { ...TERMINALS[k], entries: [...TERMINALS[k].entries, ...extra] };
export const { TENDENCIES, ROADMAP } = s2;
/** Alle Entscheidungen, jeweils mit dem Kapitel, in dem sie fallen. */
export const DECISIONS = Object.fromEntries([[2, s2.DECISIONS], [3, s3.DECISIONS], [4, s4.DECISIONS]].flatMap(([no, D]) => Object.entries(D).map(([k, d]) => [k, { ...d, chapter: no }])));

const logIdsOf = (S) => {
  const ids = [];
  for (const t of Object.values(S.TERMINALS)) for (const e of t.entries) if (e.log) ids.push(e.id);
  for (const list of Object.values(S.TERMINAL_EXTRA || {})) for (const e of list) if (e.log) ids.push(e.id);
  for (const [k, n] of Object.entries(S.NOTES)) if (n.log) ids.push('note_' + k);
  return ids;
};
const BY_CHAPTER = STORIES.map((S) => ({ logs: logIdsOf(S), scans: Object.keys(S.SCANS) }));

/** Alle Log-IDs (ohne Argument) oder die eines Kapitels (1-basiert). */
export function allLogIds(chapter) { return chapter ? BY_CHAPTER[chapter - 1].logs : BY_CHAPTER.flatMap((c) => c.logs); }
export function chapterScans(chapter) { return BY_CHAPTER[chapter - 1].scans; }

export function findLog(id) {
  if (id.startsWith('note_')) {
    const n = NOTES[id.slice(5)];
    return n ? { title: n.title, text: n.text } : null;
  }
  for (const t of Object.values(TERMINALS)) for (const e of t.entries) if (e.id === id) return { title: e.label, text: typeof e.text === 'function' ? '' : e.text };
  return null;
}

/** Getroffene Entscheidungen bis einschließlich Kapitel upTo. */
export function decisionSummary(flags, upTo = 99) {
  return Object.entries(DECISIONS).filter(([k, d]) => d.chapter <= upTo && flags['dec_' + k]).map(([k, d]) => {
    const o = d.options.find((x) => x.id === flags['dec_' + k]);
    return { title: d.title, label: o ? o.label : '', tend: TENDENCIES[flags['dec_' + k]]?.name || '' };
  });
}

/** Vorherrschende Tendenz aus allen bisherigen Entscheidungen. */
export function tendency(flags) {
  const ks = Object.keys(TENDENCIES), n = ks.map((k) => flags['tend_' + k] || 0), max = Math.max(...n);
  if (max === 0) return null;
  const top = ks.filter((k, i) => n[i] === max);
  return top.length === 1 ? { id: top[0], ...TENDENCIES[top[0]] } : { id: 'mixed', name: 'Unentschieden', ending: 'offen' };
}

const CH2_ACTIONS = new Set(['decide1', 'decide2', 'ballast', 'sonar']);
const CH3_ACTIONS = new Set(['decideCrew', 'power', 'radio']);
const CH4_ACTIONS = new Set(['coreShaft', 'pumps', 'rods', 'decideRelay', 'decideCore']);

/** Verteilt Missionsabfragen auf das aktive Kapitel (flags.chapter). */
export class Missions {
  constructor(game) {
    this.game = game;
    this.m1 = new Mission(game);
    this.m2 = new Mission2(game);
    this.m3 = new Mission3(game);
    this.m4 = new Mission4(game);
    this.state = { title: '', tasks: [], marker: null };
  }
  get chapter() { return this.game.flags.chapter || 1; }
  get cur() { const c = this.chapter; return c >= 4 ? this.m4 : c >= 3 ? this.m3 : c >= 2 ? this.m2 : this.m1; }
  set lastTitle(v) { for (const m of [this.m1, this.m2, this.m3, this.m4]) m.lastTitle = v; }
  get lastTitle() { return this.cur.lastTitle; }
  evaluate() { this.state = this.cur.evaluate(); return this.state; }
  fragments() { return this.m1.fragments(); }
  dynamicText(id) { return this.m4.dynamicText(id) || this.m3.dynamicText(id) || this.m2.dynamicText(id) || this.m1.dynamicText(id); }
  actionEnabled(id) {
    if (CH4_ACTIONS.has(id)) return this.m4.actionEnabled(id);
    if (CH3_ACTIONS.has(id)) return this.m3.actionEnabled(id);
    return CH2_ACTIONS.has(id) ? this.m2.actionEnabled(id) : this.m1.actionEnabled(id);
  }
}
