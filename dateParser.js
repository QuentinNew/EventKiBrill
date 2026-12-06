const MONTHS = {
  janvier: 0, janv: 0, fevrier: 1, fev: 1, mars: 2, avril: 3, avr: 3,
  mai: 4, juin: 5, juillet: 6, juil: 6, aout: 7, septembre: 8, sept: 8,
  octobre: 9, oct: 9, novembre: 10, nov: 10, decembre: 11, dec: 11,
};
const WEEKDAYS = {
  dimanche: 0, dim: 0, lundi: 1, lun: 1, mardi: 2, mar: 2, mercredi: 3,
  mer: 3, jeudi: 4, jeu: 4, vendredi: 5, ven: 5, samedi: 6, sam: 6,
};
const DEFAULT_HOUR = 19;

function dateParser(input, now = new Date()) {
  const str = input.trim().toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, ''); // strip accents

  if (/^\d{4}-\d{1,2}-\d{1,2}/.test(str)) {
    const iso = new Date(str);
    if (!isNaN(iso.getTime())) return iso;
  }

  const timeMatch = str.match(/(\d{1,2})[:h](\d{2})/) || str.match(/(\d{1,2})h\b/);
  const hh = timeMatch ? Number(timeMatch[1]) : DEFAULT_HOUR;
  const mm = timeMatch && timeMatch[2] ? Number(timeMatch[2]) : 0;
  const rest = str
    .replace(/(\d{1,2})[:h]\d{2}/, '')
    .replace(/\d{1,2}h\b/, '')
    .trim();

  const findIn = (map) => {
    const entries = Object.entries(map).sort((a, b) => b[0].length - a[0].length);
    for (const [name, idx] of entries) if (rest.includes(name)) return idx;
    return null;
  };
  const month = findIn(MONTHS);
  const weekday = findIn(WEEKDAYS);
  const dayMatch = rest.match(/\b(\d{1,2})\b/);
  const yearMatch = rest.match(/\b(\d{4})\b/);
  const day = dayMatch ? Number(dayMatch[1]) : null;
  const year = yearMatch ? Number(yearMatch[1]) : null;

  if (month !== null && day !== null) {
    if (day < 1 || day > 31) return null;
    let date = new Date(year ?? now.getFullYear(), month, day, hh, mm, 0, 0);
    if (isNaN(date.getTime())) return null;
    if (date.getTime() < now.getTime()) {
      date = new Date((year ?? now.getFullYear()) + 1, month, day, hh, mm, 0, 0);
    }
    if (weekday !== null) {
      while (date.getDay() !== weekday) date.setDate(date.getDate() + 1);
    }
    return date;
  }

  if (weekday !== null) {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hh, mm, 0, 0);
    let diff = (weekday - date.getDay() + 7) % 7;
    if (diff === 0) diff = 7; // same weekday today -> always next week
    date.setDate(date.getDate() + diff);
    return date;
  }

  if (timeMatch && !rest) {
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hh, mm, 0, 0);
    return today;
  }

  return null;
}

module.exports = { dateParser };
