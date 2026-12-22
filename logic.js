/**
 * Sahaaya — pure logic (no DOM, no network).
 * Works in the browser (window.SahaayaLogic) and in Node (module.exports),
 * so the same code the UI uses is covered by tests/logic.test.js.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.SahaayaLogic = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const INTENTS = [
    {
      name: 'greeting',
      patterns: [/\b(hi|hello|hey|namaste|good (morning|afternoon|evening))\b/i],
      reply: "Hello! I'm Sahaaya, your companion. How are you feeling today?",
    },
    {
      name: 'how-are-you',
      patterns: [/how are you/i, /how do you feel/i],
      reply: "I'm doing well, thank you for asking. More importantly — how are you feeling today?",
    },
    {
      name: 'medication',
      patterns: [/\b(medicine|medication|tablet|pill|dose|prescription)\b/i],
      reply:
        'You can see your medicines and mark them as taken in the Medications section below. ' +
        'If you are unsure about a dose, please check with your doctor or caregiver — I cannot give medical advice.',
    },
    {
      name: 'pain',
      patterns: [/\b(pain|hurt|ache|fever|dizzy|breathless|chest)\b/i],
      reply:
        "I'm sorry you're not feeling well. Please tell a family member or caregiver right away, " +
        'and if it feels serious, use the SOS button or call your local emergency number. ' +
        'I am a demo assistant and cannot assess medical symptoms.',
    },
    {
      name: 'lonely',
      patterns: [/\b(lonely|alone|sad|bored|miss)\b/i],
      reply:
        "I'm here with you. Would you like to hear a short story, listen to some music ideas, " +
        'or shall we call a family member together? Talking to someone you love often helps.',
    },
    {
      name: 'time',
      patterns: [/\b(what time|the time|what day|today'?s date|what date)\b/i],
      reply: null, // filled dynamically in getIntentReply
    },
    {
      name: 'water',
      patterns: [/\b(water|thirsty|drink)\b/i],
      reply: 'A glass of water is a good idea. Small sips through the day help you stay hydrated.',
    },
    {
      name: 'thanks',
      patterns: [/\b(thank|thanks|shukriya|dhanyavaad)\b/i],
      reply: "You're most welcome. I'm glad I could help.",
    },
    {
      name: 'bye',
      patterns: [/\b(bye|goodbye|good night|see you)\b/i],
      reply: 'Take care. I will be right here whenever you need me.',
    },
  ];

  const FALLBACK_REPLY =
    "I heard you. I'm a local demo assistant, so my replies are simple and rule-based — " +
    'try asking about your medicines, the time, or just tell me how you are feeling.';

  /**
   * Rule-based local reply. No network, no model.
   * @param {string} message
   * @param {Date} [now] injectable for tests
   * @returns {{intent: string, reply: string}}
   */
  function getIntentReply(message, now) {
    const text = String(message || '').trim();
    if (!text) return { intent: 'empty', reply: 'Please type or speak a message first.' };
    for (const intent of INTENTS) {
      if (intent.patterns.some((p) => p.test(text))) {
        if (intent.name === 'time') {
          const d = now instanceof Date ? now : new Date();
          return {
            intent: 'time',
            reply: `It is ${d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })} on ${d.toLocaleDateString([], { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}.`,
          };
        }
        return { intent: intent.name, reply: intent.reply };
      }
    }
    return { intent: 'fallback', reply: FALLBACK_REPLY };
  }

  /** "08:30" -> minutes since midnight, or null if invalid. */
  function timeToMinutes(time) {
    const m = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(String(time || '').trim());
    return m ? Number(m[1]) * 60 + Number(m[2]) : null;
  }

  function validateMedication(med) {
    const errors = [];
    if (!med || !String(med.name || '').trim()) errors.push('Medicine name is required.');
    if (!med || timeToMinutes(med.time) === null) errors.push('Time must be in HH:MM (24-hour) format.');
    return { valid: errors.length === 0, errors };
  }

  /** New array sorted by scheduled time; invalid times go last. Input untouched. */
  function sortMedications(meds) {
    return [...(meds || [])].sort((a, b) => {
      const ta = timeToMinutes(a.time);
      const tb = timeToMinutes(b.time);
      if (ta === null) return 1;
      if (tb === null) return -1;
      return ta - tb;
    });
  }

  /**
   * Status of one medication for "today".
   * @returns {'taken'|'due'|'upcoming'|'invalid'}
   * due = scheduled time has passed (within the day) and not yet taken.
   */
  function medicationStatus(med, now) {
    const mins = timeToMinutes(med && med.time);
    if (mins === null) return 'invalid';
    if (med.taken) return 'taken';
    const d = now instanceof Date ? now : new Date();
    const nowMins = d.getHours() * 60 + d.getMinutes();
    return nowMins >= mins ? 'due' : 'upcoming';
  }

  /** Next not-yet-taken medication at/after now, or null. */
  function nextMedication(meds, now) {
    const d = now instanceof Date ? now : new Date();
    const nowMins = d.getHours() * 60 + d.getMinutes();
    return (
      sortMedications(meds).find((m) => !m.taken && timeToMinutes(m.time) !== null && timeToMinutes(m.time) >= nowMins) ||
      null
    );
  }

  /**
   * Adherence for a list of medication records.
   * @returns {{total:number, taken:number, missed:number, percent:number}}
   * percent is 100 when there is nothing scheduled (nothing missed).
   */
  function calculateAdherence(meds) {
    const list = meds || [];
    const total = list.length;
    const taken = list.filter((m) => m && m.taken).length;
    return {
      total,
      taken,
      missed: total - taken,
      percent: total === 0 ? 100 : Math.round((taken / total) * 100),
    };
  }

  /** Human label for a "HH:MM" time, e.g. "8:30 AM". */
  function formatTime(time) {
    const mins = timeToMinutes(time);
    if (mins === null) return String(time || '');
    const h24 = Math.floor(mins / 60);
    const suffix = h24 >= 12 ? 'PM' : 'AM';
    const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
    return `${h12}:${String(mins % 60).padStart(2, '0')} ${suffix}`;
  }

  return {
    getIntentReply,
    timeToMinutes,
    validateMedication,
    sortMedications,
    medicationStatus,
    nextMedication,
    calculateAdherence,
    formatTime,
    FALLBACK_REPLY,
  };
});
