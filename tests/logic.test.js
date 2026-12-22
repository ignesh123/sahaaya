'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const logic = require('../logic.js');

test('greeting intent', () => {
  const r = logic.getIntentReply('Hello there');
  assert.equal(r.intent, 'greeting');
  assert.match(r.reply, /Sahaaya/);
});

test('medication intent does not give medical advice', () => {
  const r = logic.getIntentReply('Did I take my medicine?');
  assert.equal(r.intent, 'medication');
  assert.match(r.reply, /cannot give medical advice/i);
});

test('pain intent points to caregiver / SOS, no diagnosis', () => {
  const r = logic.getIntentReply('I have chest pain');
  assert.equal(r.intent, 'pain');
  assert.match(r.reply, /SOS|emergency/i);
});

test('time intent uses injected clock', () => {
  const r = logic.getIntentReply('What time is it?', new Date(2026, 0, 15, 9, 5));
  assert.equal(r.intent, 'time');
  assert.match(r.reply, /9:05/);
});

test('unknown message falls back and labels itself a demo', () => {
  const r = logic.getIntentReply('Tell me about quantum physics');
  assert.equal(r.intent, 'fallback');
  assert.match(r.reply, /demo/i);
});

test('empty message', () => {
  assert.equal(logic.getIntentReply('   ').intent, 'empty');
  assert.equal(logic.getIntentReply().intent, 'empty');
});

test('timeToMinutes parses and rejects invalid times', () => {
  assert.equal(logic.timeToMinutes('00:00'), 0);
  assert.equal(logic.timeToMinutes('08:30'), 510);
  assert.equal(logic.timeToMinutes('23:59'), 1439);
  assert.equal(logic.timeToMinutes('24:00'), null);
  assert.equal(logic.timeToMinutes('8:30'), null);
  assert.equal(logic.timeToMinutes(''), null);
  assert.equal(logic.timeToMinutes(undefined), null);
});

test('validateMedication', () => {
  assert.equal(logic.validateMedication({ name: 'Vitamin D', time: '09:00' }).valid, true);
  assert.equal(logic.validateMedication({ name: '', time: '09:00' }).valid, false);
  assert.equal(logic.validateMedication({ name: 'X', time: '9am' }).valid, false);
  assert.equal(logic.validateMedication(null).valid, false);
});

test('sortMedications sorts by time without mutating input', () => {
  const input = [
    { name: 'Night', time: '21:00' },
    { name: 'Morning', time: '08:00' },
    { name: 'Bad', time: 'nope' },
  ];
  const sorted = logic.sortMedications(input);
  assert.deepEqual(sorted.map((m) => m.name), ['Morning', 'Night', 'Bad']);
  assert.equal(input[0].name, 'Night');
});

test('medicationStatus: taken / due / upcoming / invalid', () => {
  const now = new Date(2026, 0, 15, 10, 0);
  assert.equal(logic.medicationStatus({ time: '08:00', taken: true }, now), 'taken');
  assert.equal(logic.medicationStatus({ time: '08:00', taken: false }, now), 'due');
  assert.equal(logic.medicationStatus({ time: '20:00', taken: false }, now), 'upcoming');
  assert.equal(logic.medicationStatus({ time: 'bad' }, now), 'invalid');
});

test('nextMedication finds the next untaken dose', () => {
  const now = new Date(2026, 0, 15, 10, 0);
  const meds = [
    { name: 'A', time: '08:00', taken: true },
    { name: 'B', time: '13:00', taken: false },
    { name: 'C', time: '21:00', taken: false },
  ];
  assert.equal(logic.nextMedication(meds, now).name, 'B');
  assert.equal(logic.nextMedication([], now), null);
});

test('calculateAdherence', () => {
  assert.deepEqual(logic.calculateAdherence([]), { total: 0, taken: 0, missed: 0, percent: 100 });
  assert.deepEqual(
    logic.calculateAdherence([{ taken: true }, { taken: true }, { taken: false }]),
    { total: 3, taken: 2, missed: 1, percent: 67 }
  );
});

test('formatTime', () => {
  assert.equal(logic.formatTime('08:30'), '8:30 AM');
  assert.equal(logic.formatTime('13:05'), '1:05 PM');
  assert.equal(logic.formatTime('00:15'), '12:15 AM');
  assert.equal(logic.formatTime('12:00'), '12:00 PM');
});
