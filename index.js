// Double Text — messenger-style chat for SillyTavern.
// Send several short messages, get one reply split into bubbles.
import { STRINGS } from './i18n.js';

const MODULE = 'double_text';
const VERSION = '0.1.43';
const GROUPS_KEY = 'double_text_groups_v1';
const PROMPT_KEY = 'double_text_instruction';
const PENDING_KEY = 'double_text_pending_v1';
const SETTINGS_VERSION = 4;

const DEFAULT_PROMPTS = {
    talk: '[Chat-style reply: answer as {{char}} in short, natural chat messages. Put each message in its own paragraph, separated by a blank line. Let the moment decide how many messages and how long: a light reaction can be a single word or one line, and several messages are for when {{char}} has more to say. React to what {{user}} said, not to how long it was. Write only what {{char}} says: no narration, no actions. Keep the current scene and situation as they are.]',
    action: '[Chat-style reply: answer as {{char}} in short, natural chat messages. Put each message in its own paragraph, separated by a blank line. Let the moment decide how many messages and how long: a light reaction can be a single word or one line, and several messages are for when {{char}} has more to say. React to what {{user}} said, not to how long it was. Write mostly what {{char}} says. You may add at most one very short action of {{char}} as its own paragraph, wrapped in *asterisks*. No other narration. Keep the current scene and situation as they are.]',
};
// Defaults of 0.1.2–0.1.9. Untouched copies are moved to the new wording.
const V3_PROMPTS = {
    talk: '[Chat-style reply: answer as {{char}} in short, natural lines, like a messenger chat. Put each line in its own paragraph, separated by a blank line. Usually 1 to 4 lines. Write only what {{char}} says: no narration, no actions. Keep the current scene and situation as they are.]',
    action: '[Chat-style reply: answer as {{char}} in short, natural lines, like a messenger chat. Put each line in its own paragraph, separated by a blank line. Usually 1 to 4 lines. Write mostly what {{char}} says. You may add at most one very short action of {{char}} as its own paragraph, wrapped in *asterisks*. No other narration. Keep the current scene and situation as they are.]',
};
// Defaults of 0.1.0–0.1.1. Untouched copies are moved to the new wording.
const OLD_PROMPTS = {
    talk: '[Messenger chat: {{char}} and {{user}} are texting each other on a messaging app right now. Reply as {{char}} with short, natural text messages. Put each message in its own paragraph, separated by a blank line. Usually send 1 to 4 messages. Write only what {{char}} types: no narration, no actions, no descriptions.]',
    action: '[Messenger chat: {{char}} and {{user}} are texting each other on a messaging app right now. Reply as {{char}} with short, natural text messages. Put each message in its own paragraph, separated by a blank line. Usually send 1 to 4 messages. You may add at most one very short action as its own paragraph, wrapped in *asterisks*. No other narration.]',
};
const TEXTING_LINE = '[Situation: {{user}} and {{char}} are exchanging short text messages, using whatever way of messaging at a distance exists in this story\'s world: a phone if the world has phones, otherwise something that fits the world. Do not change the world\'s level of technology to make this work. Where the two of them are stays as the story says. If they happen to be together, {{char}} takes that in their own way, in character: going along with it, mentioning it lightly, teasing, or anything else that fits. Vary it and do not keep repeating the same reaction.]';
// Added now and then (not every turn) so a reply can sometimes be a single line. The AI still decides.
const SHORT_HINT = '[This time a short reply may fit well: a single word or one line can be enough. If {{char}} clearly has more to say, ignore this.]';
const SHORT_HINT_RATE = 1 / 3;

// Texting only, and only on replies Double Text starts by itself: the story may leave a message unanswered.
const NO_REPLY_LINE = '[Only in texting: if the story gives {{char}} a real reason not to answer right now, {{char}} may leave the messages unanswered this time. Then write nothing but [read] if {{char}} saw them and chose not to reply, or nothing but [unread] if {{char}} has not seen them yet. This should be rare; most of the time {{char}} replies.]';
const NO_REPLY_RE = /^\*?\s*\[\s*(read|unread|읽음|안\s*읽음)\s*\]\s*\*?$/i;

// "A text came" (off by default): only while neither mode is on. Judging rule only, no examples.
const ALERT_LINE = '[Only if, in the story right now, {{char}} actually sends {{user}} a text message (or this world\'s way of messaging at a distance), end the reply with one last line that is only [text start]. Do not create such a moment for this; most replies have no such line.]';
const ALERT_RE = /\[\s*text\s*start\s*\]/i;
const ALERT_LINE_RE = /^[\s*_~`>]*\[\s*text\s*start\s*\][\s*_~`.]*$/i;

// Text-first: after a quiet while in texting, the character writes first (judgement only, no sample lines).
const FIRST_LINE = '[{{user}} has sent nothing for about {mins} minutes since {{char}}\'s last message. Now {{char}} texts {{user}} first, on their own, in character. Whether to mention the silence, and how, is up to {{char}}.]';
const FIRST_READ = '[Before that, {{char}} had read {{user}}\'s messages and left them unanswered. This text comes after that, and {{char}} knows it.]';
const FIRST_UNREAD = '[Before that, {{char}} had not read {{user}}\'s messages yet. Now {{char}} reads them and texts.]';
// A second or third text-first in a row, still without an answer.
const FIRST_AGAIN = '[{{char}} already texted {{user}} first {n} time(s) since {{user}}\'s last message, and {{user}} has not answered yet.]';
const FIRST_FASTER = '[{{char}} is texting again sooner than last time: the texts are coming closer together.]';
const FIRST_SLOWER = '[{{char}} waited longer this time than last time before texting again.]';
// 0.1.37: a text-first taken from the "they texted you" note after a long gap tells the real time that passed;
// "something new" texts start a new topic instead of picking up the last one.
const FIRST_LATE_LINE = '[{{user}} has sent nothing for {time} since {{char}}\'s last message: that much real time has passed. Now {{char}} texts {{user}} first, on their own, in character. Whether and how to mention the time that passed is up to {{char}}.]';
const FIRST_NEW_LINE = '[This text does not pick up what they were last talking about. {{char}} brings up something new of their own: something from their day, something they saw, did or thought of, or something they want to share or ask. It fits where {{char}} is and what {{char}} is doing in the story.]';
const FIRST_FRESH_LINE = '[Do not open this text the same way as {{char}}\'s earlier texts.]';
// 0.1.38 real-time chats (texting only): the story moves with the real clock. Weekday and time only, never the year
// (the story's year or world may differ). A gap is told only when it is long enough to matter.
const REALTIME_LINE = '[In this chat, the story moves with real time: for {{user}} and {{char}}, it is now {now}. {{char}} lives at this time of day and day of the week, and brings it up only where it fits.]';
const REALTIME_GAP_LINE = '[{{user}}\'s message came {time} after the message before it: that much real time passed in between.]';
const REALTIME_GAP_MIN = 30;
const FIRST_LATE_SLACK_MS = 5 * 60000; // a wait that ended this much later than planned (phone asleep) asks instead
const GAP_STEPS = [0, 30, 60, 180];
const FIRST_COUNT_MAX = 3;
const FIRST_MIN = 1;
const FIRST_MAX = 180;
const FIRST_RETRY_MS = 15000;

// Messages lined up during a reply cross it: they were written before the reply was read (judgement only, no sample lines).
const CROSSED_LINE = '[{{user}}\'s first {n} message(s) after {{char}}\'s last reply were typed while that reply was still coming in, before {{user}} had read it. They may answer something said earlier, not {{char}}\'s last messages. {{char}} takes this into account in their own way, only where it matters.]';

// Reply length. Presets often set word counts for roleplay prose; those do not fit text messages.
const LENGTH_FREE_LINE = '[Word counts or length targets given elsewhere for roleplay prose do not apply to these messages.]';
const LENGTH_SHORT_LINE = '[Keep it short, like real messaging: at most 3 short messages, and often just 1 or 2. Vary the number from reply to reply.]';

const NO_INFO_LINE = '[Do not add status blocks, info panels, or any other extra sections. Only the text messages.]';

// Emoji reactions (0.1.40). Mine are kept on the message (extra.double_text.re, per swipe for replies);
// the character's come from a [react: …] mark in its reply's own text and are never saved separately.
const REACTS = ['❤️', '😂', '😮', '😢', '😡', '👍'];
// Only one mark at the very start of a reply counts (the same words quoted later in the text are just text).
const REACT_START_RE = /^[\s*_~>]*(?:<(?!\/?(?:pre|code)\b)[^>]+>\s*)*[\s*_~]*\[\s*react\s*:\s*([^\]\n]{1,16}?)\s*\]/i; // not inside code
const REACT_TEXT_RE = /^\s*\[\s*react\s*:\s*([^\]\n]{1,16}?)\s*\]/i;
const REACT_EMOJI_RE = /^[^\p{L}\p{N}\s]{1,12}$/u;
const REACT_KEEP = 40; // characters of the bubble (as shown) kept with my reaction, to tell the AI which one
const REACT_LINES = {
    some: '[Like in a messaging app, {{char}} can react to {{user}}\'s last message with a single emoji. To do so, begin the reply with [react: X], where X is that one emoji, then write the reply as usual. Do this only now and then, when {{char}} would really react; most replies have no reaction.]',
    often: '[Like in a messaging app, {{char}} can react to {{user}}\'s last message with a single emoji. To do so, begin the reply with [react: X], where X is that one emoji, then write the reply as usual. {{char}} reacts fairly often, whenever a reaction comes naturally, but not to every message.]',
};
const REACTED_LINE = '[Before this, {{user}} reacted to {{char}}\'s earlier texts: {list}. {{char}} may notice this in their own way, only where it matters.]';

const DEFAULTS = {
    v: SETTINGS_VERSION,
    lang: 'auto',
    replyMode: 'auto',
    waitSec: 8,
    pace: 'normal',
    style: 'talk',
    replyLen: 'short', // short | moment | preset (preset: the preset's own length rules apply)
    switchKind: 'none',
    askNoInfo: false,
    textAlert: false,
    firstText: false,
    firstMin: 5,
    firstMax: 1, // text-first at most this many times in a row without an answer (1–3)
    firstPace: 'same', // wait before the 2nd and 3rd: 'slow' (doubles), 'same', 'fast' (halves)
    firstAvatar: 'show', // a text sent first: 'show' its avatar and name again, or 'hide' (joins the bubbles above)
    firstTag: false,
    firstTopic: 'mix', // what a text sent first is about: 'same' (carry on), 'new' (something new), 'mix'
    firstLate: 'ask', // opening a chat whose quiet time already passed: 'ask' (a note to tap), 'wait' (wait again)
    clock: 'real',
    gapLine: 60, // a "3 hours later" line after a gap of at least this many minutes (0 = off; real time only)
    showMyAvatar: true,
    avatarSpot: 'above',
    tail: true,
    scheme: 'auto',
    plainBg: true,
    hideThinking: true,
    swipeShow: 'tidy',
    panels: 'show',
    reactChar: 'some', // the character's own emoji reactions: 'off', 'some', 'often'
    infoView: 'fold', // info blocks: 'fold' (📋 Info line), 'hide' (a small mark by the time), 'show' (open)
    toggleSpot: 'right',
    queueHintSeen: false,
    preset: '',
    profile: '',
    prompts: { talk: DEFAULT_PROMPTS.talk, action: DEFAULT_PROMPTS.action },
    restore: null,
};

const INLINE_TAGS = new Set(['A', 'ABBR', 'B', 'BDI', 'BDO', 'BR', 'CITE', 'CODE', 'DEL', 'DFN', 'EM', 'FONT', 'I', 'IMG', 'INS', 'KBD', 'MARK', 'Q', 'S', 'SAMP', 'SMALL', 'SPAN', 'STRONG', 'SUB', 'SUP', 'TIME', 'U', 'VAR', 'WBR']);
const PACE_MS = { slow: { base: 1100, per: 45, max: 3200 }, normal: { base: 700, per: 30, max: 2200 }, fast: { base: 350, per: 15, max: 1100 } };

const state = {
    ready: false,
    on: false,
    mode: null, // 'talk' (short chat, scene as it is) or 'text' (texting) while on
    rt: false, // this chat's time is real time (0.1.38; read from the room on opening, kept even while off)
    rtKey: '', // the chat state.rt belongs to: between SillyTavern swapping the chat and CHAT_CHANGED, it is still the old one
    rtGap: null, // real-time chats: minutes between the newest message and the one before (set per generation)
    alertGone: '', // the "a text came" note closed with ✕ (chat|message|swipe), on screen only
    busyToggle: false,
    timer: null,
    timerEnd: 0,
    timerChat: null,
    pendingFire: false,
    ownGen: false,
    sentFlag: false,
    lastGen: { messenger: false, mode: null },
    draft: null,
    queue: [],
    queueChat: null,
    flushing: false,
    reveal: null,
    revealTimer: null,
    scanQueued: false,
    hangQueued: false,
    idleTimer: null,
    bannerTimer: null,
    away: null,
    shortHint: false,
    allowSkip: false,
    paintQueued: false,
    stampMemo: null,
    firstTimer: null, // text-first: waiting in this chat for the quiet time to pass
    firstChat: null,
    firstTarget: null,
    firstEnd: 0, // when the current wait ends (for the bar button)
    firstTick: null,
    firstHold: null, // text-first: a try made no reply here (chat|length|swipe), so wait for the user
    firstGen: null, // {mins, late, topic, nr, n, pace, swipe, keep} while a text-first reply is being made
    firstLate: null, // {key, chat}: the quiet time had already passed when this chat was opened, so the bar asks
    firstLateGone: '', // the spot (firstHoldKey) where typing put the note away: wait as usual there
    crossed: new WeakSet(), // my messages sent from the line-up after a reply (page memory only)
    crossN: 0, // how many of them open the messages this reply answers
    reactAsk: false, // this generation is a reply (not quiet or another extension's), so the character may react
    reacted: '', // my reactions on the replies this reply answers, told to the AI (set per generation)
    picker: null, // {box, bubble, close} while the reaction row is open
    lastTap: null, // {bubble, at}: a touch tap on a bubble, for a double tap
    lastTouch: 0,
    lastTapWasOpen: false,
};

const ctx = () => globalThis.SillyTavern.getContext();

// ---------- settings ----------
function settings() {
    const all = ctx().extensionSettings;
    if (!all[MODULE] || typeof all[MODULE] !== 'object') all[MODULE] = {};
    const s = all[MODULE];
    for (const [k, v] of Object.entries(DEFAULTS)) {
        if (s[k] === undefined) s[k] = (v && typeof v === 'object') ? structuredClone(v) : v;
    }
    if (!s.prompts || typeof s.prompts !== 'object') s.prompts = structuredClone(DEFAULTS.prompts);
    if (typeof s.prompts.talk !== 'string') s.prompts.talk = DEFAULT_PROMPTS.talk;
    if (typeof s.prompts.action !== 'string') s.prompts.action = DEFAULT_PROMPTS.action;
    s.waitSec = Math.min(30, Math.max(3, Number(s.waitSec) || 8));
    s.firstMin = firstMinutes(s.firstMin);
    s.firstMax = Math.min(FIRST_COUNT_MAX, Math.max(1, Math.round(Number(s.firstMax)) || 1));
    if (!['slow', 'same', 'fast'].includes(s.firstPace)) s.firstPace = 'same';
    if (!['show', 'hide'].includes(s.firstAvatar)) s.firstAvatar = 'show';
    if (!['fold', 'hide', 'show'].includes(s.infoView)) s.infoView = 'fold';
    if (!['same', 'new', 'mix'].includes(s.firstTopic)) s.firstTopic = 'mix';
    if (!['ask', 'wait'].includes(s.firstLate)) s.firstLate = 'ask';
    if (!['off', 'some', 'often'].includes(s.reactChar)) s.reactChar = 'some';
    s.gapLine = GAP_STEPS.includes(Number(s.gapLine)) ? Number(s.gapLine) : 60;
    if (!['short', 'moment', 'preset'].includes(s.replyLen)) s.replyLen = 'short';
    // v1 -> v2: preset switching became optional; an unfinished choice falls back to "no change".
    if ((s.v ?? 1) < 2 && s.switchKind === 'preset' && !s.preset) s.switchKind = 'none';
    // v2 -> v3: instructions no longer assume texting (that is now the "Situation" setting).
    if ((s.v ?? 1) < 3) {
        if (s.prompts.talk === OLD_PROMPTS.talk) s.prompts.talk = DEFAULT_PROMPTS.talk;
        if (s.prompts.action === OLD_PROMPTS.action) s.prompts.action = DEFAULT_PROMPTS.action;
    }
    // v3 -> v4: reply length follows the moment instead of "usually 1 to 4".
    if ((s.v ?? 1) < 4) {
        if (s.prompts.talk === V3_PROMPTS.talk) s.prompts.talk = DEFAULT_PROMPTS.talk;
        if (s.prompts.action === V3_PROMPTS.action) s.prompts.action = DEFAULT_PROMPTS.action;
    }
    s.v = SETTINGS_VERSION;
    return s;
}
function save() { ctx().saveSettingsDebounced(); }
function firstMinutes(v) {
    const n = Math.round(Number(v));
    return Number.isFinite(n) ? Math.min(FIRST_MAX, Math.max(FIRST_MIN, n)) : 5;
}

// ---------- language ----------
function lang() {
    const s = settings();
    if (s.lang === 'en' || s.lang === 'ko') return s.lang;
    let loc = '';
    try { loc = String(ctx().getCurrentLocale?.() || localStorage.getItem('language') || ''); } catch { /* ignore */ }
    return loc.toLowerCase().startsWith('ko') ? 'ko' : 'en';
}
function t(key, vars) {
    let str = STRINGS[lang()]?.[key] ?? STRINGS.en[key] ?? key;
    if (vars) for (const [k, v] of Object.entries(vars)) str = str.split(`{${k}}`).join(String(v));
    return str;
}
function toast(kind, key, vars) {
    try { globalThis.toastr?.[kind]?.(t(key, vars), 'Double Text'); } catch { /* ignore */ }
}

// ---------- small helpers ----------
// Bar icons are inline SVG (some themes replace the icon font, which turned the gear into a box).
const SVG_CHAT = '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1.1-4.4A8 8 0 1 1 21 12z"/></svg>';
const SVG_GEAR = '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>';
const SVG_NOTE = '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4h6v3H9z"/><path d="M9 12h6M9 16h4"/></svg>';
const SVG_CLOCK = '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2"/><path d="M5 4 3 6M19 4l2 2"/></svg>';
const SVG_SMILE = '<svg viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8.5 14.5c1 1.3 2.2 2 3.5 2s2.5-.7 3.5-2"/><path d="M9 9.5h.01M15 9.5h.01"/></svg>';
function svgEl(tag, cls, svg, attrs = {}) {
    const el = h(tag, { class: cls, ...attrs });
    el.innerHTML = svg; // fixed markup from this file, no user text
    return el;
}
function h(tag, attrs = {}, ...children) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
        if (v === undefined || v === null || v === false) continue;
        if (k === 'class') el.className = v;
        else if (k === 'text') el.textContent = v;
        else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
        else el.setAttribute(k, v === true ? '' : v);
    }
    for (const c of children.flat()) if (c !== null && c !== undefined && c !== false) el.append(c);
    return el;
}
const textarea = () => /** @type {HTMLTextAreaElement|null} */ (document.getElementById('send_textarea'));
const isGenerating = () => document.body.dataset.generating === 'true';

function chatKey() {
    const c = ctx();
    const chatId = c.getCurrentChatId?.();
    if (!chatId) return null;
    if (c.groupId) return `g:${c.groupId}:${chatId}`;
    if (c.characterId === undefined || c.characterId === null) return null;
    const ch = c.characters?.[c.characterId];
    return `c:${ch?.avatar ?? ''}:${chatId}`;
}
function lastMessage() {
    const chat = ctx().chat || [];
    return chat.length ? chat[chat.length - 1] : null;
}
function lastIsUser() {
    const m = lastMessage();
    return !!(m && m.is_user && !m.is_system);
}
function inputEvent(el) { el.dispatchEvent(new Event('input', { bubbles: true })); }

// ---------- this character (kept in the character card) ----------
// A 1:1 character's own tempo and reply length, in the card's extension field, so they follow a rename,
// copy with a duplicate and go with the card. Empty = follow the settings for everyone.
const CHAR_FIELD = 'double_text';
const TEMPOS = ['fast', 'normal', 'slow'];
const LENS = ['short', 'moment', 'preset'];
function charOf() {
    const c = ctx();
    if (c.groupId || c.characterId === undefined || c.characterId === null) return null;
    return c.characters?.[c.characterId] || null;
}
// Latest choice per card (by avatar) while its save is on the way: the screen and the AI follow it,
// whatever an older save in the line does to the loaded card meanwhile.
const charPending = new Map();
function charCanSave() {
    const c = ctx();
    return typeof c.writeExtensionFieldBulk === 'function' || typeof c.writeExtensionField === 'function';
}
function charPrefs() {
    const ch = charOf();
    // A character not fully loaded yet has no extension fields to read: follow the settings for now.
    const x = ch && !ch.shallow ? (charPending.get(ch.avatar)?.want ?? ch.data?.extensions?.[CHAR_FIELD]) : null;
    return {
        tempo: TEMPOS.includes(x?.tempo) ? x.tempo : '',
        len: LENS.includes(x?.len) ? x.len : '',
    };
}
function replyLen() { return charPrefs().len || settings().replyLen; }
function bubblePace() { return charPrefs().tempo || settings().pace; }
// Fast halves the text-first wait, slow doubles it.
function firstBase() {
    const tempo = charPrefs().tempo;
    const k = tempo === 'fast' ? 0.5 : tempo === 'slow' ? 2 : 1;
    return firstMinutes(settings().firstMin * k);
}
let charWrite = Promise.resolve();
function charSaved(ch) {
    const x = ch?.data?.extensions?.[CHAR_FIELD];
    return { tempo: TEMPOS.includes(x?.tempo) ? x.tempo : '', len: LENS.includes(x?.len) ? x.len : '' };
}
function setCharPref(key, val) {
    const ch = charOf();
    if (!ch || ch.shallow || !charCanSave()) return;
    const avatar = ch.avatar;
    const p = charPending.get(avatar) || { was: charSaved(ch), n: 0 };
    p.want = { ...charPrefs(), [key]: val };
    p.n += 1;
    charPending.set(avatar, p);
    const n = p.n;
    // One save at a time. Each sends the newest choice for its card, so an older one never brings back a past choice.
    charWrite = charWrite.then(() => saveCharPref(avatar, n)).catch(e => console.error('[Double Text] character setting', e));
    applyPrompt();
    if (key === 'tempo') syncFirst(true);
    renderAll();
}
async function saveCharPref(avatar, n) {
    const p = charPending.get(avatar);
    if (!p || p.n !== n) return; // a newer choice has its own save queued, or the card was deleted
    const c = ctx();
    const want = p.want;
    const unset = c.constants?.unset;
    const value = !want.tempo && !want.len && unset ? unset : { tempo: want.tempo, len: want.len };
    let ok = true;
    try {
        if (typeof c.writeExtensionFieldBulk === 'function') {
            // Reports per card whether it was saved (the single-card helper hides a failed request).
            const res = await c.writeExtensionFieldBulk([avatar], CHAR_FIELD, value);
            ok = !!(res?.updated?.includes(avatar) || (value === unset && res?.skipped?.includes(avatar)));
        } else {
            const id = (c.characters || []).findIndex(x => x?.avatar === avatar);
            if (id < 0) ok = false;
            else await c.writeExtensionField(id, CHAR_FIELD, value);
        }
    } catch (e) { console.error('[Double Text] character setting', e); ok = false; }
    const now = charPending.get(avatar);
    if (now !== p) return; // deleted or renamed meanwhile
    if (ok) {
        p.was = { ...want };
        if (p.n === n) charPending.delete(avatar);
        return;
    }
    // Failed: back to what the card last held, unless a newer choice is already on its way.
    if (p.n !== n) return;
    charPending.delete(avatar);
    const ch = (c.characters || []).find(x => x?.avatar === avatar);
    if (ch?.data?.extensions) {
        if (!p.was.tempo && !p.was.len) delete ch.data.extensions[CHAR_FIELD];
        else ch.data.extensions[CHAR_FIELD] = { ...p.was };
    }
    toast('warning', 'charSaveFail');
    applyPrompt();
    syncFirst(true);
    renderAll();
}
// A deleted card drops its waiting save; a renamed one takes it along.
function onCharDeleted(data) {
    const avatar = data?.character?.avatar;
    if (avatar) charPending.delete(avatar);
}
function onCharRenamed(oldAvatar, newAvatar) {
    const p = charPending.get(oldAvatar);
    if (!p || !newAvatar) return;
    charPending.delete(oldAvatar);
    charPending.set(newAvatar, p);
    const n = p.n;
    charWrite = charWrite.then(() => saveCharPref(newAvatar, n)).catch(e => console.error('[Double Text] character setting', e));
}

// ---------- AI instruction ----------
function applyPrompt() {
    const c = ctx();
    const s = settings();
    let text = state.on ? (s.style === 'action' ? s.prompts.action : s.prompts.talk) : '';
    // Short chat keeps the scene as it is (the base instruction says so); texting adds the texting situation.
    if (text && state.mode === 'text') text = `${TEXTING_LINE}\n${text}`;
    if (!state.on && s.textAlert && !c.groupId && chatKey()) text = ALERT_LINE;
    if (!state.on) {
        try { c.setExtensionPrompt(PROMPT_KEY, text, 1, 0, false, 0); } catch (e) { console.error('[Double Text] prompt', e); }
        return;
    }
    const len = replyLen();
    if (text && len !== 'preset') text += `\n${LENGTH_FREE_LINE}`;
    if (text && len === 'short') text += `\n${LENGTH_SHORT_LINE}`;
    if (text && s.askNoInfo) text += `\n${NO_INFO_LINE}`;
    if (text && state.shortHint) text += `\n${SHORT_HINT}`;
    if (text && state.allowSkip) text += `\n${NO_REPLY_LINE}`;
    if (text && state.crossN > 0) text += `\n${CROSSED_LINE.replace('{n}', String(state.crossN))}`;
    if (text && state.mode === 'text' && state.reacted) text += `\n${REACTED_LINE.replace('{list}', state.reacted)}`;
    // The character reacts to my newest message: not in a text it sends first (there is no new message of mine).
    if (text && state.mode === 'text' && state.reactAsk && !state.firstGen && REACT_LINES[s.reactChar]) text += `\n${REACT_LINES[s.reactChar]}`;
    if (text && realtimeOn()) {
        text += `\n${REALTIME_LINE.replace('{now}', nowText())}`;
        // Text-first lines already say how long it has been; other replies get the gap before the newest message.
        if (!state.firstGen && state.rtGap >= REALTIME_GAP_MIN) text += `\n${REALTIME_GAP_LINE.replace('{time}', aboutTime(state.rtGap))}`;
    }
    if (text && state.firstGen) {
        const g = state.firstGen;
        text += g.late ? `\n${FIRST_LATE_LINE.replace('{time}', aboutTime(g.late))}` : `\n${FIRST_LINE.replace('{mins}', String(g.mins))}`;
        if (g.n > 0) {
            text += `\n${FIRST_AGAIN.replace('{n}', String(g.n))}`;
            if (g.pace === 'fast') text += `\n${FIRST_FASTER}`;
            if (g.pace === 'slow') text += `\n${FIRST_SLOWER}`;
        } else {
            if (g.nr === 'read') text += `\n${FIRST_READ}`;
            if (g.nr === 'unread') text += `\n${FIRST_UNREAD}`;
        }
        if (g.topic === 'new') text += `\n${FIRST_NEW_LINE}\n${FIRST_FRESH_LINE}`;
    }
    try { c.setExtensionPrompt(PROMPT_KEY, text, 1, 0, false, 0); } catch (e) { console.error('[Double Text] prompt', e); }
}

// ---------- preset / profile switching ----------
function escapeArg(s) { return String(s).replace(/[\\|{}]/g, m => '\\' + m); }

function profileNames() {
    const cm = ctx().extensionSettings?.connectionManager;
    return Array.isArray(cm?.profiles) ? cm.profiles.map(p => p.name).filter(Boolean) : [];
}
function presetNames() {
    try { return ctx().getPresetManager()?.getAllPresets() ?? []; } catch { return []; }
}
async function currentName(kind) {
    const c = ctx();
    if (kind === 'preset') return c.getPresetManager()?.getSelectedPresetName() ?? null;
    if (kind === 'profile') {
        const r = await c.executeSlashCommandsWithOptions('/profile', { handleParserErrors: false, handleExecutionErrors: true });
        return r?.pipe ?? null;
    }
    return null;
}
async function switchTo(kind, name) {
    const c = ctx();
    if (kind === 'preset') {
        const pm = c.getPresetManager();
        const value = pm?.findPreset(name);
        if (value === undefined || value === null) return false;
        await pm.selectPreset(value);
        return pm.getSelectedPresetName() === name;
    }
    if (kind === 'profile') {
        if (name !== '<None>' && !profileNames().includes(name)) return false;
        await c.executeSlashCommandsWithOptions(`/profile await=true ${escapeArg(name)}`, { handleParserErrors: false, handleExecutionErrors: true });
        return (await currentName('profile')) === name;
    }
    return false;
}
async function switchOn() {
    const s = settings();
    const kind = s.switchKind;
    const target = kind === 'preset' ? s.preset : kind === 'profile' ? s.profile : '';
    if (kind === 'none' || !target) return;
    try {
        const cur = await currentName(kind);
        if (cur === target) return;
        const ok = await switchTo(kind, target);
        if (!ok) {
            toast('warning', kind === 'preset' ? 'presetMissing' : 'profileMissing', { name: target });
            return;
        }
        s.restore = { kind, name: cur ?? '', target };
        save();
    } catch (e) {
        console.error('[Double Text] switch', e);
        toast('warning', 'switchFailed');
    }
}
async function restorePreset() {
    const s = settings();
    const r = s.restore;
    if (!r) return;
    try {
        const cur = await currentName(r.kind);
        if (cur === r.target && r.name) {
            const ok = await switchTo(r.kind, r.name);
            if (!ok) toast('warning', 'restoreFailed', { name: r.name });
        } else if (cur !== r.name) {
            toast('info', 'restoreSkipped');
        }
    } catch (e) {
        console.error('[Double Text] restore', e);
        toast('warning', 'restoreFailed', { name: r.name });
    }
    s.restore = null;
    save();
}

// ---------- mode on / off ----------
// Two modes: 'talk' (short chat, the scene stays as it is, the chat's full width) and 'text' (texting, a phone-sized box).
// ---------- per-chat memory: a small flag in this chat's metadata (the extension's own key) ----------
// {on:true, v:1} from 0.1.12–0.1.19 means texting; 0.1.20 adds mode.
function roomMode() {
    const md = ctx().chatMetadata;
    const f = md && md[MODULE];
    if (!f || f.on !== true) return null;
    return f.mode === 'talk' ? 'talk' : 'text';
}
// Mode of a message made while one was on (extra.double_text). Marks from before 0.1.20 have no mode: texting.
function msgMode(msg) {
    const x = msg?.extra?.[MODULE];
    if (!x) return null;
    return x.mode === 'talk' ? 'talk' : 'text';
}
function markMsg(msg, mode, first = false) {
    if (!msg.extra || typeof msg.extra !== 'object') msg.extra = {};
    const mark = mode === 'talk' ? { v: 1, mode: 'talk' } : { v: 1 };
    if (first && mode !== 'talk') mark.first = true;
    msg.extra[MODULE] = mark;
}
// A reply the character sent first (text-first). Kept per swipe, like the mark itself.
function msgFirst(msg) { return !!msg?.extra?.[MODULE]?.first; }
// The room's metadata to change, or null when it must not be touched now.
function roomMeta(key) {
    const c = ctx();
    if (c.groupId || !key || key !== chatKey()) return null; // never write into another chat
    const md = c.chatMetadata;
    if (!md || typeof md !== 'object') return null;
    // the same chat can be reopening (A→B→A): the page is still empty then, and saving it would write an empty chat
    if (!Array.isArray(c.chat) || !c.chat.length || !md.integrity) return null;
    return md;
}
function setRoomFlag(mode, key) {
    const md = roomMeta(key);
    if (!md) return;
    const cur = md[MODULE];
    // state.rt when it belongs to this chat (a choice made before the room could be written catches up here);
    // otherwise (the chat was just swapped and CHAT_CHANGED has not come yet) the room's own value stays.
    const rt = (state.rtKey === key ? state.rt : cur?.rt === true) ? { rt: true } : {};
    if (mode) {
        if (cur && cur.on === true && (cur.mode === 'talk' ? 'talk' : 'text') === mode) return;
        md[MODULE] = mode === 'talk' ? { on: true, v: 1, mode: 'talk', ...rt } : { on: true, v: 1, ...rt };
    } else if (cur && cur.on === true) {
        // Off: the room's real-time choice stays.
        if (rt.rt) md[MODULE] = { v: 1, rt: true };
        else delete md[MODULE];
    } else if (cur && !rt.rt) delete md[MODULE];
    else return;
    // Not saved here: SillyTavern saves the chat (with this flag) after the next sent message or reply.
    // Saving it ourselves can race SillyTavern's own save and bring back an older copy of the chat.
}
// ---------- real-time chats (0.1.38) ----------
function roomRealtime() { return ctx().chatMetadata?.[MODULE]?.rt === true; }
// This chat's real-time choice, only when state.rt is known to belong to the chat open now.
function rtHere() { return state.rt && !!state.rtKey && state.rtKey === chatKey() && !ctx().groupId; }
function readRealtime() { state.rt = roomRealtime(); state.rtKey = chatKey() || ''; }
function realtimeOn() { return rtHere() && state.on && state.mode === 'text'; }
function setRealtime(rt) {
    const key = chatKey();
    if (!key || ctx().groupId) return;
    state.rt = !!rt;
    state.rtKey = key;
    // Like the mode: in page memory now, written into the room for SillyTavern's next save.
    const md = roomMeta(key);
    if (md) {
        const cur = md[MODULE] && typeof md[MODULE] === 'object' ? md[MODULE] : null;
        if (rt) md[MODULE] = { ...(cur || { v: 1 }), rt: true };
        else if (cur) {
            delete cur.rt;
            if (cur.on !== true) delete md[MODULE];
        }
    }
    applyPrompt();
    scanChat(true);
    renderAll();
}
// "Wednesday, 10:43 AM": weekday and time only, in English for the AI.
function nowText() {
    const d = new Date();
    try { return d.toLocaleString('en-US', { weekday: 'long', hour: 'numeric', minute: '2-digit' }); } catch {
        const day = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][d.getDay()];
        const h = d.getHours();
        return `${day} ${h % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
    }
}
// Minutes between the newest message (the first of my latest run) and the one before it. A reply being redone is skipped.
function realtimeGap(type) {
    const chat = ctx().chat || [];
    let i = chat.length - 1;
    const real = (k) => chat[k] && !chat[k].is_system;
    while (i >= 0 && !real(i)) i--;
    if ((type === 'swipe' || type === 'regenerate') && i >= 0 && !chat[i].is_user) { i--; while (i >= 0 && !real(i)) i--; }
    if (i < 0 || !chat[i].is_user) return null;
    while (i > 0) {
        let p = i - 1;
        while (p >= 0 && !real(p)) p--;
        if (p < 0 || !chat[p].is_user) break;
        i = p;
    }
    let p = i - 1;
    while (p >= 0 && !real(p)) p--;
    if (p < 0) return null;
    const gap = minsBetween(chat[p], chat[i]);
    return gap !== null && gap > 0 ? gap : null;
}

async function turnOn({ fromRoom = false, mode = 'text' } = {}) {
    if (state.on || state.busyToggle) return;
    const c = ctx();
    if (c.groupId) { if (!fromRoom) toast('info', 'groupOff'); return; }
    const key = chatKey();
    if (!key) { if (!fromRoom) toast('info', 'noChat'); return; }
    state.busyToggle = true;
    try {
        await switchOn();
        if (chatKey() !== key) { await restorePreset(); return; } // the chat changed while switching
        state.on = true;
        state.mode = mode === 'talk' ? 'talk' : 'text';
        document.body.classList.add('dt-on');
        document.body.classList.toggle('dt-mode-talk', state.mode === 'talk');
        applyLook();
        applyPrompt();
        refreshTexting();
        scanChat(true);
        if (!fromRoom) setRoomFlag(state.mode, key);
    } finally {
        state.busyToggle = false;
        renderAll();
    }
}
async function turnOff({ keepQueue = false, keepFlag = false } = {}) {
    if (!state.on || state.busyToggle) return;
    state.busyToggle = true;
    try {
        const key = chatKey();
        state.on = false;
        state.mode = null;
        if (!keepFlag) setRoomFlag(null, key);
        clearTimer();
        state.pendingFire = false;
        finishReveal();
        applyPrompt();
        document.body.classList.remove('dt-on', 'dt-gen', 'dt-mode-talk');
        refreshTexting();
        // The part stays as it is (a message box, or wide bubbles); it only gets its "ended" line now.
        scanChat(true);
        if (!keepQueue) returnQueueToInput();
        state.queue = [];
        await restorePreset();
    } finally {
        state.busyToggle = false;
        renderAll();
    }
}
// Pick a mode (or null to turn off). Switching between the two modes keeps the preset and the held messages.
async function setMode(mode) {
    if (state.busyToggle) return;
    if (!mode) return turnOff();
    if (!state.on) return turnOn({ mode });
    if (state.mode === mode) return;
    const key = chatKey();
    if (!key || ctx().groupId) return;
    state.busyToggle = true;
    try {
        clearTimer();
        state.pendingFire = false;
        finishReveal();
        state.mode = mode;
        document.body.classList.toggle('dt-mode-talk', mode === 'talk');
        applyPrompt();
        refreshTexting();
        scanChat(true);
        setRoomFlag(mode, key);
    } finally {
        state.busyToggle = false;
        renderAll();
    }
}
// The 📱 button is for texting only: off or short chat → texting, texting → off.
function toggleMode() { return state.mode === 'text' ? turnOff() : setMode('text'); }

// Messenger colors: follow how bright the SillyTavern theme's text is, unless picked.
function themeIsDark() {
    try {
        const v = getComputedStyle(document.documentElement).getPropertyValue('--SmartThemeBodyColor').trim()
            || getComputedStyle(document.body).color;
        const m = v.match(/[\d.]+/g);
        if (!m || m.length < 3) return true;
        const [r, g, b] = m.slice(0, 3).map(Number);
        return (0.299 * r + 0.587 * g + 0.114 * b) > 140; // light text means a dark theme
    } catch { return true; }
}
function applyLook() {
    const s = settings();
    const b = document.body.classList;
    const dark = s.scheme === 'dark' || (s.scheme !== 'light' && themeIsDark());
    b.toggle('dt-dark', dark);
    b.toggle('dt-light', !dark);
    b.toggle('dt-myav', !!s.showMyAvatar);
    b.toggle('dt-plain', !!s.plainBg);
    b.toggle('dt-nothink', !!s.hideThinking);
    b.toggle('dt-swipe-tidy', s.swipeShow === 'tidy');
    b.toggle('dt-swipe-fold', s.swipeShow === 'fold');
    b.toggle('dt-info-hide', s.infoView === 'hide');
    b.toggle('dt-info-show', s.infoView === 'show');
    b.toggle('dt-tail', !!s.tail);
    // Hooks for later styles: the current one is the basic skin and the bubble layout.
    for (const c of LOOK_CLASSES) b.toggle(c, true);
    // Avatar above the bubbles (name beside it), or beside the bubbles at the top of a run.
    const above = s.avatarSpot !== 'side';
    b.toggle('dt-av-above', above);
    b.toggle('dt-av-top', !above);
}
const LOOK_CLASSES = ['dt-skin-basic', 'dt-lay-bubbles'];

// ---------- reply timer ----------
function clearTimer() {
    if (state.timer) clearInterval(state.timer);
    state.timer = null;
    state.timerEnd = 0;
    state.timerChat = null;
}
function startTimer() {
    clearTimer();
    state.timerChat = chatKey();
    state.timerEnd = Date.now() + settings().waitSec * 1000;
    state.timer = setInterval(() => {
        if (Date.now() >= state.timerEnd) {
            const chat = state.timerChat;
            clearTimer();
            if (state.on && chat === chatKey()) requestReply(false);
            renderBar();
        } else {
            updateCountdown();
        }
    }, 250);
}
function onHeld() {
    clearTimer();
    if (settings().replyMode === 'auto') startTimer();
    renderBar();
    refreshUnread();
}

// ---------- text-first: the character writes first after a quiet while ----------
// Only in texting, only while this page is open, once until I reply. The timer remembers its chat and
// fires only if that chat is still open and nothing changed; the saved chat is only touched by SillyTavern's own reply.
function firstReady() {
    const s = settings();
    if (!s.firstText || !isTexting() || ctx().groupId || !chatKey()) return false;
    const m = lastMessage();
    if (!m || m.is_user || m.is_system) return false;
    // The last reply must be a texting reply, and the texts sent first since it must not be used up.
    return msgMode(m) === 'text' && firstStreak() < s.firstMax;
}
// How many text-first replies in a row end the chat (before index `end`), since the last message that is not one.
function firstStreak(end) {
    const chat = ctx().chat || [];
    let n = 0;
    for (let i = (end ?? chat.length) - 1; i >= 0; i--) {
        const m = chat[i];
        if (!m || m.is_system) continue;
        if (m.is_user || !msgFirst(m)) break;
        n++;
    }
    return n;
}
// The wait before the next text-first: the 2nd and 3rd follow the pace setting.
function firstWaitMins(n) {
    const s = settings();
    const base = firstBase();
    if (!n || s.firstPace === 'same') return base;
    if (s.firstPace === 'slow') return Math.min(FIRST_MAX * 4, base * (2 ** n));
    return Math.max(FIRST_MIN, Math.ceil(base / (2 ** n)));
}
function clearFirst() {
    if (state.firstLate) { state.firstLate = null; setTimeout(renderBar, 0); }
    if (state.firstTimer) clearTimeout(state.firstTimer);
    if (state.firstTick) clearInterval(state.firstTick);
    state.firstTimer = null;
    state.firstTick = null;
    state.firstChat = null;
    state.firstTarget = null;
    state.firstEnd = 0;
    updateFirstButton();
}
// (Re)start the wait when what it waits after changes; force restarts it (typing).
// After a text-first try that made no reply (an API error, a stop), do not try again at the same spot:
// it would ask again every few minutes with no limit. Sending a message or turning text-first off and on clears it.
function firstHoldKey() {
    const m = lastMessage();
    return `${chatKey()}|${(ctx().chat || []).length}|${m?.swipe_id ?? 0}`;
}
function syncFirst(force = false) {
    if (state.firstGen && !state.firstGen.swipe) return;
    if (!firstReady() || (state.firstHold && state.firstHold === firstHoldKey())) { clearFirst(); return; }
    const c = ctx();
    const m = lastMessage();
    const s = settings();
    const n = firstStreak();
    const mins = firstWaitMins(n);
    const target = `${chatKey()}|${c.chat.length}|${m.swipe_id ?? 0}|${mins}|${n}/${s.firstMax}`;
    // Opened after the quiet time already passed (or the setting changed to a shorter one): ask with a note
    // instead of counting again or sending on its own. Typing puts the note away and waits as usual.
    const key = firstHoldKey();
    if (s.firstLate === 'ask' && state.firstLateGone !== key) {
        if (state.firstLate && state.firstLate.key === key) return;
        const gone = sinceMins(m);
        // Words left in the box (SillyTavern keeps them across chats) would make "Get it" do nothing: wait as usual then.
        const typed = !!(textarea()?.value || '').trim();
        if (!typed && gone !== null && gone >= mins && !(state.firstTimer && state.firstTarget === target)) { askLate(key); return; }
    }
    if (!force && state.firstTimer && state.firstTarget === target) return;
    clearFirst();
    state.firstChat = chatKey();
    state.firstTarget = target;
    state.firstEnd = Date.now() + mins * 60000;
    state.firstTimer = setTimeout(() => fireFirst(), mins * 60000);
    // The bar button shows the minutes left; a light tick keeps it current.
    state.firstTick = setInterval(updateFirstButton, 15000);
    updateFirstButton();
}
function askLate(key) {
    clearFirst();
    state.firstLate = { key, chat: chatKey() };
    renderBar();
}
// "Get it" on the note: one text-first now, told how much real time passed.
function receiveLate() {
    const L = state.firstLate;
    if (!L || L.chat !== chatKey() || L.key !== firstHoldKey() || !firstReady()) { state.firstLate = null; renderBar(); return; }
    if (firstBusy()) return;
    state.firstLate = null;
    fireFirst(true);
}
// ✕ on the note: no text-first at this spot until I send something (like a try that made no reply).
function skipLate() {
    state.firstHold = firstHoldKey();
    state.firstLate = null;
    renderBar();
    syncFirst();
}
function pickTopic() {
    const s = settings().firstTopic;
    if (s === 'mix') return Math.random() < 0.5 ? 'new' : 'same';
    return s;
}
// Minutes between two messages' send times, or since one (null when a time is missing).
function minsBetween(a, b) {
    const x = dayOf(a);
    const y = dayOf(b);
    return x && y ? (y.valueOf() - x.valueOf()) / 60000 : null;
}
function sinceMins(msg) {
    const x = dayOf(msg);
    return x ? (Date.now() - x.valueOf()) / 60000 : null;
}
// For the AI (English): "about 40 minutes", "about 7 hours", "about 2 days".
function aboutTime(mins) {
    if (mins < 90) return `about ${Math.max(1, Math.round(mins))} minutes`;
    if (mins < 36 * 60) return `about ${Math.round(mins / 60)} hours`;
    return `about ${Math.round(mins / 1440)} days`;
}
// On screen: "40 min later", "3 hours later", "2 days later".
function gapText(mins) {
    if (mins < 60) return t('gapMin', { n: Math.floor(mins) });
    if (mins < 1440) { const n = Math.floor(mins / 60); return t(n === 1 ? 'gapHour1' : 'gapHour', { n }); }
    const n = Math.floor(mins / 1440);
    return t(n === 1 ? 'gapDay1' : 'gapDay', { n });
}
function firstBusy() {
    return isGenerating() || state.flushing || state.ownGen || !!state.timer || !!state.pendingFire
        || state.queue.length > 0 || !!(textarea()?.value || '').trim();
}
async function fireFirst(late = false) {
    const chat = late ? chatKey() : state.firstChat;
    const target = late ? 'late' : state.firstTarget;
    const plannedEnd = state.firstEnd;
    state.firstTimer = null;
    if (chat !== chatKey() || !firstReady()) { clearFirst(); return; }
    if (firstBusy()) {
        if (late) return;
        // Typing, a reply, or another extension's generation: look again a little later.
        // A wait that already ended late (the phone slept) keeps its planned end, so the retry still asks with the note.
        state.firstTimer = setTimeout(() => fireFirst(), FIRST_RETRY_MS);
        if (!(plannedEnd && Date.now() - plannedEnd > FIRST_LATE_SLACK_MS)) state.firstEnd = Date.now() + FIRST_RETRY_MS;
        updateFirstButton();
        return;
    }
    // The wait ended long after it should have (the phone slept): ask with the note rather than send on its own.
    if (!late && settings().firstLate === 'ask' && plannedEnd && Date.now() - plannedEnd > FIRST_LATE_SLACK_MS) {
        const key = firstHoldKey();
        if (state.firstLateGone !== key) { askLate(key); return; }
    }
    clearFirst();
    const c = ctx();
    const last = lastMessage();
    const n = firstStreak();
    // The reply it follows stays shown while the new one is written (not hidden as the one being made).
    const keep = c.chat.length - 1;
    // last: checked again right before the request (the room or the chat may change while SillyTavern gets ready).
    const gone = late ? sinceMins(last) : null;
    state.firstGen = { mins: firstWaitMins(n), late: gone && gone > 0 ? gone : null, topic: pickTopic(), nr: noReplyKind(last), n, pace: settings().firstPace, swipe: false, chat, target, keep, last, typed: '', cleared: false, restored: false, cancel: false };
    const gen = state.firstGen;
    document.querySelector(`#chat .mes[mesid="${keep}"]`)?.classList.add('dt-keep');
    state.ownGen = true;
    applyPrompt();
    renderBar();
    try {
        await ctx().generate('normal', { automatic_trigger: true });
    } catch (e) {
        console.error('[Double Text] text first', e);
    } finally {
        // No new reply in the same room (and not our own cancel): hold here instead of trying again and again.
        if (!gen.cancel && chatKey() === chat && lastMessage() === last) state.firstHold = firstHoldKey();
        // Another extension may have stopped it before our interceptor: the words SillyTavern took still come back.
        putTypedBack(gen);
        state.firstGen = null;
        state.ownGen = false;
        document.querySelectorAll('#chat .mes.dt-keep').forEach(el => el.classList.remove('dt-keep'));
        applyPrompt();
        renderBar();
        refreshRuns();
        syncFirst();
    }
}

// Words typed while a text-first got ready, which SillyTavern then took from the box (not a /command: that already ran).
function putTypedBack(g) {
    if (!g || g.restored || !g.cleared) return;
    const t = g.typed;
    if (!t.trim() || t.trim().startsWith('/')) return;
    g.restored = true;
    const ta = textarea();
    if (!ta) return;
    ta.value = ta.value.trim() ? `${t}\n${ta.value}` : t;
    inputEvent(ta);
}

function stashDraft() {
    const ta = textarea();
    if (!ta) return;
    state.draft = ta.value;
    ta.value = '';
}
function restoreDraft() {
    if (state.draft === null) return;
    const d = state.draft;
    state.draft = null;
    const ta = textarea();
    if (!ta || !d) return;
    ta.value = ta.value ? `${d}\n${ta.value}` : d;
    inputEvent(ta);
}

async function requestReply(manual = false) {
    if (!state.on || !lastIsUser()) { renderBar(); return; }
    if (isGenerating() || state.flushing) {
        // A press of the button wins over a waiting automatic reply.
        state.pendingFire = manual || state.pendingFire === 'manual' ? 'manual' : 'auto';
        toast('info', 'busyWait');
        return;
    }
    clearTimer();
    state.ownGen = true;
    // Leaving a message unanswered is only allowed when the reply came by itself, never on a button press.
    state.allowSkip = !manual && isTexting();
    if (state.allowSkip) applyPrompt();
    stashDraft();
    try {
        await ctx().generate('normal', { automatic_trigger: true });
    } catch (e) {
        console.error('[Double Text] generate', e);
    } finally {
        if (state.allowSkip) { state.allowSkip = false; applyPrompt(); }
        state.ownGen = false;
        restoreDraft();
        renderBar();
    }
}

// ---------- generation hooks ----------
// Official interceptor: runs after the user message is saved, before the request.
globalThis.doubleTextInterceptor = async function (_chat, _contextSize, abort, type) {
    try {
        if (type === 'quiet') return;
        const g = state.firstGen;
        const plain = type === undefined || type === null || type === '' || type === 'normal';
        // A text-first is still alive but the room changed: stop it even if another generation used up ownGen first.
        if (g && !g.swipe && plain && chatKey() !== g.chat) {
            g.cancel = true;
            state.ownGen = false;
            abort(true);
            putTypedBack(g);
            return;
        }
        if (state.ownGen) {
            state.ownGen = false;
            if (g && !g.swipe) {
                // A text-first: stop it if the chat changed while SillyTavern got ready,
                // or if something was typed meanwhile (SillyTavern has just cleared the box; put the words back).
                if (lastMessage() !== g.last || g.typed.trim()) {
                    g.cancel = true;
                    abort(true);
                    putTypedBack(g);
                    return;
                }
            }
            restoreDraft();
            markGenActive(type);
            return;
        }
        const normal = type === undefined || type === null || type === '' || type === 'normal';
        if (state.on && normal && state.sentFlag) {
            state.sentFlag = false;
            abort(true);
            onHeld();
            return;
        }
        state.sentFlag = false;
        markGenActive(type);
    } catch (e) {
        console.error('[Double Text] interceptor', e);
    }
};

function markGenActive(type) {
    if (!state.on || type === 'impersonate') return;
    finishReveal();
    document.body.classList.add('dt-gen');
    renderBar();
}

function onGenerationStarted(type, _opts, dryRun) {
    if (dryRun) return;
    // Roll the short-reply hint for each real reply; other generations go without it.
    const reply = !type || ['normal', 'swipe', 'regenerate'].includes(type);
    const hint = reply && state.on && Math.random() < SHORT_HINT_RATE;
    const cross = reply && state.on ? crossedCount(type) : 0;
    // The no-reply line belongs to Double Text's own reply only (set in requestReply).
    const skipOff = state.allowSkip && !state.ownGen;
    if (skipOff) state.allowSkip = false;
    // Real-time chats: the time is read now, right before SillyTavern builds the request.
    const rt = realtimeOn();
    if (rt) state.rtGap = realtimeGap(type);
    const reacted = reply && isTexting() ? reactedText(type) : '';
    if (rt || hint !== state.shortHint || cross !== state.crossN || skipOff || reacted !== state.reacted || reply !== state.reactAsk) { state.shortHint = hint; state.crossN = cross; state.reacted = reacted; state.reactAsk = reply; applyPrompt(); }
    if (type === 'quiet') return;
    state.sentFlag = false;
    if (type !== 'impersonate') {
        // A new swipe or a regenerate of a text-first reply is made as text-first again.
        // (Regenerate removes the old reply only after this event, so it is still the last message here.)
        if ((type === 'swipe' || type === 'regenerate') && isTexting() && !state.firstGen) {
            const chat = ctx().chat || [];
            const last = chat[chat.length - 1];
            if (last && !last.is_user && msgFirst(last)) {
                const before = chat[chat.length - 2];
                const n = firstStreak(chat.length - 1);
                const mins = firstWaitMins(n);
                // A text-first that came long after the quiet time (taken from the note) is redone with the same real gap.
                const gap = before ? minsBetween(before, last) : null;
                state.firstGen = { mins, late: gap !== null && gap > mins + 5 ? gap : null, topic: pickTopic(), nr: before && !before.is_user ? noReplyKind(before) : null, n, pace: settings().firstPace, swipe: true, chat: chatKey() };
                applyPrompt();
            }
        }
        // swipeBase: the first swipe this request makes (a new swipe adds after the ones there; other replies start fresh).
        const lastMsg = lastMessage();
        const swipeBase = type === 'swipe' && lastMsg && !lastMsg.is_user ? (lastMsg.swipes?.length || 0) : 0;
        state.lastGen = { messenger: state.on, mode: state.on ? state.mode : null, first: !!state.firstGen && state.on && state.mode === 'text', swipeBase };
        clearTimer();
        clearFirst();
    }
}
// My messages this reply answers (after the last reply; a swipe or regenerate skips the reply being redone):
// how many of the first ones came from the line-up.
function crossedCount(type) {
    const chat = ctx().chat || [];
    let end = chat.length;
    if ((type === 'swipe' || type === 'regenerate') && end && !chat[end - 1]?.is_user) end--;
    const mine = [];
    for (let i = end - 1; i >= 0; i--) {
        const m = chat[i];
        if (!m) break;
        if (m.is_system) continue;
        if (!m.is_user) break;
        mine.unshift(m);
    }
    let n = 0;
    while (n < mine.length && state.crossed.has(mine[n])) n++;
    return n;
}
function onMessageSent(id) {
    state.sentFlag = true;
    state.firstHold = null;
    // Sent from the line-up: written while the reply was still coming in.
    if (state.flushing) {
        const sent = ctx().chat?.[Number(id)];
        if (sent && typeof sent === 'object') state.crossed.add(sent);
    }
    // My own texts belong to the texting part too (display only; saved with the chat's next save).
    if (!state.on) return;
    const msg = ctx().chat?.[Number(id)];
    if (!msg || !msg.is_user || msg.is_system) return;
    markMsg(msg, state.mode);
}

function onMessageReceived(id, type) {
    const msg = ctx().chat?.[id];
    if (!msg || msg.is_user || msg.is_system) return;
    if (!(type === undefined || type === null || type === '' || ['normal', 'swipe', 'regenerate'].includes(type))) return;
    // The reply is done: stop hiding the streamed text so it can be split right away.
    document.body.classList.remove('dt-gen');
    if (state.firstGen?.swipe) { state.firstGen = null; applyPrompt(); }
    if (state.lastGen.messenger) {
        markMsg(msg, state.lastGen.mode, state.lastGen.first);
        markSwipes(msg, state.lastGen.swipeBase, msg.extra[MODULE]);
        if (state.on) {
            state.reveal = { id: Number(id), chat: chatKey(), shown: 1, count: 0 };
            scanChat();
            const el = document.querySelector(`#chat .mes[mesid="${Number(id)}"]`);
            if (el) decorate(el, true);
            if (type !== 'swipe' && type !== 'regenerate' && !noReplyKind(msg)) noteReply(id);
        }
    } else {
        if (msg.extra && msg.extra[MODULE]) delete msg.extra[MODULE];
        // An old mark SillyTavern copied into the swipes this request made goes too (older swipes keep theirs).
        markSwipes(msg, state.lastGen.swipeBase, null);
    }
}
// Several replies from one request: SillyTavern copied the extras to those swipes before MESSAGE_RECEIVED,
// so they get the same mark (or lose a stale one). Only ours, only the swipes this request made.
function markSwipes(msg, from, mark) {
    if (!Array.isArray(msg.swipe_info)) return;
    const end = Math.min(msg.swipe_info.length, Array.isArray(msg.swipes) ? msg.swipes.length : msg.swipe_info.length);
    for (let i = from || 0; i < end; i++) {
        const info = msg.swipe_info[i];
        if (!info || typeof info !== 'object') continue;
        if (mark) {
            if (!info.extra || typeof info.extra !== 'object') info.extra = {};
            info.extra[MODULE] = { ...mark };
        } else if (info.extra && typeof info.extra === 'object' && info.extra[MODULE]) {
            delete info.extra[MODULE];
        }
    }
}
function onCharacterRendered(id) {
    scanChat();
    const el = document.querySelector(`#chat .mes[mesid="${Number(id)}"]`);
    if (el) decorate(el, true);
    if (state.on && state.reveal && state.reveal.id === Number(id)) startReveal();
    if (!state.on) { queuePaint(); renderBar(); } // the "a text came" note
}

function watchGenerating() {
    new MutationObserver(() => {
        if (state.idleTimer) clearTimeout(state.idleTimer);
        if (isGenerating()) { renderBar(); return; }
        state.idleTimer = setTimeout(onIdle, 300);
    }).observe(document.body, { attributes: true, attributeFilter: ['data-generating'] });
}
async function onIdle() {
    if (isGenerating()) return;
    document.body.classList.remove('dt-gen');
    if (state.firstGen?.swipe) { state.firstGen = null; applyPrompt(); } // stopped or failed
    scanChat();
    if (state.on) {
        if (state.queue.length && state.queueChat === chatKey()) await flushQueue();
        if (state.pendingFire) {
            const manual = state.pendingFire === 'manual';
            state.pendingFire = false;
            requestReply(manual);
        }
    }
    renderBar();
    syncFirst();
}

// ---------- messages sent while the AI is replying ----------
function loadPending() {
    try { return JSON.parse(localStorage.getItem(PENDING_KEY) || '{}') || {}; } catch { return {}; }
}
function savePending(map) {
    try {
        if (Object.keys(map).length) localStorage.setItem(PENDING_KEY, JSON.stringify(map));
        else localStorage.removeItem(PENDING_KEY);
    } catch (e) { console.error('[Double Text] pending save', e); }
}
function persistQueue() {
    const map = loadPending();
    if (state.queueChat) {
        if (state.queue.length) map[state.queueChat] = state.queue.slice();
        else delete map[state.queueChat];
    }
    savePending(map);
}
function queueFromInput() {
    const ta = textarea();
    if (!ta || !ta.value.trim()) return;
    const key = chatKey();
    if (!key) return;
    if (state.queueChat && state.queueChat !== key) state.queue = [];
    state.queueChat = key;
    state.queue.push(ta.value);
    ta.value = '';
    inputEvent(ta);
    persistQueue();
    renderBar();
    ta.focus();
}
function removeQueued(index) {
    state.queue.splice(index, 1);
    persistQueue();
    renderBar();
}
function returnQueueToInput() {
    if (!state.queue.length) return;
    const ta = textarea();
    const text = state.queue.join('\n');
    if (ta) {
        ta.value = ta.value ? `${ta.value}\n${text}` : text;
        inputEvent(ta);
    }
    state.queue = [];
    persistQueue();
}
async function flushQueue() {
    if (state.flushing || !state.on) return;
    const key = chatKey();
    if (!key || key !== state.queueChat) return;
    state.flushing = true;
    stashDraft();
    try {
        while (state.queue.length && state.on && chatKey() === key && !isGenerating()) {
            const item = state.queue.shift();
            persistQueue();
            const ta = textarea();
            if (!ta) { state.queue.unshift(item); break; }
            ta.value = item;
            inputEvent(ta);
            await ctx().generate();
        }
    } catch (e) {
        console.error('[Double Text] flush', e);
    } finally {
        persistQueue();
        restoreDraft();
        state.flushing = false;
        renderBar();
    }
}
function restorePendingForChat() {
    const key = chatKey();
    if (!key) return;
    const map = loadPending();
    const items = map[key];
    if (!Array.isArray(items) || !items.length) return;
    const ta = textarea();
    if (!ta) return;
    const text = items.join('\n');
    ta.value = ta.value ? `${ta.value}\n${text}` : text;
    inputEvent(ta);
    delete map[key];
    savePending(map);
    toast('info', 'pendingRestored');
}

// ---------- bubble rendering (display only; saved text is never changed) ----------
function isBlockNode(n) { return n.nodeType === 1 && !INLINE_TAGS.has(n.tagName); }
function isBlankNode(n) {
    if (n.nodeType === 3) return !n.textContent.trim();
    return n.nodeType === 1 && n.tagName === 'BR';
}
// Parts with nothing to see (an empty <p> left by a stripped tag like <infoblock>, a lone --- line, a <style> block)
// get no bubble.
const MEDIA_SEL = 'img, video, audio, svg, canvas, iframe, picture, object, embed, input, button, select, textarea';
const UNSEEN_TAGS = new Set(['STYLE', 'SCRIPT', 'TEMPLATE', 'LINK', 'META', 'NOSCRIPT']);
function hasVisible(n) {
    if (n.nodeType === 3) return !!n.textContent.trim() && !ALERT_LINE_RE.test(n.textContent.trim());
    if (n.nodeType === 1 && (n.classList.contains('dt-alert-mark') || n.classList.contains('dt-react-tag'))) return false;
    if (n.nodeType !== 1 || UNSEEN_TAGS.has(n.tagName) || n.tagName === 'BR' || n.tagName === 'HR') return false;
    if (n.matches(MEDIA_SEL) || n.matches(WIDGET_SEL)) return true;
    for (const k of n.childNodes) if (hasVisible(k)) return true;
    return false;
}
// HTML panels the AI draws on purpose (a phone screen, a poster, a map; buttons, pictures, styled boxes), and windows
// other extensions draw, are shown as they are, outside any bubble. Plain text boxes (small text, tables, folds) are
// not panels: they fold into the info line.
const PANEL_SEL = `${MEDIA_SEL}, label, [style], [class^="custom-"], [class*=" custom-"]`;
function isWidgetNode(n) {
    return n.nodeType === 1 && (n.matches(WIDGET_SEL) || !!n.querySelector(WIDGET_SEL));
}
function isPanelNode(n) {
    if (n.nodeType !== 1 || UNSEEN_TAGS.has(n.tagName)) return false;
    if (isWidgetNode(n)) return true;
    if (n.matches(MEDIA_SEL) || n.querySelector(MEDIA_SEL)) return true;
    // A styled box counts; styled words (a coloured <span> in a line) and code blocks do not.
    if (INLINE_TAGS.has(n.tagName) || n.tagName === 'PRE') return false;
    return n.matches(PANEL_SEL) || !!n.querySelector(PANEL_SEL);
}
// A part is a panel when everything visible in it is a panel (a <p> holding only a panel counts too).
function isPanelGroup(nodes, widgetsOnly) {
    const test = widgetsOnly ? isWidgetNode : isPanelNode;
    const seen = nodes.filter(n => hasVisible(n));
    if (!seen.length) return false;
    return seen.every((n) => {
        if (n.nodeType !== 1) return false;
        if (n.tagName === 'P') {
            const kids = [...n.childNodes].filter(k => hasVisible(k));
            return kids.length > 0 && kids.every(k => k.nodeType === 1 && test(k));
        }
        return test(n);
    });
}
// Info blocks: SillyTavern strips unknown tags like <Status_Box> but keeps what is inside,
// so we look for parts made only of "box" elements (small text, panels, tables, folded details).
const INFO_TAGS = new Set(['SMALL', 'DETAILS', 'DIV', 'TABLE', 'SECTION', 'ASIDE', 'FIELDSET']);
function isUnknownTag(n) {
    if (n.nodeType !== 1) return false;
    if (n instanceof HTMLUnknownElement) return true;
    return n.tagName.includes('-') && !customElements.get(n.tagName.toLowerCase());
}
// Windows other extensions draw inside a message (a quest window you can tap, for example) are content,
// not an info block, even though they are boxes.
const WIDGET_SEL = '.sblink-qblock, [role="button"], [role="dialog"], [tabindex]';
function isInfoNode(n, depth = 0) {
    if (n.nodeType !== 1) return false;
    if (n.matches(WIDGET_SEL)) return false;
    if (isUnknownTag(n) || INFO_TAGS.has(n.tagName)) return true;
    if (depth === 0 && n.tagName === 'P') {
        const kids = [...n.childNodes].filter(k => !isBlankNode(k));
        return kids.length > 0 && kids.every(k => isInfoNode(k, 1));
    }
    return false;
}
function isActionGroup(nodes) {
    if (nodes.length !== 1 || nodes[0].nodeType !== 1 || nodes[0].tagName !== 'P') return false;
    const kids = [...nodes[0].childNodes].filter(n => !isBlankNode(n));
    if (kids.length !== 1) return false;
    const k = kids[0];
    if (k.nodeType !== 1 || !(k.tagName === 'EM' || k.tagName === 'I')) return false;
    const len = k.textContent.trim().length;
    return len > 0 && len <= 160;
}
function formatTime(msg, id) {
    if (settings().clock === 'story') return storyAt(id)?.time || '';
    try {
        const m = ctx().timestampToMoment?.(msg.send_date);
        return m && m.isValid?.() ? m.format('LT') : '';
    } catch { return ''; }
}
function shouldSkip(mesEl) {
    if (mesEl.querySelector('.edit_textarea')) return true;
    if (document.body.classList.contains('dt-gen') && mesEl.classList.contains('last_mes') && mesEl.getAttribute('is_user') !== 'true' && !mesEl.classList.contains('dt-keep')) return true;
    return false;
}

// ---------- no reply ([read] / [unread]) ----------
// Only replies made in messenger mode count. The saved text stays as it is; only the view changes.
function noReplyKind(msg) {
    if (!msg || msg.is_user || msg.is_system || !msg.extra?.[MODULE]) return null;
    const raw = String(msg.mes || '');
    if (!raw.includes('[')) return null;
    if (nrCache.has(raw)) return nrCache.get(raw);
    if (nrCache.size > 500) nrCache.clear();
    const kind = readNoReply(raw);
    nrCache.set(raw, kind);
    return kind;
}
// Called on every change in the chat (streaming too), so the answer is kept per text.
const nrCache = new Map();
function readNoReply(raw) {
    // Info boxes and fenced blocks a preset adds may sit beside the mark; real words beside it mean it is a normal reply.
    const rest = raw.replace(/```[\s\S]*?```/g, '').replace(/<(\w+)[^>]*>[\s\S]*?<\/\1>/g, m => (NO_REPLY_RE.test(m.replace(/<[^>]*>/g, '').trim()) ? m.replace(/<[^>]*>/g, '') : ''));
    let kind = null;
    for (const p of rest.split(/\n\s*\n/)) {
        const line = p.replace(/<[^>]*>/g, '').trim();
        if (!line) continue;
        const m = line.match(NO_REPLY_RE);
        if (!m) return null;
        kind = /un|안/i.test(m[1]) ? 'unread' : 'read';
    }
    return kind;
}
function lastNoReply() {
    const chat = ctx().chat || [];
    for (let i = chat.length - 1; i >= 0; i--) {
        const m = chat[i];
        if (!m || m.is_system) continue;
        return m.is_user ? null : noReplyKind(m);
    }
    return null;
}
function queuePaint() {
    if (state.paintQueued) return;
    state.paintQueued = true;
    requestAnimationFrame(() => { state.paintQueued = false; paintNoReply(); hideAlertMarks(); paintReacts(); });
}
// Works with messenger mode on or off: on, the message is hidden; off, a small grey line stands in for it.
function paintNoReply() {
    try {
        const chat = ctx().chat || [];
        document.querySelectorAll('#chat .mes').forEach(el => {
            const msg = chat[Number(el.getAttribute('mesid'))];
            const kind = el.querySelector('.edit_textarea') ? null : noReplyKind(msg);
            let line = el.querySelector(':scope .dt-nr-line');
            if (!kind) {
                if (el.classList.contains('dt-noreply')) el.classList.remove('dt-noreply');
                line?.remove();
                return;
            }
            if (!el.classList.contains('dt-noreply')) el.classList.add('dt-noreply');
            const label = t(kind === 'unread' ? 'nrLineUnread' : 'nrLineRead', { name: String(msg.name || '') });
            if (!line) {
                const text = el.querySelector('.mes_text');
                if (!text) return;
                line = h('div', { class: 'dt-nr-line' });
                text.after(line);
            }
            if (line.textContent !== label) line.textContent = label;
        });
    } catch (e) {
        console.error('[Double Text] no reply', e);
    }
}

// ---------- emoji reactions (0.1.40) ----------
// The [react: …] mark stays in the saved reply; on screen it is hidden inside texting parts (CSS).
function tagReactMarks(text) {
    // The first text on screen, outside code; another extension's text or a translation view may not start with it.
    const walker = document.createTreeWalker(text, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        if (n.parentElement?.closest('.dt-react-tag')) return; // already hidden
        if (n.parentElement?.closest('code, pre')) continue;
        if (!n.textContent.trim()) continue;
        const m = n.textContent.match(REACT_TEXT_RE);
        if (!m || !REACT_EMOJI_RE.test(m[1].trim())) return;
        const start = n.textContent.indexOf('[');
        const after = n.splitText(start);
        after.splitText(m[0].length - start);
        const span = h('span', { class: 'dt-react-tag' });
        after.replaceWith(span);
        span.append(after);
        return;
    }
}
// The character's reaction in a reply's own text (only replies made in texting).
function charReactOf(msg) {
    if (!msg || msg.is_user || msg.is_system || msgMode(msg) !== 'text') return null;
    const m = String(msg.mes || '').match(REACT_START_RE);
    const e = m ? m[1].trim() : '';
    return e && REACT_EMOJI_RE.test(e) ? e : null;
}
// Which of my messages each reaction lands on: the last one right before that reply.
function charReactMap() {
    const chat = ctx().chat || [];
    const map = new Map();
    for (let i = 1; i < chat.length; i++) {
        const e = charReactOf(chat[i]);
        if (!e) continue;
        let j = i - 1;
        while (j >= 0 && chat[j]?.is_system) j--;
        if (j >= 0 && chat[j]?.is_user) map.set(j, e);
    }
    return map;
}
function myReacts(msg) {
    const re = msg?.extra?.[MODULE]?.re;
    return re && typeof re === 'object' ? re : null;
}
const normText = (s) => String(s || '').replace(/\s+/g, ' ').trim();
// A short fingerprint of the saved text: an edit changes it, a display-only change (a translation view) does not.
function textMark(s) {
    let x = 5381;
    const str = String(s || '');
    for (let i = 0; i < str.length; i++) x = ((x * 33) ^ str.charCodeAt(i)) >>> 0;
    return x.toString(36);
}
function bubbleText(bubble) {
    let s = '';
    for (const n of bubble.childNodes) {
        if (n.nodeType === 1 && (n.classList.contains('dt-reacts') || n.classList.contains('dt-react-tag'))) continue;
        if (n.nodeType === 1) { const c = n.cloneNode(true); c.querySelectorAll('.dt-react-tag').forEach(x => x.remove()); s += ` ${c.textContent}`; } else s += n.textContent;
    }
    return normText(s);
}
// My reactions on the replies this reply answers (the replies right before my newest messages; for a text the
// character sends first, its own latest texts), as a short list for the AI. Read each time, never "already told".
function reactedText(type) {
    const chat = ctx().chat || [];
    let i = chat.length - 1;
    if ((type === 'swipe' || type === 'regenerate') && i >= 0 && !chat[i]?.is_user) i--;
    while (i >= 0 && (chat[i]?.is_system || chat[i]?.is_user)) i--;
    const out = [];
    for (; i >= 0; i--) {
        const m = chat[i];
        if (!m || m.is_user) break;
        if (m.is_system) continue;
        const re = myReacts(m);
        if (!re) continue;
        const keys = Object.keys(re).map(Number).filter(Number.isFinite).sort((a, b) => b - a);
        for (const k of keys) {
            const r = re[k];
            if (r?.m && r.m !== textMark(m.mes)) continue; // edited since: no longer shown, not told either
            if (r && typeof r.e === 'string' && r.e) out.unshift(`${r.e} on "${String(r.k || '').slice(0, REACT_KEEP)}${String(r.k || '').length >= REACT_KEEP ? '…' : ''}"`);
        }
    }
    return out.slice(-6).join('; ');
}
function paintReacts() {
    try {
        const chat = ctx().chat || [];
        const chars = charReactMap();
        document.querySelectorAll('#chat .mes.dt-sms').forEach(el => {
            const id = Number(el.getAttribute('mesid'));
            paintReactsFor(el, chat[id], chars.get(id) || null);
        });
    } catch (e) {
        console.error('[Double Text] reactions', e);
    }
}
function paintReactsFor(mesEl, msg, charEmoji) {
    if (!msg) return;
    if (charEmoji === undefined) {
        const chat = ctx().chat || [];
        const id = Number(mesEl.getAttribute('mesid'));
        let j = id + 1;
        while (j < chat.length && chat[j]?.is_system) j++;
        charEmoji = msg.is_user && chat[j] ? charReactOf(chat[j]) : null;
    }
    const bubbles = [...mesEl.querySelectorAll('.mes_text > .dt-wrap > .dt-row > .dt-bubble[data-bi]')];
    const mine = myReacts(msg);
    bubbles.forEach((b, idx) => {
        const want = [];
        const r = mine?.[b.dataset.bi];
        // My reaction stays with the bubble it was put on; if the message was edited since, it is not shown.
        if (r?.e && (!r.m || r.m === textMark(msg.mes))) want.push(['mine', r.e]);
        if (charEmoji && idx === bubbles.length - 1) want.push(['char', charEmoji]);
        const sig = want.map(w => w.join(':')).join('|');
        let box = b.querySelector(':scope > .dt-reacts');
        if ((box?.dataset.sig || '') === sig) return;
        box?.remove();
        b.classList.toggle('dt-has-react', !!want.length);
        if (!want.length) return;
        box = h('span', { class: 'dt-reacts', 'data-sig': sig },
            ...want.map(([who, e]) => h('span', { class: `dt-react dt-react-${who}`, title: t(who === 'mine' ? 'reactMine' : 'reactChar'), text: e })));
        b.append(box);
    });
}
// The row of reactions above (or below) a bubble.
function openPicker(bubble) {
    closePicker();
    const mesEl = bubble.closest('.mes');
    const id = Number(mesEl?.getAttribute('mesid'));
    const msg = ctx().chat?.[id];
    if (!msg || msg.is_system || !msg.extra?.[MODULE] || shouldSkip(mesEl)) return;
    const bi = bubble.dataset.bi;
    const key = chatKey();
    const cur = myReacts(msg)?.[bi]?.e;
    const swipe = Number(msg.swipe_id) || 0;
    const mark = textMark(msg.mes);
    const box = h('div', { class: 'dt-react-pick', role: 'dialog', 'aria-label': t('reactAdd') },
        ...REACTS.map(e => h('button', {
            type: 'button', class: e === cur ? 'dt-on' : '', 'aria-label': e, 'aria-pressed': String(e === cur),
            onclick: () => {
                closePicker();
                // The same reply as when the row opened (another extension may have swiped or edited it meanwhile).
                if ((Number(msg.swipe_id) || 0) !== swipe || textMark(msg.mes) !== mark) return;
                setReact(key, id, msg, bi, e, bubbleText(bubble));
            },
        }, e)));
    document.body.append(box);
    const r = bubble.getBoundingClientRect();
    const bw = box.offsetWidth;
    const bh = box.offsetHeight;
    let top = r.top - bh - 6;
    if (top < 8) top = r.bottom + 6;
    let left = msg.is_user ? r.right - bw : r.left;
    left = Math.max(8, Math.min(left, window.innerWidth - bw - 8));
    box.style.top = `${Math.round(top)}px`;
    box.style.left = `${Math.round(left)}px`;
    bubble.classList.add('dt-react-target');
    const away = (e) => { if (!box.contains(e.target)) closePicker(); };
    const esc = (e) => { if (e.key === 'Escape') closePicker(); };
    const chatEl = document.getElementById('chat');
    document.addEventListener('pointerdown', away, true);
    document.addEventListener('keydown', esc, true);
    chatEl?.addEventListener('scroll', closePicker, { passive: true });
    window.addEventListener('resize', closePicker);
    state.picker = {
        box, bubble, close: () => {
            document.removeEventListener('pointerdown', away, true);
            document.removeEventListener('keydown', esc, true);
            chatEl?.removeEventListener('scroll', closePicker);
            window.removeEventListener('resize', closePicker);
        },
    };
    box.querySelector('button')?.focus({ preventScroll: true });
}
function closePicker() {
    const p = state.picker;
    if (!p) return;
    state.picker = null;
    p.close();
    p.box.remove();
    p.bubble.classList.remove('dt-react-target');
}
// Put my reaction on (or take it off) one bubble. Only marked messages: an old chat's unmarked message would
// change which messages count as texting if it got a mark now.
function setReact(key, id, msgObj, bi, e, text) {
    if (!key || key !== chatKey()) return;
    const msg = ctx().chat?.[id];
    if (!msg || msg !== msgObj || msg.is_system) return;
    const mark = msg.extra?.[MODULE];
    if (!mark || typeof mark !== 'object') return;
    const re = { ...(myReacts(msg) || {}) };
    if (re[bi]?.e === e) delete re[bi];
    else re[bi] = { e, k: text.slice(0, REACT_KEEP), m: textMark(msg.mes) };
    if (Object.keys(re).length) mark.re = re; else delete mark.re;
    // A reply keeps it per swipe (SillyTavern copies extra into the swipe when you swipe away; this keeps both in step).
    const info = !msg.is_user && Array.isArray(msg.swipe_info) ? msg.swipe_info[Number(msg.swipe_id) || 0] : null;
    if (info && typeof info === 'object') {
        if (!info.extra || typeof info.extra !== 'object') info.extra = {};
        info.extra[MODULE] = structuredClone(mark);
    }
    const el = document.querySelector(`#chat .mes[mesid="${id}"]`);
    if (el) paintReactsFor(el, msg);
    saveRoom(key);
}
// ---------- saving the chat right away (②: room checked, then SillyTavern's own saveChat in the same step) ----------
// Never saveMetadata / getContext().saveChat (they save "the chat open a moment later"). Group chats and pages
// where script.js cannot be reached are not saved here: the change rides along with SillyTavern's next save.
const ST_SCRIPT = new URL('../../../../script.js', import.meta.url).href;
let stScriptLoad = null;
function stScript() {
    if (!stScriptLoad) {
        stScriptLoad = (async () => {
            const tag = [...document.querySelectorAll('script[type="module"][src]')].some(el => el.src === ST_SCRIPT);
            if (!tag) return null; // a different address would run SillyTavern a second time
            const m = await import(ST_SCRIPT);
            return typeof m.saveChat === 'function' && typeof m.isChatSaving === 'boolean' ? m : null;
        })().catch((e) => { console.warn('[Double Text] save unavailable', e); return null; });
    }
    return stScriptLoad;
}
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
let roomSave = Promise.resolve();
let roomSaveWaiting = false;
let roomSaveKey = '';
function saveRoom(key) {
    roomSaveKey = key; // the waiting save is for the newest request's chat (an older chat's change rides along later)
    if (roomSaveWaiting) return; // one waiting save is enough: it takes the page as it is then
    roomSaveWaiting = true;
    roomSave = roomSave.then(async () => {
        roomSaveWaiting = false;
        const key = roomSaveKey;
        const m = await stScript();
        if (!m) return;
        for (let i = 0; i < 30 && m.isChatSaving; i++) await sleep(100);
        // Still saving, or a reply is being written: SillyTavern saves when it is done, with this in it.
        if (m.isChatSaving || isGenerating()) return;
        if (!roomMeta(key)) return; // another chat now, an empty or half-open chat, or a group
        await m.saveChat();
    }).catch(e => console.error('[Double Text] save', e));
}

function decorate(mesEl, force = false) {
    try {
        const id = Number(mesEl.getAttribute('mesid'));
        const msg = ctx().chat?.[id];
        const text = mesEl.querySelector('.mes_text');
        if (!msg || !text || msg.is_system || shouldSkip(mesEl)) return;
        if (noReplyKind(msg) || !mesEl.classList.contains('dt-sms')) { unwrap(text); return; }
        setAvatarName(mesEl, msg);
        if (charReactOf(msg)) tagReactMarks(text);
        // In a texting part every message is split; an unmarked reply there is still being written.
        const split = true;
        const actions = msg.is_user || (split && settings().style === 'action');
        const time = formatTime(msg, id);
        const firstTag = !msg.is_user && msgFirst(msg) && settings().firstTag;
        const sig = `${split ? 's' : 'w'}${actions ? 'a' : 'n'}${msg.is_user ? 'u' : 'c'}${firstTag ? 'f' : ''}|${time}`;
        const existing = text.querySelector(':scope > .dt-wrap');
        if (existing && !force && existing.dataset.sig === sig) { paintReactsFor(mesEl, msg); applyReveal(mesEl); return; }
        if (existing) unwrap(text);

        const nodes = [...text.childNodes];
        if (!nodes.length) return;
        const groups = [];
        if (!split) {
            groups.push(nodes);
        } else {
            let cur = [];
            const flush = () => { if (cur.length) groups.push(cur); cur = []; };
            for (const n of nodes) {
                if (isBlockNode(n)) { flush(); groups.push([n]); } else cur.push(n);
            }
            flush();
        }
        const useful = groups.filter(g => g.some(n => hasVisible(n)));
        if (!useful.length) return;

        const wrap = h('div', { class: 'dt-wrap', 'data-sig': sig });
        const rows = [];
        let bubbleN = 0; // bubbles only (not actions, info or panels): my reactions are kept by this number
        const items = []; // rows and hidden leftovers, in their original order (unwrap puts them back the same way)
        let infoBody = null;
        for (const g of groups) {
            if (!useful.includes(g)) {
                // Nothing to see: inside an open info line it stays there, otherwise it is kept hidden in place.
                for (const n of g) { if (infoBody) infoBody.append(n); else items.push(n); }
                continue;
            }
            if (split && isPanelGroup(g, settings().panels === 'fold')) {
                infoBody = null;
                const panel = h('div', { class: 'dt-panel' });
                for (const n of g) panel.append(n);
                const row = h('div', { class: 'dt-row dt-row-panel' }, panel);
                rows.push(row); items.push(row);
                continue;
            }
            const info = split && g.some(n => !isBlankNode(n)) && g.every(n => isBlankNode(n) || isInfoNode(n));
            if (info) {
                // Neighbouring info blocks share one folded line.
                if (!infoBody) {
                    infoBody = h('div', { class: 'dt-info-body' });
                    const toggle = h('button', { class: 'dt-info-toggle', type: 'button', 'aria-expanded': 'false' }, t('infoLabel'));
                    const row = h('div', { class: 'dt-row dt-row-info' }, h('div', { class: 'dt-info' }, toggle, infoBody));
                    rows.push(row); items.push(row);
                }
                for (const n of g) infoBody.append(n);
                continue;
            }
            infoBody = null;
            const action = actions && isActionGroup(g);
            const bubble = h('div', { class: action ? 'dt-action' : 'dt-bubble' });
            for (const n of g) bubble.append(n);
            const row = h('div', { class: `dt-row${action ? ' dt-row-action' : ''}` }, bubble);
            if (!action) {
                bubble.dataset.bi = String(bubbleN++);
                row.append(svgEl('button', 'dt-react-btn', SVG_SMILE, { type: 'button', 'aria-label': t('reactAdd'), title: t('reactAdd') }));
            }
            rows.push(row); items.push(row);
        }
        const lastBubbleRow = [...rows].reverse().find(r => !r.classList.contains('dt-row-action') && !r.classList.contains('dt-row-info') && !r.classList.contains('dt-row-panel'));
        // Info blocks hidden (a setting, CSS only): a small mark beside the time opens them. Always built, so the setting needs no redraw.
        if (lastBubbleRow && rows.some(r => r.classList.contains('dt-row-info'))) {
            wrap.classList.add('dt-has-info');
            lastBubbleRow.append(svgEl('button', 'dt-info-mark', SVG_NOTE, { type: 'button', 'aria-label': t('infoOpen'), title: t('infoOpen'), 'aria-expanded': 'false' }));
        }
        if (time && lastBubbleRow) lastBubbleRow.append(h('span', { class: 'dt-time', text: time }));
        // "Texted first": a small label above the first bubble (on the row, so it shows with that bubble).
        const firstBubbleRow = rows.find(r => r.querySelector(':scope > .dt-bubble'));
        if (firstTag && firstBubbleRow) { firstBubbleRow.classList.add('dt-row-first'); firstBubbleRow.dataset.tag = t('firstTag'); }
        wrap.append(...items);
        text.append(wrap);
        paintReactsFor(mesEl, msg);
        applyReveal(mesEl);
    } catch (e) {
        console.error('[Double Text] decorate', e);
        try { unwrap(mesEl.querySelector('.mes_text')); } catch { /* ignore */ }
    }
}
function unwrap(text) {
    if (!text) return;
    const wrap = text.querySelector(':scope > .dt-wrap');
    if (!wrap) return;
    for (const child of [...wrap.childNodes]) {
        if (child.nodeType === 1 && child.classList.contains('dt-row')) {
            const b = child.querySelector(':scope > .dt-bubble, :scope > .dt-action, :scope > .dt-panel, :scope > .dt-info > .dt-info-body');
            b?.querySelectorAll(':scope > .dt-reacts').forEach(x => x.remove());
            if (b) while (b.firstChild) text.insertBefore(b.firstChild, wrap);
        } else if (!(child.nodeType === 1 && child.classList.contains('dt-typing-row'))) {
            text.insertBefore(child, wrap);
        }
    }
    wrap.remove();
}
// With the avatar above the bubbles the name sits beside the avatar (the name row stays for the buttons).
function setAvatarName(mesEl, msg) {
    const box = mesEl.querySelector('.mesAvatarWrapper');
    if (!box) return;
    let el = box.querySelector(':scope > .dt-avname');
    if (!el) { el = h('span', { class: 'dt-avname' }); box.append(el); }
    const name = String(msg.name || '');
    if (el.textContent !== name) el.textContent = name;
}
// ---------- texting parts ----------
// A texting part is a run of messages made while 📱 was on: marked replies (extra.double_text), my marked texts,
// and, for chats from before 0.1.16 (only replies were marked), my messages right before a marked reply.
// Everything here is on screen only.
function segMembers() {
    const chat = ctx().chat || [];
    // Each entry is the part's mode ('talk' / 'text') or false.
    const inSeg = new Array(chat.length).fill(false);
    let run = [];
    // My messages before a marked reply: if any of them is marked, only those (newer chats); else all (older chats).
    const closeRun = (replyMode) => {
        if (replyMode && run.length && !run.some(i => chat[i].extra?.[MODULE])) run.forEach(i => { inSeg[i] = replyMode; });
        run = [];
    };
    for (let i = 0; i < chat.length; i++) {
        const m = chat[i];
        if (!m || m.is_system) { closeRun(false); continue; }
        const mode = msgMode(m);
        inSeg[i] = mode || false;
        if (m.is_user) run.push(i); else closeRun(mode);
    }
    closeRun(false);
    // The reply being written right now joins the part it answers.
    const last = chat.length - 1;
    if (state.on && last >= 0 && document.body.classList.contains('dt-gen') && chat[last] && !chat[last].is_user && !chat[last].is_system) inSeg[last] = state.mode;
    return inSeg;
}
function clearPart(el) {
    unwrap(el.querySelector('.mes_text'));
    el.querySelectorAll(':scope .dt-avname, :scope > .dt-day, :scope > .dt-sms-top, :scope > .dt-sms-end, :scope > .dt-talk-start').forEach(x => x.remove());
    el.classList.remove('dt-sms', 'dt-talk', 'dt-sms-first', 'dt-sms-last', 'dt-sms-closed', 'dt-unread', 'dt-cont', 'dt-fresh', 'dt-tools-open', 'dt-newday');
}
// light: class changes only (used while a reply streams in, when bubbles are not split).
function scanChat(force = false, light = false) {
    if (!state.ready) return;
    const inSeg = segMembers();
    const els = document.querySelectorAll('#chat .mes');
    if (!inSeg.some(Boolean) && !document.querySelector('#chat .mes.dt-sms')) { queueStick(); return; }
    els.forEach((el) => {
        const mode = el.getAttribute('is_system') !== 'true' ? inSeg[Number(el.getAttribute('mesid'))] : false;
        if (!mode) { if (el.classList.contains('dt-sms')) clearPart(el); return; }
        if (!el.classList.contains('dt-sms')) el.classList.add('dt-sms');
        const talk = mode === 'talk';
        if (el.classList.contains('dt-talk') !== talk) el.classList.toggle('dt-talk', talk);
        if (!light) decorate(el, force);
    });
    refreshParts(inSeg);
    refreshRuns();
    refreshUnread();
    queueStick();
}
// Box edges: a header and start date on the first message, "ended" under the last one, day lines in between.
function refreshParts(inSeg) {
    const chat = ctx().chat || [];
    // While texting, a no-reply message is hidden, so it does not count as an edge.
    const shown = i => !!chat[i] && !chat[i].is_system && !(state.on && noReplyKind(chat[i]));
    const near = (id, step) => { for (let i = id + step; i >= 0 && i < chat.length; i += step) if (shown(i)) return i; return -1; };
    const story = settings().clock === 'story';
    document.querySelectorAll('#chat .mes.dt-sms').forEach((el) => {
        const id = Number(el.getAttribute('mesid'));
        const prev = near(id, -1);
        const next = near(id, 1);
        const mode = inSeg[id];
        const talk = mode === 'talk';
        // A part ends where the mode changes too (short chat → texting).
        const first = prev < 0 || inSeg[prev] !== mode;
        const last = next < 0 || inSeg[next] !== mode;
        const closed = last && (next >= 0 || !state.on || state.mode !== mode);
        el.classList.toggle('dt-sms-first', first);
        el.classList.toggle('dt-sms-last', last);
        el.classList.toggle('dt-sms-closed', closed);
        // header + start date
        let top = el.querySelector(':scope > .dt-sms-top');
        // Short chat: no contact header, a thin "💬 Short chat" line instead.
        let talkTop = el.querySelector(':scope > .dt-talk-start');
        if (first && talk) {
            top?.remove();
            top = null;
            if (!talkTop) { talkTop = h('div', { class: 'dt-talk-start', 'aria-hidden': 'true' }, h('span')); el.prepend(talkTop); }
            setText(talkTop.firstElementChild, t('talkStart'));
        } else {
            talkTop?.remove();
        }
        if (first && !talk) {
            if (!top) {
                top = h('div', { class: 'dt-sms-top', 'aria-hidden': 'true' },
                    h('div', { class: 'dt-sms-head' },
                        h('img', { class: 'dt-sms-av', alt: '' }),
                        h('div', { class: 'dt-sms-who' }, h('div', { class: 'dt-sms-name' }), h('div', { class: 'dt-sms-sub' }))),
                    h('div', { class: 'dt-sms-start' }));
                el.prepend(top);
            }
            const { name, src } = charInfo();
            const img = top.querySelector('.dt-sms-av');
            if (src && img.getAttribute('src') !== src) img.setAttribute('src', src);
            img.style.display = src ? '' : 'none';
            setText(top.querySelector('.dt-sms-name'), name);
            setText(top.querySelector('.dt-sms-sub'), t('headSub'));
            setText(top.querySelector('.dt-sms-start'), startLabel(id, story));
        } else if (top) {
            top.remove();
        }
        // day line when the day changes inside the part
        let label = '';
        if (!first && prev >= 0) {
            if (story) {
                const st = storyAt(id);
                if (st?.day && storyAt(prev)?.dayKey !== st.dayKey) label = st.day;
            } else {
                const d = dayOf(chat[id]);
                if (d && dayKey(dayOf(chat[prev])) !== dayKey(d)) label = dayLabel(d);
            }
            // a long gap between two messages: "3 hours later" (screen only). With info-block times only in a
            // real-time chat, where the story moves with the real clock.
            if (!story || (rtHere() && !talk)) {
                const gapMin = settings().gapLine;
                const gap = gapMin > 0 ? minsBetween(chat[prev], chat[id]) : null;
                if (gap !== null && gap >= gapMin) label = [label, gapText(gap)].filter(Boolean).join(' · ');
            }
        }
        let line = el.querySelector(':scope > .dt-day');
        if (label) {
            if (!line) { line = h('div', { class: 'dt-day', 'aria-hidden': 'true' }, h('span')); el.prepend(line); }
            setText(line.firstElementChild, label);
        } else {
            line?.remove();
        }
        el.classList.toggle('dt-newday', !!label);
        // "ended"
        let end = el.querySelector(':scope > .dt-sms-end');
        if (closed) {
            if (!end) { end = h('div', { class: 'dt-sms-end', 'aria-hidden': 'true' }, h('span')); el.append(end); }
            setText(end.firstElementChild, t(talk ? 'talkEnd' : 'smsEnd'));
        } else {
            end?.remove();
        }
    });
}
// ---------- sticky box header ----------
// While a box's own header has scrolled above the chat and the box is still in view, a copy of the header stays at
// the top of the chat. It lives in #sheld (beside #chat, never inside it) and lets taps through.
function queueStick() {
    if (state.stickQueued) return;
    state.stickQueued = true;
    requestAnimationFrame(() => {
        state.stickQueued = false;
        paintStick();
    });
}
function paintStick() {
    try {
        const chatEl = document.getElementById('chat');
        let bar = document.getElementById('dt_stick');
        const firsts = chatEl ? chatEl.querySelectorAll(':scope > .mes.dt-sms.dt-sms-first:not(.dt-talk)') : [];
        const cr = chatEl?.getBoundingClientRect();
        if (!firsts.length || !cr || cr.height < 80) { bar?.remove(); return; }
        let hit = null;
        for (const f of firsts) {
            const head = f.querySelector(':scope > .dt-sms-top .dt-sms-head');
            if (!head) continue;
            if (head.getBoundingClientRect().top >= cr.top) break; // this header (and every later one) is still in view
            let end = f;
            for (let n = f; n && n.classList?.contains('dt-sms'); n = n.nextElementSibling) {
                end = n;
                if (n.classList.contains('dt-sms-last')) break;
            }
            if (end.getBoundingClientRect().bottom > cr.top + 70) hit = { f, head, end };
        }
        if (!hit) { bar?.remove(); return; }
        const sheld = chatEl.parentElement;
        if (!bar) {
            bar = h('div', { id: 'dt_stick', 'aria-hidden': 'true' },
                h('div', { class: 'dt-sms-head' },
                    h('img', { class: 'dt-sms-av', alt: '' }),
                    h('div', { class: 'dt-sms-who' }, h('div', { class: 'dt-sms-name' }), h('div', { class: 'dt-sms-sub' })),
                    h('span', { class: 'dt-stick-pill' })));
        }
        if (bar.parentElement !== sheld) sheld.append(bar);
        const src = hit.head.querySelector('.dt-sms-av')?.getAttribute('src') || '';
        const img = bar.querySelector('.dt-sms-av');
        if (src && img.getAttribute('src') !== src) img.setAttribute('src', src);
        img.style.display = src ? '' : 'none';
        setText(bar.querySelector('.dt-sms-name'), hit.head.querySelector('.dt-sms-name')?.textContent || '');
        const start = hit.f.querySelector(':scope > .dt-sms-top .dt-sms-start')?.textContent || '';
        setText(bar.querySelector('.dt-sms-sub'), [t('headSub'), start].filter(Boolean).join(' · '));
        const open = isTexting() && !hit.end.classList.contains('dt-sms-closed');
        const pill = bar.querySelector('.dt-stick-pill');
        setText(pill, t('chipMode'));
        pill.style.display = open ? '' : 'none';
        const hr = hit.head.getBoundingClientRect();
        const left = `${Math.round(hr.left)}px`, top = `${Math.round(cr.top)}px`, width = `${Math.round(hr.width)}px`;
        if (bar.style.left !== left) bar.style.left = left;
        if (bar.style.top !== top) bar.style.top = top;
        if (bar.style.width !== width) bar.style.width = width;
    } catch (e) {
        console.error('[Double Text] sticky header', e);
    }
}
function setText(el, text) { if (el && el.textContent !== text) el.textContent = text; }
function startLabel(id, story) {
    const msg = ctx().chat?.[id];
    if (story) {
        const st = storyAt(id);
        return [st?.day, st?.time].filter(Boolean).join(' · ');
    }
    const d = dayOf(msg);
    return [d ? dayLabel(d) : '', formatTime(msg, id)].filter(Boolean).join(' · ');
}
// Messages that follow one from the same sender hide their avatar and name, like a messenger.
function refreshRuns() {
    let prev = null;
    const chat = ctx().chat || [];
    document.querySelectorAll('#chat .mes').forEach((el) => {
        if (!el.classList.contains('dt-sms')) { el.classList.remove('dt-cont'); prev = null; return; }
        // A hidden no-reply message does not break the run around it.
        if (state.on && noReplyKind(chat[Number(el.getAttribute('mesid'))])) return;
        const key = `${el.getAttribute('is_user')}|${el.getAttribute('ch_name') || ''}`;
        // A text sent first came on its own later: it starts a new run, and the one before keeps its time.
        const id = Number(el.getAttribute('mesid'));
        const fresh = msgFirst(chat[id]) || (!!state.firstGen && !state.firstGen.swipe && id > state.firstGen.keep);
        el.classList.toggle('dt-fresh', fresh);
        // A new day or a new part starts a new run (avatar and name again); a text sent first too, unless set to join.
        const join = !fresh || settings().firstAvatar === 'hide';
        el.classList.toggle('dt-cont', key === prev && join && !el.classList.contains('dt-newday') && !el.classList.contains('dt-sms-first'));
        prev = key;
    });
    queueHangFix();
}
// A same-sender run shows its avatar hanging beside the bubbles (style.css). When the run is shorter than the
// avatar, space goes under the run's last message so the avatar never covers the next sender's message.
const hangObserver = typeof ResizeObserver === 'function' ? new ResizeObserver(() => queueHangFix()) : null;
const hangWatched = new WeakSet();
function queueHangFix() {
    if (state.hangQueued) return;
    state.hangQueued = true;
    requestAnimationFrame(() => {
        state.hangQueued = false;
        fixHangingAvatars();
    });
}
function fixHangingAvatars() {
    try {
        document.querySelectorAll('#chat .mes[data-dt-hang]').forEach((el) => {
            el.style.removeProperty('margin-bottom');
            el.removeAttribute('data-dt-hang');
        });
        if (!document.body.classList.contains('dt-av-top')) return;
        for (const start of document.querySelectorAll('#chat .mes.dt-sms:not(.dt-cont)')) {
            let end = start;
            while (end.nextElementSibling?.matches('.mes.dt-sms.dt-cont')) end = end.nextElementSibling;
            if (end === start) continue;
            for (const el of [start, end]) {
                if (hangObserver && !hangWatched.has(el)) { hangWatched.add(el); hangObserver.observe(el); }
            }
            const av = start.querySelector('.mesAvatarWrapper .avatar');
            if (!av || !av.getClientRects().length) continue;
            const over = av.getBoundingClientRect().bottom - end.getBoundingClientRect().bottom;
            if (over > 0.5) {
                end.style.setProperty('margin-bottom', `${Math.ceil(over)}px`, 'important');
                end.setAttribute('data-dt-hang', '');
            }
        }
    } catch (e) {
        console.error('[Double Text] avatar spacing', e);
    }
}
function onChatClick(e) {
    if (state.reveal) finishReveal();
    const target = /** @type {HTMLElement} */ (e.target);
    if (!target.closest?.('.mes.dt-sms')) return;
    // Reactions: the small button beside a bubble, or a reaction already there, opens the row of reactions.
    const reactAt = target.closest?.('.dt-react-btn, .dt-reacts');
    if (reactAt) {
        const b = reactAt.classList.contains('dt-reacts') ? reactAt.closest('.dt-bubble') : reactAt.closest('.dt-row')?.querySelector(':scope > .dt-bubble[data-bi]');
        if (b) openPicker(b);
        return;
    }
    const mark = target.closest?.('.dt-info-mark');
    if (mark) {
        const w = mark.closest('.dt-wrap');
        const open = !w.classList.contains('dt-info-open');
        w.classList.toggle('dt-info-open', open);
        mark.setAttribute('aria-expanded', String(open));
        return;
    }
    const infoBtn = target.closest?.('.dt-info-toggle');
    if (infoBtn) {
        const box = infoBtn.closest('.dt-info');
        const open = !box.classList.contains('dt-open');
        box.classList.toggle('dt-open', open);
        infoBtn.setAttribute('aria-expanded', String(open));
        return;
    }
    // Tap a bubble to show or hide that message's buttons and extension icons.
    const row = target.closest?.('.dt-row');
    if (!row || target.closest('a, button, input, textarea, select, summary, label, .dt-info, .dt-panel')) return;
    if (String(window.getSelection?.() || '').length) return;
    const mes = row.closest('.mes');
    if (!mes) return;
    // Phone: a quick second tap on the same bubble puts ❤️ on it (and undoes the first tap's buttons).
    const bubble = row.querySelector(':scope > .dt-bubble[data-bi]');
    const touch = Date.now() - state.lastTouch < 800;
    const now = Date.now();
    if (touch && bubble && state.lastTap?.bubble === bubble && now - state.lastTap.at < 350) {
        state.lastTap = null;
        mes.classList.toggle('dt-tools-open', state.lastTapWasOpen);
        const id = Number(mes.getAttribute('mesid'));
        const msg = ctx().chat?.[id];
        if (msg && !shouldSkip(mes)) setReact(chatKey(), id, msg, bubble.dataset.bi, REACTS[0], bubbleText(bubble));
        return;
    }
    state.lastTap = touch && bubble ? { bubble, at: now } : null;
    state.lastTapWasOpen = mes.classList.contains('dt-tools-open');
    const open = !mes.classList.contains('dt-tools-open');
    document.querySelectorAll('#chat .mes.dt-tools-open').forEach(el => el.classList.remove('dt-tools-open'));
    document.querySelectorAll('#chat .dt-row.dt-react-here').forEach(el => el.classList.remove('dt-react-here'));
    mes.classList.toggle('dt-tools-open', open);
    // The reaction button shows beside the bubble that was tapped.
    if (open) row.classList.add('dt-react-here');
}
function queueScan() {
    if (state.scanQueued || !state.ready) return;
    state.scanQueued = true;
    requestAnimationFrame(() => {
        state.scanQueued = false;
        // While a texting reply streams in, only the box edges move; bubbles are split when it is done.
        scanChat(false, document.body.classList.contains('dt-gen'));
    });
}
function refreshUnread() {
    document.querySelectorAll('#chat .mes.dt-unread').forEach(el => el.classList.remove('dt-unread'));
    const chat = ctx().chat || [];
    for (let i = chat.length - 1; i >= 0; i--) {
        const m = chat[i];
        if (!m || m.is_system) continue;
        if (!m.is_user) {
            // [unread]: the earlier messages stay unread.
            if (noReplyKind(m) === 'unread') continue;
            break;
        }
        document.querySelector(`#chat .mes.dt-sms:not(.dt-talk)[mesid="${i}"]`)?.classList.add('dt-unread');
    }
}

// ---------- arrival animation ----------
function rowsOf(mesEl) {
    return [...(mesEl?.querySelectorAll('.mes_text > .dt-wrap > .dt-row') || [])];
}
function applyReveal(mesEl) {
    const r = state.reveal;
    const id = Number(mesEl.getAttribute('mesid'));
    const rows = rowsOf(mesEl);
    const wrap = mesEl.querySelector('.mes_text > .dt-wrap');
    const active = r && r.id === id && r.chat === chatKey();
    rows.forEach((row, i) => row.classList.toggle('dt-hidden', !!active && i >= r.shown));
    wrap?.querySelector(':scope > .dt-typing-row')?.remove();
    if (active && r.shown < rows.length && wrap) {
        wrap.append(h('div', { class: 'dt-typing-row', 'aria-hidden': 'true' },
            h('div', { class: 'dt-bubble dt-typing' }, h('span'), h('span'), h('span'))));
    }
}
function startReveal() {
    const r = state.reveal;
    if (!r) return;
    const mesEl = document.querySelector(`#chat .mes[mesid="${r.id}"]`);
    const rows = rowsOf(mesEl);
    r.count = rows.length;
    if (r.count <= 1) { finishReveal(); return; }
    stepReveal();
}
function stepReveal() {
    const r = state.reveal;
    if (state.revealTimer) clearTimeout(state.revealTimer);
    if (!r || r.chat !== chatKey()) { finishReveal(); return; }
    const mesEl = document.querySelector(`#chat .mes[mesid="${r.id}"]`);
    if (!mesEl) { finishReveal(); return; }
    applyReveal(mesEl);
    keepBottom();
    const rows = rowsOf(mesEl);
    if (r.shown >= rows.length) { finishReveal(); return; }
    const p = PACE_MS[bubblePace()] || PACE_MS.normal;
    const next = rows[r.shown];
    const len = next?.classList.contains('dt-row-info') || next?.classList.contains('dt-row-panel') ? 0 : (next?.textContent || '').length;
    const delay = Math.min(p.max, p.base + len * p.per);
    state.revealTimer = setTimeout(() => { r.shown += 1; stepReveal(); }, delay);
}
function finishReveal() {
    if (state.revealTimer) clearTimeout(state.revealTimer);
    state.revealTimer = null;
    const r = state.reveal;
    state.reveal = null;
    if (r) {
        const mesEl = document.querySelector(`#chat .mes[mesid="${r.id}"]`);
        if (mesEl) { applyReveal(mesEl); keepBottom(); }
    }
}
function keepBottom() {
    const chatEl = document.getElementById('chat');
    if (!chatEl) return;
    if (chatEl.scrollHeight - chatEl.scrollTop - chatEl.clientHeight < 220) chatEl.scrollTop = chatEl.scrollHeight;
}

// ---------- texting extras (while 📱 is on) ----------
// A banner when a reply arrives while the chat is not being watched. On screen only; nothing is saved.
const isTexting = () => state.on && state.mode === 'text';

function charInfo() {
    const c = ctx();
    const ch = c.characters?.[c.characterId];
    // The last avatar shown in the chat follows per-chat pictures set by other extensions.
    const shown = [...document.querySelectorAll('#chat .mes[is_user="false"]:not([is_system="true"]) .avatar img')].pop();
    let src = shown?.getAttribute('src') || '';
    if (!src && ch?.avatar) {
        try { src = c.getThumbnailUrl?.('avatar', ch.avatar) || `/thumbnail?type=avatar&file=${encodeURIComponent(ch.avatar)}`; } catch { /* ignore */ }
    }
    return { name: String(ch?.name || ''), src };
}

// Day lines: a message starts a new day when its date differs from the previous message's (chat data,
// so messages that are not drawn yet still count).
function dayOf(msg) {
    try {
        const m = ctx().timestampToMoment?.(msg?.send_date);
        if (!m || !m.isValid?.()) return null;
        return new Date(m.valueOf());
    } catch { return null; }
}
function dayKey(d) { return d ? `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}` : ''; }
function dayLabel(d) {
    const opts = { month: 'long', day: 'numeric', weekday: 'long' };
    if (d.getFullYear() !== new Date().getFullYear()) opts.year = 'numeric';
    try { return d.toLocaleDateString(lang() === 'ko' ? 'ko-KR' : 'en-US', opts); } catch { return d.toDateString(); }
}
// ---------- story clock (Date & time: From info blocks) ----------
// Reads the story's date and time from the info block in the saved reply text. Display only: nothing is saved,
// so swipes and edits are picked up on the next redraw. Messages without one follow the one before them.
// Only labelled values, or values inside tags (where info blocks live), are trusted, so dates in dialogue are left alone.
const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
const parseCache = new Map();
const DATE_LABEL = /(날짜|일자|date)\s*[:：]?\s*$/i;
const TIME_LABEL = /(시간|시각|time|clock)\s*[:：]?\s*$/i;
function taggedText(raw) {
    const parts = [];
    const re = /<([A-Za-z][\w:-]*)[^>]*>([\s\S]*?)<\/\1\s*>/g;
    let m;
    while ((m = re.exec(raw))) parts.push(m[2]);
    const fence = /```[\s\S]*?```/g;
    while ((m = fence.exec(raw))) parts.push(m[0]);
    return parts.join('\n');
}
function findDate(text, needLabel) {
    const pats = [
        { re: /(\d{1,4})\s*[-./]\s*(\d{1,2})\s*[-./]\s*(\d{1,2})(?!\d)/g, f: m => [m[1], m[2], m[3]] },
        { re: /(\d{1,4})\s*년\s*(\d{1,2})\s*월\s*(\d{1,2})\s*일/g, f: m => [m[1], m[2], m[3]] },
        { re: new RegExp(`(${MONTHS.join('|')}|${MONTHS.map(x => x.slice(0, 3)).join('|')})\\.?\\s+(\\d{1,2})(?:st|nd|rd|th)?,?\\s+(\\d{1,4})(?!\\d)`, 'gi'), f: m => [m[3], monthNum(m[1]), m[2]] },
        { re: new RegExp(`(\\d{1,2})(?:st|nd|rd|th)?\\s+(${MONTHS.join('|')}|${MONTHS.map(x => x.slice(0, 3)).join('|')})\\.?,?\\s+(\\d{1,4})(?!\\d)`, 'gi'), f: m => [m[3], monthNum(m[2]), m[1]] },
    ];
    let best = null;
    for (const p of pats) {
        p.re.lastIndex = 0;
        let m;
        while ((m = p.re.exec(text))) {
            const [y, mo, d] = p.f(m).map(Number);
            if (!(y >= 1 && mo >= 1 && mo <= 12 && d >= 1 && d <= 31)) continue;
            const labelled = DATE_LABEL.test(text.slice(Math.max(0, m.index - 14), m.index).replace(/[^\S\n]*[\p{Extended_Pictographic}️]+[^\S\n]*/gu, ''));
            if (needLabel && !labelled) continue;
            // Short dotted numbers like "1.2.3" are versions or scores, not dates, unless labelled.
            if (!labelled && p === pats[0] && m[1].length < 3) continue;
            const cand = { y, mo, d, at: m.index, labelled };
            if (!best || (cand.labelled && !best.labelled) || (cand.labelled === best.labelled && cand.at < best.at)) best = cand;
        }
    }
    return best;
}
function monthNum(name) { return MONTHS.findIndex(x => x.startsWith(String(name).toLowerCase().slice(0, 3))) + 1; }
function findDayCount(text) {
    const m = /(\d{1,5})\s*일\s*차/.exec(text) || /\bday\s*(\d{1,5})\b/i.exec(text);
    return m ? Number(m[1]) : null;
}
function findTime(text, needLabel) {
    const re = /(오전|오후|AM|PM)?\s*(\d{1,2})\s*:\s*(\d{2})(?!\d)\s*(AM|PM|a\.m\.|p\.m\.)?|(오전|오후)?\s*(\d{1,2})\s*시(?!\s*간)(?:\s*(\d{1,2})\s*분)?/gi;
    let best = null;
    let m;
    while ((m = re.exec(text))) {
        const colon = m[2] !== undefined;
        let hh = Number(colon ? m[2] : m[6]);
        const mm = Number(colon ? m[3] : (m[7] ?? 0));
        const ampm = String((colon ? (m[1] || m[4]) : m[5]) || '').toLowerCase().replace(/\./g, '');
        if (ampm === '오후' || ampm === 'pm') { if (hh < 12) hh += 12; } else if ((ampm === '오전' || ampm === 'am') && hh === 12) hh = 0;
        if (!(hh >= 0 && hh <= 24 && mm >= 0 && mm <= 59)) continue;
        const labelled = TIME_LABEL.test(text.slice(Math.max(0, m.index - 14), m.index).replace(/[^\S\n]*[\p{Extended_Pictographic}️]+[^\S\n]*/gu, ''));
        if (needLabel && !labelled) continue;
        const cand = { hh: hh % 24, mm, labelled, at: m.index };
        if (!best || (cand.labelled && !best.labelled)) best = cand;
        if (best.labelled) break;
    }
    return best;
}
function parseStory(raw) {
    const key = String(raw || '');
    if (parseCache.has(key)) return parseCache.get(key);
    let out = null;
    try {
        const tagged = taggedText(key);
        const date = (tagged && findDate(tagged, false)) || findDate(key, true);
        const time = (tagged && findTime(tagged, false)) || findTime(key, true);
        const count = date ? null : findDayCount(tagged || '') ?? null;
        if (date || time || count) out = { date, time, count };
    } catch { out = null; }
    if (parseCache.size > 500) parseCache.clear();
    parseCache.set(key, out);
    return out;
}
function storyLabel(p) {
    if (p.date) {
        const { y, mo, d } = p.date;
        if (lang() === 'ko') return `${y}년 ${mo}월 ${d}일`;
        const name = MONTHS[mo - 1];
        return `${name[0].toUpperCase()}${name.slice(1)} ${d}, ${y}`;
    }
    return t('storyDay', { n: p.count });
}
function storyTime(tm) {
    const hh = String(tm.hh).padStart(2, '0');
    return `${hh}:${String(tm.mm).padStart(2, '0')}`;
}
// The story date and time in effect at message id: its own, or carried over from earlier messages.
function storyAt(id) {
    if (!state.stampMemo) {
        state.stampMemo = new Map();
        queueMicrotask(() => { state.stampMemo = null; });
    }
    const memo = state.stampMemo;
    if (memo.has(id)) return memo.get(id);
    const chat = ctx().chat || [];
    let day = null;
    let time = null;
    // Walk back until both are known (bounded, so long chats stay quick).
    for (let i = id, steps = 0; i >= 0 && steps < 300; i--, steps++) {
        const msg = chat[i];
        if (!msg || msg.is_system || msg.is_user) continue;
        const p = parseStory(msg.mes);
        if (!p) continue;
        if (!time && p.time) time = p.time;
        // Stop at the nearest message with a date, so an earlier day never lends its time to a later one.
        if (p.date || p.count) { day = p; break; }
    }
    const out = (day || time) ? {
        day: day ? storyLabel(day) : '',
        dayKey: day ? (day.date ? `${day.date.y}-${day.date.mo}-${day.date.d}` : `c${day.count}`) : '',
        time: time ? storyTime(time) : '',
    } : null;
    memo.set(id, out);
    return out;
}

// ---------- new-message banner ----------
// Shown when a reply arrives while the chat is not being watched (scrolled up, a panel or window open),
// or right after coming back to the page if it arrived while away. Swipe up or wait to close it.
function chatWatched() {
    const chatEl = document.getElementById('chat');
    if (!chatEl) return false;
    if (chatEl.scrollHeight - chatEl.scrollTop - chatEl.clientHeight > 300) return false;
    if (document.getElementById('dt_modal')) return false;
    const covering = document.querySelector('.drawer-content.openDrawer:not(.pinnedOpen), dialog[open], #character_popup[style*="flex"]');
    return !covering;
}
function firstLine(id) {
    const el = document.querySelector(`#chat .mes[mesid="${id}"] .dt-bubble:not(.dt-typing)`);
    let text = el?.textContent || '';
    if (!text.trim()) {
        const raw = String(ctx().chat?.[id]?.mes || '');
        text = raw.split(/\n\s*\n/).map(p => p.replace(/<[^>]*>/g, '').replace(/[*_~`]/g, '').trim()).find(Boolean) || '';
    }
    return text.replace(/\s+/g, ' ').trim();
}
function noteReply(id) {
    if (!isTexting()) return;
    const msg = ctx().chat?.[id];
    if (!msg || msg.is_user || msg.is_system) return;
    const item = { id: Number(id), chat: chatKey(), name: String(msg.name || '') };
    if (document.hidden) {
        state.away = state.away && state.away.chat === item.chat ? { ...item, count: state.away.count + 1 } : { ...item, count: 1 };
        return;
    }
    // Wait a moment so the bubbles exist and the reader's scroll position has settled.
    setTimeout(() => { if (!chatWatched()) showBanner(item, 0); }, 400);
}
function onVisibility() {
    if (document.hidden) return;
    const a = state.away;
    state.away = null;
    if (!a || !isTexting() || a.chat !== chatKey()) return;
    setTimeout(() => showBanner(a, a.count), 300);
}
function showBanner(item, awayCount) {
    if (!isTexting() || item.chat !== chatKey()) return;
    hideBanner(true);
    const { src } = charInfo();
    const text = firstLine(item.id);
    const banner = h('div', { id: 'dt_banner', role: 'status', 'aria-live': 'polite', tabindex: '0', title: t('bannerOpen') },
        src ? h('img', { class: 'dt-banner-av', alt: '', src }) : null,
        h('div', { class: 'dt-banner-body' },
            h('div', { class: 'dt-banner-top' },
                h('b', { text: item.name }),
                h('span', { text: awayCount > 1 ? t('bannerAway', { n: awayCount }) : t('bannerNow') })),
            h('div', { class: 'dt-banner-msg', text: text || '…' })));
    bindBannerGestures(banner, item);
    document.body.append(banner);
    requestAnimationFrame(() => banner.classList.add('dt-in'));
    armBannerTimer(4500);
}
function armBannerTimer(ms) {
    if (state.bannerTimer) clearTimeout(state.bannerTimer);
    state.bannerTimer = setTimeout(() => hideBanner(), ms);
}
function hideBanner(now = false) {
    if (state.bannerTimer) clearTimeout(state.bannerTimer);
    state.bannerTimer = null;
    const b = document.getElementById('dt_banner');
    if (!b) return;
    if (now) { b.remove(); return; }
    b.id = '';
    b.classList.remove('dt-in');
    b.classList.add('dt-out');
    setTimeout(() => b.remove(), 260);
}
function bindBannerGestures(el, item) {
    let startY = null;
    let moved = 0;
    const end = () => {
        if (startY === null) return;
        startY = null;
        el.style.transform = '';
        if (moved < -28) hideBanner();
        else armBannerTimer(2500);
    };
    el.addEventListener('pointerdown', (e) => {
        startY = e.clientY;
        moved = 0;
        if (state.bannerTimer) clearTimeout(state.bannerTimer);
        try { el.setPointerCapture(e.pointerId); } catch { /* ignore */ }
    });
    el.addEventListener('pointermove', (e) => {
        if (startY === null) return;
        moved = Math.min(0, e.clientY - startY);
        el.style.transform = `translate(-50%, ${moved}px)`;
    });
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    el.addEventListener('lostpointercapture', end);
    el.addEventListener('click', () => {
        if (moved < -8) return;
        hideBanner();
        const target = document.querySelector(`#chat .mes[mesid="${item.id}"]`);
        if (target) target.scrollIntoView({ block: 'start' });
        else { const c = document.getElementById('chat'); if (c) c.scrollTop = c.scrollHeight; }
    });
}
function refreshTexting() {
    document.body.classList.toggle('dt-texting', isTexting());
    if (!isTexting()) { hideBanner(true); state.away = null; }
}

// ---------- "a text came" (off by default) ----------
// While neither mode is on, the AI may end a reply with a [text start] line when {{char}} really texts {{user}} in
// the story. A note above the input asks before switching; nothing changes unless it is pressed. The line stays in
// the saved reply (as written) and is only hidden on screen.
function hasAlertMark(msg) {
    if (!msg || msg.is_user || msg.is_system) return false;
    const raw = String(msg.mes || '');
    if (!ALERT_RE.test(raw)) return false;
    // The mark counts on its own line (stars, tags or other markdown around it are fine).
    return raw.split('\n').some(l => ALERT_LINE_RE.test(l.replace(/<[^>]*>/g, '').trim()));
}
// The note shows for the last reply only, while it is the last message (sending anything or swiping it away ends it).
function alertTarget() {
    if (state.on || !settings().textAlert || isGenerating()) return null;
    const c = ctx();
    if (c.groupId) return null;
    const key = chatKey();
    const chat = c.chat || [];
    if (!key || !chat.length) return null;
    const id = chat.length - 1;
    const msg = chat[id];
    if (!hasAlertMark(msg)) return null;
    const tag = `${key}|${id}|${msg.swipe_id ?? 0}`;
    return tag === state.alertGone ? null : { id, tag };
}
function renderAlert(bar, alert) {
    const row = h('div', { class: 'dt-barrow' });
    const pill = h('button', { class: 'dt-pill dt-alert', type: 'button', onclick: () => setMode('text') },
        h('span', { class: 'dt-alert-emo', 'aria-hidden': 'true', text: '📱' }),
        h('span', { class: 'dt-status', text: t('alertText') }),
        h('b', { class: 'dt-alert-go', text: t('alertGo') }));
    const x = h('button', { class: 'dt-alert-x', type: 'button', 'aria-label': t('alertClose'), title: t('alertClose'), onclick: () => { state.alertGone = alert.tag; renderBar(); } }, '✕');
    row.append(pill, x);
    bar.append(row);
}
// "They texted you · Get it": the quiet time passed while the chat was closed (or the phone slept).
function renderLate(bar) {
    const row = h('div', { class: 'dt-barrow' });
    const name = ctx().name2 || '…';
    const pill = h('button', { class: 'dt-pill dt-alert dt-late', type: 'button', onclick: receiveLate },
        h('span', { class: 'dt-alert-emo', 'aria-hidden': 'true', text: '📱' }),
        h('span', { class: 'dt-status', text: t('lateText', { name }) }),
        h('b', { class: 'dt-alert-go', text: t('lateGo') }));
    const x = h('button', { class: 'dt-alert-x', type: 'button', 'aria-label': t('lateClose'), title: t('lateClose'), onclick: skipLate }, '✕');
    row.append(pill, x);
    bar.append(row);
}
// Hide the [text start] line on screen (display only). A line that is only the mark is hidden as a whole;
// a mark at the end of other text is wrapped and hidden.
function hideAlertMarks() {
    try {
        const chat = ctx().chat || [];
        document.querySelectorAll('#chat .mes').forEach(el => {
            const msg = chat[Number(el.getAttribute('mesid'))];
            if (!msg || !ALERT_RE.test(String(msg.mes || '')) || el.querySelector('.edit_textarea')) return;
            const text = el.querySelector('.mes_text');
            if (!text) return;
            for (const b of text.querySelectorAll('p, div, li, em, i, strong, b, span, code')) {
                if (b.closest('.dt-alert-mark')) continue;
                if (ALERT_LINE_RE.test(b.textContent.trim()) && !b.querySelector('img, video, iframe, button, input')) b.classList.add('dt-alert-mark');
            }
            const walker = document.createTreeWalker(text, NodeFilter.SHOW_TEXT);
            const hits = [];
            for (let n = walker.nextNode(); n; n = walker.nextNode()) {
                if (ALERT_RE.test(n.textContent) && !n.parentElement?.closest('.dt-alert-mark')) hits.push(n);
            }
            for (const n of hits) {
                const m = n.textContent.match(ALERT_RE);
                if (!m) continue;
                const after = n.splitText(m.index);
                after.splitText(m[0].length);
                const span = h('span', { class: 'dt-alert-mark' });
                after.replaceWith(span);
                span.append(after);
            }
        });
    } catch (e) {
        console.error('[Double Text] text alert mark', e);
    }
}

// ---------- status bar above the input ----------
function ensureBar() {
    let bar = document.getElementById('dt_bar');
    if (bar) return bar;
    const form = document.getElementById('send_form');
    if (!form?.parentElement) return null;
    bar = h('div', { id: 'dt_bar', role: 'status' });
    form.parentElement.insertBefore(bar, form);
    return bar;
}
function chipText() {
    const s = settings();
    if (s.restore?.kind === 'profile') return t('chipProfile');
    if (s.restore?.kind === 'preset') return t('chipPreset');
    return t(state.mode === 'talk' ? 'chipTalk' : 'chipMode');
}
// ---------- text-first button in the bar ----------
// Off: faded. On and counting: "Text-first 4 min" (or "soon"). On but not waiting: just the name.
function firstLabel() {
    const s = settings();
    if (!s.firstText) return { on: false, text: t('firstBtn') };
    const busy = !!state.firstGen && !state.firstGen.swipe;
    let text = t('firstBtn');
    if (!busy && state.firstTimer && state.firstEnd && state.firstChat === chatKey()) {
        const left = state.firstEnd - Date.now();
        text = left < 60000 ? t('firstBtnSoon') : t('firstBtnMin', { n: Math.ceil(left / 60000) });
        if (s.firstMax > 1) text += ` · ${firstStreak() + 1}/${s.firstMax}`;
    }
    return { on: true, text };
}
function firstButton(compact) {
    const s = settings();
    const { on, text } = firstLabel();
    const tip = on ? t('firstBtnTipOn', { n: firstBase() }) : t('firstBtnTipOff');
    const btn = h('button', {
        class: `dt-firstbtn${on ? ' dt-on' : ''}${compact ? ' dt-compact' : ''}`, type: 'button', 'aria-pressed': String(on),
        'aria-label': `${t('firstName')}: ${text}`, title: tip,
        onclick: () => setSetting('firstText', !settings().firstText),
    });
    btn.append(svgEl('span', 'dt-ficon', SVG_CLOCK, { 'aria-hidden': 'true' }), h('span', { class: 'dt-flabel', text }));
    return btn;
}
function updateFirstButton() {
    const btn = document.querySelector('#dt_bar .dt-firstbtn');
    if (!btn) return;
    const { text } = firstLabel();
    const label = btn.querySelector('.dt-flabel');
    if (label && label.textContent !== text) label.textContent = text;
    btn.setAttribute('aria-label', `${t('firstName')}: ${text}`);
}

function renderBar() {
    const bar = ensureBar();
    if (!bar) return;
    bar.replaceChildren();
    renderQueueButton();
    if (!state.on) {
        const alert = alertTarget();
        bar.classList.toggle('dt-shown', !!alert);
        if (alert) renderAlert(bar, alert);
        return;
    }
    bar.classList.add('dt-shown');

    if (state.queue.length && state.queueChat === chatKey()) {
        const q = h('div', { class: 'dt-queue' });
        state.queue.forEach((text, i) => {
            q.append(h('div', { class: 'dt-qrow' },
                h('button', { class: 'dt-qx', type: 'button', 'aria-label': t('removeQueued'), title: t('removeQueued'), onclick: () => removeQueued(i) }, '✕'),
                h('div', { class: 'dt-qbubble', text })));
        });
        q.append(h('div', { class: 'dt-note', text: t('queuedNote') }));
        bar.append(q);
    }

    if (state.firstLate && state.firstLate.chat === chatKey() && isTexting() && !isGenerating()) renderLate(bar);

    const row = h('div', { class: 'dt-barrow' });
    const generating = isGenerating() && document.body.classList.contains('dt-gen');
    const icon = svgEl('span', 'dt-icon', SVG_CHAT, { 'aria-hidden': 'true' });
    let status;
    const btns = [];
    if (generating) {
        status = h('span', { class: 'dt-status dt-typing-text' }, t('typing', { name: ctx().name2 || '…' }));
    } else if (state.timer) {
        status = h('span', { class: 'dt-status', id: 'dt_countdown' });
        btns.push(h('button', { class: 'dt-btn dt-primary', type: 'button', onclick: () => requestReply(true) }, t('replyNow')));
        btns.push(h('button', { class: 'dt-btn', type: 'button', onclick: () => { clearTimer(); renderBar(); } }, t('cancel')));
    } else if (lastIsUser()) {
        status = h('span', { class: 'dt-status', text: settings().replyMode === 'manual' ? t('manualHint') : chipText() });
        btns.push(h('button', { class: 'dt-btn dt-primary', type: 'button', onclick: () => requestReply(true) }, t('getReply')));
    } else if (isTexting() && lastNoReply()) {
        status = h('span', { class: 'dt-status', text: t(lastNoReply() === 'unread' ? 'nrBarUnread' : 'nrBarRead') });
    } else {
        status = h('span', { class: 'dt-status', text: chipText() });
    }
    const gear = svgEl('button', 'dt-gear', SVG_GEAR, { type: 'button', 'aria-label': t('quickSettings'), title: t('quickSettings'), onclick: openModal });
    const first = isTexting() && !ctx().groupId ? firstButton(btns.length > 0) : null;
    row.append(h('span', { class: 'dt-pill' }, icon, status), ...btns, ...(first ? [first] : []), gear);
    bar.append(row);
    updateCountdown();
}
function updateCountdown() {
    const el = document.getElementById('dt_countdown');
    if (!el || !state.timer) return;
    const n = Math.max(0, Math.ceil((state.timerEnd - Date.now()) / 1000));
    el.textContent = t('waitAuto', { n });
}

// Button shown while the AI is replying, so messages can be lined up. It sits where the send button was.
function renderQueueButton() {
    let btn = document.getElementById('dt_queue_send');
    const show = state.on && isGenerating();
    if (!show) { btn?.remove(); return; }
    if (btn) return;
    const right = document.getElementById('rightSendForm');
    if (!right) return;
    btn = h('div', { id: 'dt_queue_send', class: 'fa-solid fa-paper-plane interactable', title: t('queuedNote'), 'aria-label': t('queuedNote'), role: 'button', tabindex: '0' });
    btn.addEventListener('mousedown', e => e.preventDefault()); // keep the keyboard open
    btn.addEventListener('click', () => {
        // The first time, say what this button does (it waits for the reply instead of sending now).
        const st = settings();
        if (!st.queueHintSeen) { st.queueHintSeen = true; save(); toast('info', 'queueHint'); }
        queueFromInput();
    });
    // Same place as SillyTavern's own send button (the right end), so the thumb does not have to move.
    right.append(btn);
}

// ---------- toggle button ----------
// The 📱 button sits right after the input box (default) or next to the menu button, or only in the extensions (wand) menu when the user
// wants more room for the input box. The wand menu item is always there, so the mode can be turned on either way.
function ensureToggle() {
    let btn = document.getElementById('dt_toggle');
    const spot = settings().toggleSpot;
    if (spot === 'menu') {
        btn?.remove();
    } else {
        if (btn && btn.dataset.spot !== spot) { btn.remove(); btn = null; }
        if (!btn) {
            const box = document.getElementById(spot === 'right' ? 'rightSendForm' : 'leftSendForm');
            if (box) {
                btn = h('div', { id: 'dt_toggle', class: 'interactable', role: 'button', tabindex: '0', 'data-spot': spot, text: '📱' });
                btn.addEventListener('click', () => toggleMode());
                btn.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleMode(); } });
                const opts = document.getElementById('options_button');
                if (spot === 'right') box.prepend(btn);
                else if (opts && opts.parentElement === box) opts.after(btn);
                else box.append(btn);
            }
        }
        if (btn) {
            btn.title = t('toggleTitle');
            btn.setAttribute('aria-label', t('toggleTitle'));
            btn.setAttribute('aria-pressed', String(isTexting()));
            btn.classList.toggle('dt-active', isTexting());
            btn.classList.toggle('dt-disabled', !!ctx().groupId);
        }
    }
    ensureMenuItem();
}
// The wand menu item opens the settings window (pick a mode there).
function ensureMenuItem() {
    const menu = document.getElementById('extensionsMenu');
    if (!menu) return;
    let item = document.getElementById('dt_menu_item');
    if (!item) {
        item = h('div', { id: 'dt_menu_item', class: 'list-group-item flex-container flexGap5 interactable', role: 'button', tabindex: '0' },
            h('div', { class: 'fa-fw fa-solid fa-mobile-screen-button extensionsMenuExtensionButton' }),
            h('span', { class: 'dt-menu-label' }));
        item.addEventListener('click', () => openModal());
        item.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openModal(); } });
        menu.append(item);
    }
    item.querySelector('.dt-menu-label').textContent = t('menuSettings');
    item.title = t('menuSettings');
    item.classList.toggle('dt-active', state.on);
}

// ---------- settings UI (quick settings + extensions panel share one store) ----------
function seg(key, options) {
    const s = settings();
    return h('div', { class: 'dt-seg', role: 'group' }, options.map(([val, label]) =>
        h('button', { class: `dt-segbtn${s[key] === val ? ' dt-on' : ''}`, type: 'button', 'aria-pressed': String(s[key] === val), onclick: () => setSetting(key, val) }, label)));
}
function targetSelect(kind, cls) {
    const s = settings();
    const names = kind === 'preset' ? presetNames() : profileNames();
    const cur = kind === 'preset' ? s.preset : s.profile;
    const sel = h('select', { class: cls, 'aria-label': t(kind === 'preset' ? 'presetSelect' : 'profileSelect') });
    sel.append(h('option', { value: '', text: t('pickOne') }));
    const list = cur && !names.includes(cur) ? [cur, ...names] : names;
    for (const n of list) sel.append(h('option', { value: n, text: n }));
    sel.value = cur || '';
    sel.addEventListener('change', () => setSetting(kind, sel.value));
    return sel;
}
function switchDesc() {
    const s = settings();
    if (s.switchKind === 'none') return t('switchDescNone');
    if (s.restore?.name) return t('switchDescBack', { name: s.restore.name });
    return t('switchDescBackLater');
}
function langSelect(cls) {
    const sel = h('select', { class: cls, 'aria-label': t('langName') },
        h('option', { value: 'auto', text: t('langAuto') }),
        h('option', { value: 'en', text: 'English' }),
        h('option', { value: 'ko', text: '한국어' }));
    sel.value = settings().lang;
    sel.addEventListener('change', () => setSetting('lang', sel.value));
    return sel;
}

function setSetting(key, val) {
    const s = settings();
    if (key === 'waitSec') val = Math.min(30, Math.max(3, Number(val) || 8));
    if (key === 'firstMin') val = firstMinutes(val);
    if (key === 'firstMax') val = Math.min(FIRST_COUNT_MAX, Math.max(1, Math.round(Number(val)) || 1));
    if (key === 'gapLine') val = GAP_STEPS.includes(Number(val)) ? Number(val) : 60;
    s[key] = val;
    save();
    if (key === 'style') { applyPrompt(); scanChat(true); }
    if (key === 'replyLen' || key === 'reactChar') applyPrompt();
    if (key === 'askNoInfo' || key === 'textAlert') applyPrompt();
    if (['scheme', 'showMyAvatar', 'plainBg', 'hideThinking', 'swipeShow', 'avatarSpot', 'tail', 'infoView'].includes(key)) { applyLook(); scanChat(true); }
    if (key === 'clock' || key === 'panels' || key === 'firstTag' || key === 'firstAvatar' || key === 'gapLine') scanChat(true);
    if (key === 'firstText') state.firstHold = null;
    if (key === 'firstLate') state.firstLateGone = '';
    if (['firstText', 'firstMin', 'firstMax', 'firstPace', 'firstLate'].includes(key)) syncFirst(true);
    if (key === 'replyMode' && val === 'manual') clearTimer();
    if (key === 'toggleSpot') ensureToggle();
    renderAll();
}
async function editPrompt() {
    const c = ctx();
    const s = settings();
    const key = s.style === 'action' ? 'action' : 'talk';
    try {
        const res = await c.callGenericPopup(t(key === 'action' ? 'promptActionName' : 'promptTalkName'), c.POPUP_TYPE.INPUT, s.prompts[key], { rows: 8, wide: true });
        setTimeout(sizeModal, 700); // the popup's keyboard may have moved the page
        if (typeof res === 'string') {
            s.prompts[key] = res.trim() ? res : DEFAULT_PROMPTS[key];
            save();
            applyPrompt();
            renderAll();
        }
    } catch (e) { console.error('[Double Text] edit prompt', e); }
}

function section(name, desc, ...controls) {
    return h('div', { class: 'dt-sec' },
        h('div', { class: 'dt-name', text: name }),
        ...controls,
        desc ? h('div', { class: 'dt-desc', text: desc }) : null);
}
// Groups in the quick settings window open or closed: this browser only (not a setting).
function groupOpen(name, dflt) {
    try { const v = JSON.parse(localStorage.getItem(GROUPS_KEY) || '{}')[name]; return typeof v === 'boolean' ? v : dflt; } catch { return dflt; }
}
function setGroupOpen(name, open) {
    try {
        const all = JSON.parse(localStorage.getItem(GROUPS_KEY) || '{}') || {};
        all[name] = open;
        localStorage.setItem(GROUPS_KEY, JSON.stringify(all));
    } catch { /* ignore */ }
}
function group(name, label, dflt, ...children) {
    const open = groupOpen(name, dflt);
    const head = h('button', { class: 'dt-ghead', type: 'button', 'aria-expanded': String(open) },
        h('span', { text: label }), h('span', { class: 'dt-garrow', 'aria-hidden': 'true', text: '▾' }));
    const box = h('div', { class: `dt-group${open ? ' dt-open' : ''}` }, head, h('div', { class: 'dt-gbody' }, ...children));
    head.addEventListener('click', () => {
        const now = !box.classList.contains('dt-open');
        box.classList.toggle('dt-open', now);
        head.setAttribute('aria-expanded', String(now));
        setGroupOpen(name, now);
    });
    return box;
}
// One line: name (and a short note) on the left, small buttons on the right.
function line(name, note, control) {
    return h('div', { class: 'dt-sec dt-sec-row' },
        h('div', { class: 'dt-grow' }, h('div', { class: 'dt-name', text: name }), note ? (typeof note === 'string' ? h('div', { class: 'dt-desc', text: note }) : note) : null),
        control);
}
function modeCard() {
    const c = ctx();
    const blocked = !!c.groupId || !chatKey();
    const cur = state.on ? state.mode : null;
    const pick = (mode) => { if (!blocked) setMode(cur === mode ? null : mode); };
    const btn = (mode, emo, label) => h('button', {
        class: `dt-mbtn${cur === mode ? ' dt-on' : ''}`, type: 'button', 'aria-pressed': String(cur === mode), disabled: blocked || undefined, onclick: () => pick(mode),
    }, h('span', { class: 'dt-memo', 'aria-hidden': 'true', text: emo }), h('span', { text: label }));
    const now = h('span', { class: `dt-mnow${cur ? '' : ' dt-off'}`, text: cur === 'talk' ? t('nowTalk') : cur === 'text' ? t('nowText') : t('nowOff') });
    const off = h('button', { class: 'dt-moff', type: 'button', disabled: !cur || undefined, onclick: () => setMode(null) }, t('turnOff'));
    return h('div', { class: 'dt-modecard' },
        h('div', { class: 'dt-mtop' }, h('span', { class: 'dt-mname', text: t('roomModeName') }), now, off),
        h('div', { class: 'dt-mseg' }, btn('talk', '💬', t('modeTalk')), btn('text', '📱', t('modeText'))),
        h('div', { class: 'dt-desc', text: blocked ? t(c.groupId ? 'groupOff' : 'noChat') : t('roomModeDesc') }));
}
// This chat's time (0.1.38): the story's own time, or real time told to the AI (texting only).
function clockLine() {
    const blocked = !!ctx().groupId || !chatKey();
    const rt = rtHere();
    const btn = (val, label) => h('button', {
        class: `dt-segbtn${rt === val ? ' dt-on' : ''}`, type: 'button', 'aria-pressed': String(rt === val),
        disabled: blocked || undefined, onclick: () => { if (rtHere() !== val) setRealtime(val); },
    }, label);
    const el = line(t('roomClockName'), t(rt ? 'roomClockRealNote' : 'roomClockStoryNote'),
        h('div', { class: 'dt-seg', role: 'group', 'aria-label': t('roomClockName') }, btn(false, t('roomClockStory')), btn(true, t('roomClockReal'))));
    if (blocked || (state.on && state.mode !== 'text')) el.classList.add('dt-dim');
    return el;
}
const charNote = (text) => h('div', { class: 'dt-desc dt-cnote', text });
// This character's own tempo and reply length (1:1 chats only).
function charCard() {
    const ch = charOf();
    if (!ch || !chatKey()) return null;
    const cp = charPrefs();
    const set = !!(cp.tempo || cp.len);
    const pick = (key, val, label, cur) => h('button', {
        class: `dt-segbtn${cur === val ? ' dt-on' : ''}${val ? '' : ' dt-dflt'}`, type: 'button', 'aria-pressed': String(cur === val),
        disabled: ch.shallow || !charCanSave() || undefined, onclick: () => setCharPref(key, val),
    }, label);
    const rowOf = (name, key, opts) => h('div', { class: 'dt-crow' }, h('span', { class: 'dt-clab', text: name }),
        h('div', { class: 'dt-seg', role: 'group', 'aria-label': name }, opts.map(([v, l]) => pick(key, v, l, cp[key]))));
    const desc = cp.tempo === 'fast' ? t('charFastDesc') : cp.tempo === 'slow' ? t('charSlowDesc') : t('charDesc');
    return h('div', { class: `dt-charcard${set ? ' dt-set' : ''}` },
        h('div', { class: 'dt-ctop' },
            h('span', { class: 'dt-cname', text: t('charName', { name: ch.name || '…' }) }),
            h('span', { class: `dt-cpill${set ? ' dt-set' : ''}`, text: set ? t('charSet') : t('charFollow') })),
        rowOf(t('tempoName'), 'tempo', [['', t('charAll')], ['fast', t('tempoFast')], ['normal', t('tempoNormal')], ['slow', t('tempoSlow')]]),
        rowOf(t('lenName'), 'len', [['', t('charAll')], ['short', t('lenShortShort')], ['moment', t('lenMomentShort')], ['preset', t('lenPresetShort')]]),
        h('div', { class: 'dt-desc', text: desc }));
}
function buildModalBody() {
    const s = settings();
    const cp = charPrefs();
    const who = charOf()?.name || '…';
    const lenLabel = (v) => t(v === 'short' ? 'lenShortShort' : v === 'moment' ? 'lenMomentShort' : 'lenPresetShort');
    const tempoLabel = (v) => t(v === 'fast' ? 'tempoFast' : v === 'slow' ? 'tempoSlow' : 'tempoNormal');
    const alertSw = h('button', { class: `dt-switch${s.textAlert ? ' dt-on' : ''}`, type: 'button', role: 'switch', 'aria-checked': String(!!s.textAlert), 'aria-label': t('alertName'), onclick: () => setSetting('textAlert', !s.textAlert) }, h('span'));
    const range = h('input', { type: 'range', min: '3', max: '30', step: '1', value: String(s.waitSec), 'aria-label': t('waitName') });
    const rangeVal = h('span', { class: 'dt-rangeval', text: t('secUnit', { n: s.waitSec }) });
    range.addEventListener('input', () => { rangeVal.textContent = t('secUnit', { n: range.value }); });
    range.addEventListener('change', () => setSetting('waitSec', range.value));
    const waitRow = h('label', { class: 'dt-range' }, h('span', { class: 'dt-rangelabel', text: t('waitName') }), range, rangeVal);
    if (s.replyMode !== 'auto') waitRow.classList.add('dt-dim');

    const target = s.switchKind === 'none' ? null
        : h('div', { class: 'dt-selwrap' }, targetSelect(s.switchKind, 'dt-select'));
    const paceLabel = t(s.pace === 'slow' ? 'paceSlow' : s.pace === 'fast' ? 'paceFast' : 'paceNormal');
    const nextPace = s.pace === 'slow' ? 'normal' : s.pace === 'normal' ? 'fast' : 'slow';
    const onOff = (key) => seg(key, [[true, t('on')], [false, t('off')]]);
    const firstSw = h('button', { class: `dt-switch${s.firstText ? ' dt-on' : ''}`, type: 'button', role: 'switch', 'aria-checked': String(!!s.firstText), 'aria-label': t('firstName'), onclick: () => setSetting('firstText', !s.firstText) }, h('span'));
    const firstNum = h('input', { type: 'number', class: 'dt-num', min: String(FIRST_MIN), max: String(FIRST_MAX), step: '1', inputmode: 'numeric', value: String(s.firstMin), 'aria-label': t('firstMinName') });
    firstNum.addEventListener('change', () => setSetting('firstMin', firstNum.value));
    const firstNote = cp.tempo && cp.tempo !== 'normal' ? charNote(t('charFirstNote', { name: who, tempo: tempoLabel(cp.tempo), n: firstBase() })) : null;
    const firstWait = line(t('firstWaitName'), firstNote, h('div', { class: 'dt-numrow' },
        seg('firstMin', [[3, t('minUnit', { n: 3 })], [5, t('minUnit', { n: 5 })], [10, t('minUnit', { n: 10 })], [30, t('minUnit', { n: 30 })]]),
        firstNum));
    const firstCount = line(t('firstMaxName'), null, seg('firstMax', [[1, t('timesUnit', { n: 1 })], [2, t('timesUnit', { n: 2 })], [3, t('timesUnit', { n: 3 })]]));
    const firstPace = line(t('firstPaceName'), null, seg('firstPace', [['slow', t('firstPaceSlow')], ['same', t('firstPaceSame')], ['fast', t('firstPaceFast')]]));
    const firstAv = line(t('firstAvatarName'), null, seg('firstAvatar', [['show', t('firstAvShow')], ['hide', t('firstAvHide')]]));
    const firstTagLine = line(t('firstTagName'), t('firstTagNote'), onOff('firstTag'));
    const firstTopic = line(t('firstTopicName'), t('firstTopicNote'), seg('firstTopic', [['same', t('firstTopicSame')], ['new', t('firstTopicNew')], ['mix', t('firstTopicMix')]]));
    const firstLate = line(t('firstLateName'), t('firstLateNote'), seg('firstLate', [['ask', t('firstLateAsk')], ['wait', t('firstLateWait')]]));
    const gapLine = line(t('gapName'), t('gapNote'), seg('gapLine', [[0, t('off')], [30, t('minUnit', { n: 30 })], [60, t('hourUnit', { n: 1 })], [180, t('hourUnit', { n: 3 })]]));
    if (s.clock === 'story' && !rtHere()) gapLine.classList.add('dt-dim');
    const reactLine = line(t('reactCharName'), t('reactCharNote'), seg('reactChar', [['off', t('off')], ['some', t('reactSome')], ['often', t('reactOften')]]));
    if (state.on && state.mode !== 'text') reactLine.classList.add('dt-dim');
    if (!s.firstText) [firstWait, firstCount, firstPace, firstTopic, firstLate, firstAv, firstTagLine].forEach(el => el.classList.add('dt-dim'));
    else if (s.firstMax < 2) firstPace.classList.add('dt-dim');

    return [
        modeCard(),
        clockLine(),
        charCard(),
        line(t('alertName'), t('alertNote'), alertSw),
        group('talk', t('groupTalk'), true,
            line(t('styleName'), null, seg('style', [['talk', t('styleTalk')], ['action', t('styleActionShort')]])),
            line(t('lenName'), cp.len ? charNote(t('charLenNote', { name: who, len: lenLabel(cp.len) })) : null, seg('replyLen', [['short', t('lenShortShort')], ['moment', t('lenMomentShort')], ['preset', t('lenPresetShort')]])),
            reactLine,
            section(t('timingName'), null, seg('replyMode', [['auto', t('timingAuto')], ['manual', t('timingManual')]]), waitRow),
            line(t('clockName'), null, seg('clock', [['real', t('clockReal')], ['story', t('clockStoryShort')]])),
            gapLine,
            line(t('askNoInfoShort'), null, seg('askNoInfo', [[false, t('off')], [true, t('on')]])),
            line(t('firstName'), t('firstNote'), firstSw),
            firstWait,
            firstCount,
            firstPace,
            firstTopic,
            firstLate,
            firstAv,
            firstTagLine,
            h('div', { class: 'dt-sec dt-sec-row' },
                h('button', { class: 'dt-btn dt-wide', type: 'button', onclick: editPrompt }, t('editPrompt')),
                h('button', { class: 'dt-btn dt-wide', type: 'button', onclick: () => setSetting('pace', nextPace) }, t('paceButton', { pace: paceLabel }),
                    cp.tempo ? h('span', { class: 'dt-cnote', text: ` · ${tempoLabel(cp.tempo)}` }) : null))),
        group('look', t('groupLook'), false,
            line(t('schemeShort'), null, seg('scheme', [['auto', t('schemeAuto')], ['light', t('schemeLight')], ['dark', t('schemeDark')]])),
            line(t('avatarSpotName'), null, seg('avatarSpot', [['above', t('avatarAboveShort')], ['side', t('avatarSideShort')]])),
            line(t('myAvatarShort'), t('bothModes'), onOff('showMyAvatar')),
            line(t('tailName'), null, onOff('tail')),
            line(t('plainBgShort'), null, onOff('plainBg')),
            line(t('hideThinkingName'), null, onOff('hideThinking')),
            line(t('swipeName'), null, seg('swipeShow', [['tidy', t('swipeTidy')], ['fold', t('swipeFold')], ['keep', t('swipeKeep')]])),
            line(t('infoViewName'), null, seg('infoView', [['fold', t('infoFold')], ['hide', t('infoHide')], ['show', t('infoShow')]]))),
        group('more', t('groupMore'), false,
            section(t('spotName'), null, seg('toggleSpot', [['right', t('spotRight')], ['input', t('spotInputShort')], ['menu', t('spotMenuShort')]])),
            section(t('switchName'), null, seg('switchKind', [['none', t('switchNone')], ['preset', t('switchPreset')], ['profile', t('switchProfile')]]), target),
            line(t('langName'), null, h('div', { class: 'dt-selwrap' }, langSelect('dt-select')))),
        h('div', { class: 'dt-foot' }, h('span', { text: t('fullSettings') }), h('span', { class: 'dt-ver', text: `v${VERSION}` })),
    ];
}
function openModal() {
    closeModal();
    const card = h('section', { class: 'dt-card', role: 'dialog', 'aria-modal': 'true', 'aria-label': t('title') });
    const head = h('div', { class: 'dt-head' },
        h('div', { class: 'dt-title', text: t('title') }),
        h('button', { class: 'dt-x fa-solid fa-xmark', type: 'button', 'aria-label': t('close'), title: t('close'), onclick: closeModal }));
    const body = h('div', { class: 'dt-body' }, ...buildModalBody());
    card.append(head, body);
    const overlay = h('div', { id: 'dt_modal' }, card);
    overlay.addEventListener('click', (e) => { if (e.target === overlay) closeModal(); });
    // Phone keyboard: the window keeps its size and place; only its inside scrolls so the field stays in view.
    overlay.addEventListener('pointerdown', onModalPress);
    overlay.addEventListener('pointerup', onModalPress);
    overlay.addEventListener('pointercancel', onModalPress);
    overlay.addEventListener('focusin', onModalFocus);
    overlay.addEventListener('focusout', onModalBlur);
    kb.lock = false;
    document.body.append(overlay);
    sizeModal();
    // Open where it was left (this page only; a reload starts at the top). Clamped if groups were folded since.
    if (modalScroll) body.scrollTop = Math.min(modalScroll, Math.max(0, body.scrollHeight - body.clientHeight));
}
let modalScroll = 0;
// ---------- phone keyboard in the quick settings window ----------
// Same way as the other extensions: remember the height before the keyboard, keep the window as it is while a
// field has focus, add room at the bottom of the inside on the tap (before the keyboard), and scroll only down.
const kb = { lock: false, fullH: 0, top: 0, press: null, padTimer: null, leaveTimer: null, settleTimer: null };
const isTouch = () => { try { return matchMedia('(pointer: coarse)').matches; } catch { return false; } };
const isField = (el) => !!el && (el.tagName === 'TEXTAREA' || el.tagName === 'SELECT'
    || (el.tagName === 'INPUT' && !['checkbox', 'radio', 'range', 'button', 'submit'].includes(el.type)));
function modalBody() { return document.querySelector('#dt_modal .dt-body'); }
function addKbPad() {
    const body = modalBody();
    if (!body) return;
    const vv = window.visualViewport;
    const full = kb.fullH || vv?.height || window.innerHeight;
    const want = Math.max(260, Math.round(full * 0.45), Math.round(full - (vv?.height || full)));
    let pad = body.querySelector(':scope > .dt-kbpad');
    if (!pad) { pad = h('div', { class: 'dt-kbpad', 'aria-hidden': 'true' }); body.append(pad); }
    if ((parseFloat(pad.style.height) || 0) < want) pad.style.height = `${want}px`;
}
function dropKbPad() {
    const body = modalBody();
    const pad = body?.querySelector(':scope > .dt-kbpad');
    if (!pad) return;
    pad.remove();
    body.scrollTop = Math.min(body.scrollTop, Math.max(0, body.scrollHeight - body.clientHeight));
}
function onModalPress(e) {
    if (!isTouch()) return;
    if (e.type === 'pointerdown') { kb.press = isField(e.target) ? { x: e.clientX, y: e.clientY, at: Date.now() } : null; return; }
    if (e.type === 'pointercancel') { kb.press = null; return; }
    const p = kb.press;
    kb.press = null;
    if (!p || !isField(e.target) || Math.hypot(e.clientX - p.x, e.clientY - p.y) > 10 || Date.now() - p.at > 800) return;
    addKbPad();
    clearTimeout(kb.padTimer);
    kb.padTimer = setTimeout(() => { if (!kb.lock) dropKbPad(); }, 800);
}
function onModalFocus(e) {
    if (!isTouch() || !isField(e.target)) return;
    clearTimeout(kb.leaveTimer);
    if (!kb.lock) {
        kb.lock = true;
        kb.top = document.querySelector('#dt_modal .dt-card')?.getBoundingClientRect().top || 0;
    }
    addKbPad();
    const field = e.target;
    [0, 320, 650].forEach(ms => setTimeout(() => keepFieldInView(field), ms));
}
function onModalBlur() {
    if (!kb.lock) return;
    setTimeout(() => {
        const overlay = document.getElementById('dt_modal');
        if (overlay && isField(document.activeElement) && overlay.contains(document.activeElement)) return; // moved to another field
        leaveModalField();
    }, 0);
}
function leaveModalField() {
    dropKbPad();
    clearTimeout(kb.leaveTimer);
    kb.leaveTimer = setTimeout(() => { kb.lock = false; sizeModal(); }, 700);
}
// Scroll the inside (down only) so the field sits above the keyboard. Positions are field − window (both rects).
function keepFieldInView(field) {
    const overlay = document.getElementById('dt_modal');
    const body = modalBody();
    const card = overlay?.querySelector('.dt-card');
    if (!kb.lock || !body || !card || !field.isConnected || document.activeElement !== field) return;
    const vv = window.visualViewport;
    if (!vv) return;
    const full = kb.fullH || vv.height;
    if (vv.height < full - 80) addKbPad();
    if (vv.offsetTop > 2) return; // Safari already moved the page to show it
    const bottom = field.getBoundingClientRect().bottom - card.getBoundingClientRect().top;
    const limit = vv.height - kb.top - 56;
    if (bottom > limit) body.scrollTop += Math.ceil(bottom - limit);
}
// The phone reports old sizes for a moment after a keyboard closes (also one opened by SillyTavern's own popup),
// so the window is fitted again once things have settled.
function onViewportResize() {
    sizeModal();
    clearTimeout(kb.settleTimer);
    kb.settleTimer = setTimeout(sizeModal, 700);
}
function sizeModal() {
    const overlay = document.getElementById('dt_modal');
    if (!overlay) return;
    const vv = window.visualViewport;
    if (kb.lock) return; // a field has focus: keep the window as it was before the keyboard
    kb.fullH = Math.round(vv?.height || window.innerHeight);
    const hgt = kb.fullH;
    overlay.style.setProperty('top', `${Math.round(vv?.offsetTop || 0)}px`, 'important');
    overlay.style.setProperty('height', `${hgt}px`, 'important');
    overlay.querySelector('.dt-card')?.style.setProperty('max-height', `${Math.max(240, hgt - 32)}px`, 'important');
}
function closeModal() {
    const overlay = document.getElementById('dt_modal');
    if (overlay) {
        const body = overlay.querySelector('.dt-body');
        // Leave out the keyboard room so it does not count as a place to come back to.
        const pad = body?.querySelector(':scope > .dt-kbpad');
        modalScroll = body ? Math.min(body.scrollTop, Math.max(0, body.scrollHeight - (pad?.offsetHeight || 0) - body.clientHeight)) : 0;
        overlay.remove();
    }
    clearTimeout(kb.leaveTimer);
    clearTimeout(kb.padTimer);
    kb.lock = false;
}
function refreshModal() {
    const overlay = document.getElementById('dt_modal');
    if (!overlay) return;
    const body = overlay.querySelector('.dt-body');
    const top = body?.scrollTop || 0;
    overlay.querySelector('.dt-title').textContent = t('title');
    body?.replaceChildren(...buildModalBody());
    if (body) body.scrollTop = top;
    // Drawn again: the keyboard room went with it. Put it back, or let go if the field is gone.
    if (kb.lock) {
        if (isField(document.activeElement) && overlay.contains(document.activeElement)) addKbPad();
        else leaveModalField();
    }
}

function buildPanel() {
    const root = document.getElementById('dt_settings_body');
    if (!root) return;
    const s = settings();
    const row = (label, control) => h('div', { class: 'dt-prow' }, h('label', { text: label }), control);
    const select = (key, options) => {
        const sel = h('select', { class: 'text_pole' }, options.map(([v, l]) => h('option', { value: v, text: l })));
        sel.value = s[key];
        sel.addEventListener('change', () => setSetting(key, sel.value));
        return sel;
    };
    const blocked = !!ctx().groupId || !chatKey();
    const mode = h('select', { class: 'text_pole' },
        h('option', { value: '', text: t('nowOff') }),
        h('option', { value: 'talk', text: `💬 ${t('modeTalk')}` }),
        h('option', { value: 'text', text: `📱 ${t('modeText')}` }));
    mode.value = state.on ? state.mode : '';
    if (blocked) mode.disabled = true;
    mode.addEventListener('change', () => setMode(mode.value || null));
    const roomClock = h('select', { class: 'text_pole' },
        h('option', { value: 'story', text: t('roomClockStory') }),
        h('option', { value: 'real', text: t('roomClockReal') }));
    roomClock.value = rtHere() ? 'real' : 'story';
    if (blocked) roomClock.disabled = true;
    roomClock.addEventListener('change', () => setRealtime(roomClock.value === 'real'));
    const wait = h('input', { type: 'number', class: 'text_pole', min: '3', max: '30', step: '1', value: String(s.waitSec) });
    const firstMin = h('input', { type: 'number', class: 'text_pole', min: String(FIRST_MIN), max: String(FIRST_MAX), step: '1', value: String(s.firstMin) });
    firstMin.addEventListener('change', () => setSetting('firstMin', firstMin.value));
    wait.addEventListener('change', () => setSetting('waitSec', wait.value));
    const promptBox = (key, label) => {
        const ta = h('textarea', { class: 'text_pole textarea_compact', rows: '4' });
        ta.value = s.prompts[key];
        ta.addEventListener('input', () => { s.prompts[key] = ta.value; save(); applyPrompt(); });
        ta.addEventListener('change', () => { if (!ta.value.trim()) { s.prompts[key] = DEFAULT_PROMPTS[key]; ta.value = DEFAULT_PROMPTS[key]; save(); applyPrompt(); } });
        const reset = h('div', { class: 'menu_button menu_button_icon', role: 'button', tabindex: '0' }, h('i', { class: 'fa-solid fa-rotate-left' }), h('span', { text: t('resetDefault') }));
        reset.addEventListener('click', () => { s.prompts[key] = DEFAULT_PROMPTS[key]; ta.value = DEFAULT_PROMPTS[key]; save(); applyPrompt(); });
        return h('div', { class: 'dt-pblock' }, h('label', { text: label }), ta, reset);
    };
    const boolBox = (key, label) => {
        const cb = h('input', { type: 'checkbox' });
        cb.checked = !!s[key];
        cb.addEventListener('change', () => setSetting(key, cb.checked));
        return h('label', { class: 'checkbox_label' }, cb, h('span', { text: label }));
    };
    const noInfoBox = () => {
        const cb = h('input', { type: 'checkbox' });
        cb.checked = !!s.askNoInfo;
        cb.addEventListener('change', () => setSetting('askNoInfo', cb.checked));
        return h('label', { class: 'checkbox_label' }, cb, h('span', { text: t('askNoInfoName') }));
    };
    const target = s.switchKind === 'none' ? null : row(t(s.switchKind === 'preset' ? 'presetSelect' : 'profileSelect'), targetSelect(s.switchKind, 'text_pole'));
    const head = (key) => h('div', { class: 'dt-phead', text: t(key) });
    const ch = chatKey() ? charOf() : null;
    const cp = charPrefs();
    const charSelect = (key, options) => {
        const sel = h('select', { class: 'text_pole' }, options.map(([v, l]) => h('option', { value: v, text: l })));
        sel.value = cp[key];
        if (!ch || ch.shallow || !charCanSave()) sel.disabled = true;
        sel.addEventListener('change', () => setCharPref(key, sel.value));
        return sel;
    };
    root.replaceChildren(h('div', { class: 'dt-pbody' },
        row(t('roomModeName'), mode),
        h('small', { class: 'dt-pdesc', text: blocked ? t(ctx().groupId ? 'groupOff' : 'noChat') : t('roomModeDescLong') }),
        row(t('roomClockName'), roomClock),
        h('small', { class: 'dt-pdesc', text: t('roomClockDesc') }),
        boolBox('textAlert', t('alertName')),
        h('small', { class: 'dt-pdesc', text: t('alertDesc') }),
        h('div', { class: 'dt-phead', text: ch ? t('charName', { name: ch.name || '…' }) : t('charHead') }),
        row(t('tempoName'), charSelect('tempo', [['', t('charAllLong')], ['fast', t('tempoFastLong')], ['normal', t('tempoNormal')], ['slow', t('tempoSlowLong')]])),
        row(t('lenName'), charSelect('len', [['', t('charAllLong')], ['short', t('lenShort')], ['moment', t('lenMoment')], ['preset', t('lenPreset')]])),
        h('small', { class: 'dt-pdesc', text: ch ? t('charDescLong') : t('charNone') }),
        head('groupTalk'),
        row(t('styleName'), select('style', [['talk', t('styleTalk')], ['action', t('styleAction')]])),
        h('small', { class: 'dt-pdesc', text: t('styleDesc') }),
        row(t('lenName'), select('replyLen', [['short', t('lenShort')], ['moment', t('lenMoment')], ['preset', t('lenPreset')]])),
        h('small', { class: 'dt-pdesc', text: t('lenDesc') }),
        row(t('reactCharName'), select('reactChar', [['off', t('off')], ['some', t('reactSome')], ['often', t('reactOften')]])),
        h('small', { class: 'dt-pdesc', text: t('reactDesc') }),
        row(t('timingName'), select('replyMode', [['auto', t('timingAuto')], ['manual', t('timingManual')]])),
        row(`${t('waitName')} (${t('secUnit', { n: '' }).trim() || 's'})`, wait),
        h('small', { class: 'dt-pdesc', text: t('waitDesc') }),
        row(t('clockName'), select('clock', [['real', t('clockReal')], ['story', t('clockStory')]])),
        h('small', { class: 'dt-pdesc', text: t('clockDesc') }),
        row(t('gapName'), select('gapLine', [[0, t('off')], [30, t('minUnit', { n: 30 })], [60, t('hourUnit', { n: 1 })], [180, t('hourUnit', { n: 3 })]])),
        h('small', { class: 'dt-pdesc', text: t('gapDesc') }),
        noInfoBox(),
        h('small', { class: 'dt-pdesc', text: t('askNoInfoDesc') }),
        boolBox('firstText', t('firstName')),
        row(t('firstMinName'), firstMin),
        row(t('firstMaxName'), select('firstMax', [[1, t('timesUnit', { n: 1 })], [2, t('timesUnit', { n: 2 })], [3, t('timesUnit', { n: 3 })]])),
        row(t('firstPaceName'), select('firstPace', [['slow', t('firstPaceSlowLong')], ['same', t('firstPaceSame')], ['fast', t('firstPaceFastLong')]])),
        row(t('firstTopicName'), select('firstTopic', [['same', t('firstTopicSameLong')], ['new', t('firstTopicNewLong')], ['mix', t('firstTopicMixLong')]])),
        row(t('firstLateName'), select('firstLate', [['ask', t('firstLateAskLong')], ['wait', t('firstLateWaitLong')]])),
        row(t('firstAvatarName'), select('firstAvatar', [['show', t('firstAvatarShow')], ['hide', t('firstAvatarHide')]])),
        boolBox('firstTag', t('firstTagName')),
        h('small', { class: 'dt-pdesc', text: t('firstDesc') }),
        h('small', { class: 'dt-pdesc', text: t('firstDesc2') }),
        row(t('paceName'), select('pace', [['slow', t('paceSlow')], ['normal', t('paceNormal')], ['fast', t('paceFast')]])),
        promptBox('talk', t('promptTalkName')),
        promptBox('action', t('promptActionName')),
        h('small', { class: 'dt-pdesc', text: t('promptDesc') }),
        head('groupLook'),
        row(t('schemeName'), select('scheme', [['auto', t('schemeAuto')], ['light', t('schemeLight')], ['dark', t('schemeDark')]])),
        row(t('avatarSpotName'), select('avatarSpot', [['above', t('avatarAbove')], ['side', t('avatarSide')]])),
        boolBox('showMyAvatar', t('myAvatarName')),
        h('small', { class: 'dt-pdesc', text: t('bothModes') }),
        boolBox('tail', t('tailName')),
        boolBox('plainBg', t('plainBgName')),
        h('small', { class: 'dt-pdesc', text: t('plainBgDesc') }),
        boolBox('hideThinking', t('hideThinkingName')),
        h('small', { class: 'dt-pdesc', text: t('hideThinkingDesc') }),
        row(t('swipeName'), select('swipeShow', [['tidy', t('swipeTidy')], ['fold', t('swipeFold')], ['keep', t('swipeKeep')]])),
        h('small', { class: 'dt-pdesc', text: t('swipeDesc') }),
        row(t('infoViewName'), select('infoView', [['fold', t('infoFold')], ['hide', t('infoHide')], ['show', t('infoShow')]])),
        h('small', { class: 'dt-pdesc', text: t('infoViewDesc') }),
        row(t('panelName'), select('panels', [['show', t('panelShow')], ['fold', t('panelFold')]])),
        h('small', { class: 'dt-pdesc', text: t('panelDesc') }),
        head('groupMore'),
        row(t('spotName'), select('toggleSpot', [['right', t('spotRight')], ['input', t('spotInput')], ['menu', t('spotMenu')]])),
        h('small', { class: 'dt-pdesc', text: t('spotDesc') }),
        row(t('switchName'), select('switchKind', [['none', t('switchNone')], ['preset', t('switchPreset')], ['profile', t('switchProfile')]])),
        target,
        h('small', { class: 'dt-pdesc', text: switchDesc() }),
        row(t('langName'), langSelect('text_pole')),
        h('small', { class: 'dt-pdesc', text: `${t('version')} ${VERSION}` }),
    ));
}
function mountPanel() {
    if (document.getElementById('dt_settings')) return;
    const host = document.getElementById('extensions_settings2') || document.getElementById('extensions_settings');
    if (!host) return;
    const panel = h('div', { id: 'dt_settings', class: 'dt-settings' },
        h('div', { class: 'inline-drawer' },
            h('div', { class: 'inline-drawer-toggle inline-drawer-header' },
                h('b', { text: 'Double Text' }),
                h('div', { class: 'inline-drawer-icon fa-solid fa-circle-chevron-down down' })),
            h('div', { class: 'inline-drawer-content', id: 'dt_settings_body' })));
    host.append(panel);
}

function renderAll() {
    syncFirst();
    queuePaint();
    ensureToggle();
    refreshTexting();
    renderBar();
    refreshModal();
    buildPanel();
}

// ---------- chat changes ----------
async function onChatChanged() {
    closePicker();
    state.lastTap = null;
    clearTimer();
    clearFirst();
    // A text-first reply still being made belongs to the chat that was open: stop it.
    if (state.firstGen && !state.firstGen.swipe && isGenerating()) {
        try { ctx().stopGeneration?.(); } catch (e) { console.error('[Double Text] stop', e); }
    }
    state.pendingFire = false;
    finishReveal();
    // Leaving: switch the look and preset back, but keep the room's own "on" flag.
    if (state.on) await turnOff({ keepQueue: true, keepFlag: true });
    state.queue = [];
    state.queueChat = null;
    restorePendingForChat();
    state.alertGone = '';
    state.firstLateGone = ''; // opening the chat again asks again if the time has passed
    readRealtime();
    state.rtGap = null;
    // Entering a room that had a mode on turns it back on.
    const mode = roomMode();
    if (mode) await turnOn({ fromRoom: true, mode });
    applyPrompt(); // the "a text came" line follows the room too
    scanChat(true);
    renderAll();
}

// ---------- style.css cache refresh (phones can keep an old copy) ----------
function refreshStylesheet() {
    try {
        const url = new URL('./style.css', import.meta.url);
        const base = url.pathname;
        const links = [...document.querySelectorAll('link[rel="stylesheet"]')].filter(l => (l.getAttribute('href') || '').split('?')[0].endsWith(base.split('/').slice(-2).join('/')));
        url.searchParams.set('v', VERSION);
        if (links.length) links.forEach(l => { if (!l.href.includes(`v=${VERSION}`)) l.href = url.href; });
        else document.head.append(h('link', { rel: 'stylesheet', href: url.href }));
    } catch (e) { console.warn('[Double Text] css refresh', e); }
}

// ---------- start ----------
function onKeyDown(e) {
    // Only while the AI is replying: SillyTavern ignores Enter then, so this lines the message up instead.
    if (!state.on || !isGenerating() || e.key !== 'Enter' || e.shiftKey || e.isComposing) return;
    let sendOnEnter = false;
    try { sendOnEnter = !!ctx().shouldSendOnEnter?.(); } catch { /* ignore */ }
    if (!sendOnEnter) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    queueFromInput();
}

async function init() {
    if (state.ready) return;
    const c = ctx();
    const ok = typeof c?.setExtensionPrompt === 'function' && typeof c?.generate === 'function' && c?.eventSource && c?.eventTypes;
    if (!ok) { console.warn('[Double Text] missing SillyTavern features'); toast('warning', 'featureMissing'); return; }
    state.ready = true;
    settings();
    refreshStylesheet();
    mountPanel();
    ensureBar();
    const ev = c.eventTypes;
    const on = (name, fn) => { if (name) c.eventSource.on(name, fn); };
    on(ev.GENERATION_STARTED, onGenerationStarted);
    on(ev.MESSAGE_SENT, onMessageSent);
    on(ev.MESSAGE_RECEIVED, onMessageReceived);
    on(ev.CHARACTER_MESSAGE_RENDERED, onCharacterRendered);
    on(ev.USER_MESSAGE_RENDERED, () => { queueScan(); refreshUnread(); renderBar(); syncFirst(); });
    on(ev.CHAT_CHANGED, onChatChanged);
    on(ev.CHARACTER_DELETED, onCharDeleted);
    on(ev.CHARACTER_RENAMED, onCharRenamed);
    for (const name of [ev.MESSAGE_SWIPED, ev.MESSAGE_UPDATED, ev.MESSAGE_EDITED, ev.MESSAGE_DELETED, ev.MORE_MESSAGES_LOADED]) {
        on(name, () => { closePicker(); queueScan(); refreshUnread(); renderBar(); syncFirst(); });
    }
    const chatEl = document.getElementById('chat');
    if (chatEl) {
        new MutationObserver(() => { queueScan(); queuePaint(); }).observe(chatEl, { childList: true, subtree: true });
        chatEl.addEventListener('click', onChatClick);
        chatEl.addEventListener('touchstart', () => { state.lastTouch = Date.now(); }, { passive: true });
        chatEl.addEventListener('scroll', queueStick, { passive: true });
    }
    textarea()?.addEventListener('keydown', onKeyDown, true);
    textarea()?.addEventListener('input', (e) => {
        // Typing puts the "they texted you" note away (it waits as usual from here) and restarts the text-first wait.
        if (state.firstLate && (textarea()?.value || '').trim()) {
            state.firstLateGone = state.firstLate.key;
            state.firstLate = null;
            renderBar();
            syncFirst(true);
        } else if (state.firstTimer) syncFirst(true);
        // Typed while a text-first gets ready: keep it (SillyTavern takes and clears the box before the request).
        // Its own clear is not trusted input; after it, new typing stays in the box and is not ours to put back.
        const g = state.firstGen;
        if (g && !g.swipe && !g.cleared) {
            const v = textarea()?.value || '';
            if (e.isTrusted) g.typed = v;
            else if (!v && g.typed.trim()) g.cleared = true;
        }
    });
    watchGenerating();
    window.visualViewport?.addEventListener('resize', onViewportResize);
    window.addEventListener('resize', onViewportResize);
    window.visualViewport?.addEventListener('resize', queueStick);
    window.addEventListener('resize', queueStick);
    document.addEventListener('visibilitychange', onVisibility);
    applyLook();
    applyPrompt();
    if (settings().restore) await restorePreset();
    readRealtime();
    const mode = roomMode();
    if (mode) await turnOn({ fromRoom: true, mode });
    scanChat(true);
    renderAll();
}

// Reserve our spot in the extensions panel right away, in loading order.
// Waiting for APP_READY would add it after every other extension, at the bottom of the list.
try { mountPanel(); } catch (e) { console.error('[Double Text] panel', e); }

jQuery(() => {
    const c = ctx();
    const start = () => init().catch(e => console.error('[Double Text] init', e));
    if (c?.eventSource && c?.eventTypes?.APP_READY) c.eventSource.once ? c.eventSource.once(c.eventTypes.APP_READY, start) : c.eventSource.on(c.eventTypes.APP_READY, start);
    else start();
});
