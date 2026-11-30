const test = require('node:test');
const assert = require('node:assert');
const { dateParser } = require('../src/dateParser');

// Fixed "now": Monday 30 November 2026, 19:00 local time
const NOW = new Date(2026, 10, 30, 19, 0, 0);
// A Sunday "now": 6 December 2026, 10:00 local time
const NOW_SUNDAY = new Date(2026, 11, 6, 10, 0, 0);

const d = (y, mo, da, h, mi) => new Date(y, mo, da, h, mi, 0, 0).getTime();
const eq = (input, expected, now = NOW) =>
  assert.strictEqual(dateParser(input, now)?.getTime() ?? null, expected, `dateParser(${JSON.stringify(input)})`);

test('ISO datetime is parsed as-is', () => {
  eq('2027-01-24 20:00', d(2027, 0, 24, 20, 0));
});

test('"14 décembre" -> current year, Dec 14 at default 19:00', () => {
  eq('14 décembre', d(2026, 11, 14, 19, 0));
});

test('past date without year rolls to next year', () => {
  eq('14 décembre 2025', d(2026, 11, 14, 19, 0)); // 2025 is past -> 2026
});

test('explicit future year is kept', () => {
  eq('14 décembre 2027', d(2027, 11, 14, 19, 0));
});

test('abbreviated month and no accents work', () => {
  eq('déc. 14', d(2026, 11, 14, 19, 0));
  eq('14 decembre', d(2026, 11, 14, 19, 0));
});

test('weekday name wins over conflicting date', () => {
  // 24 Jan 2027 is a Sunday; "Jeudi" -> next Thursday on/after it = 28 Jan 2027
  eq('Jeudi 24 janvier 2027', d(2027, 0, 28, 19, 0));
});

test('weekday only -> next occurrence at given time', () => {
  // NOW is Monday 30 Nov -> next Sunday = 6 Dec
  eq('Dimanche 21h', d(2026, 11, 6, 21, 0));
  eq('samedi 18h30', d(2026, 11, 5, 18, 30));
});

test('weekday equal to today -> always +7 days', () => {
  // NOW_SUNDAY is Sunday 6 Dec 10:00 -> "Dimanche 21h" = next Sunday 13 Dec
  eq('Dimanche 21h', d(2026, 11, 13, 21, 0), NOW_SUNDAY);
});

test('time only -> today at that time', () => {
  eq('20:00', d(2026, 10, 30, 20, 0));
});

test('invalid inputs return null', () => {
  eq('32 décembre', null);
  eq('blabla', null);
  eq('', null);
});
