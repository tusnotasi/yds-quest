// Exam and application dates, and the file that puts them into a calendar. No imports: the build reads this file too.
// From the official ÖSYM calendar for 2027, read on 29 December 2026 and every session below compared with it:
// https://dokuman.osym.gov.tr/web/2026/10/osym-2027-yili-sinav-takvimi-7d09wi-28090734.pdf
// ÖSYM says it may publish it anew. Change dates here only.
export const CHECKED = '2026-12-29';
export const LINK = 'tusnotasi.github.io/yds-quest/yds-takvimi.ics';
const e = (n, from, to, day, note) => ({ id: 'e' + n, kind: 'e', name: 'e-YDS 2027/' + n, from, to, day, ...(note ? { note } : {}) });
// e-YDS: only the sessions with English
export const SINAVLAR = [
  e(1, '2027-01-04', '2027-01-07', '2027-01-16'),
  e(2, '2027-01-20', '2027-01-28', '2027-02-06'),
  { id: 'y1', kind: 'y', name: 'YDS 2027/1', from: '2027-02-03', to: '2027-02-11', late: '2027-02-18', day: '2027-03-28', result: '2027-04-21' },
  e(4, '2027-04-07', '2027-04-14', '2027-04-24'),
  e(6, '2027-06-09', '2027-06-17', '2027-06-26'),
  e(9, '2027-08-04', '2027-08-12', '2027-08-21'),
  e(10, '2027-09-08', '2027-09-16', '2027-09-25'),
  e(11, '2027-09-29', '2027-10-07', '2027-10-16', 'Farsça ve İngilizce'),
  { id: 'y2', kind: 'y', name: 'YDS 2027/2', from: '2027-10-05', to: '2027-10-13', late: '2027-10-20', day: '2027-11-21', result: '2027-12-10' },
  e(12, '2027-12-01', '2027-12-09', '2027-12-18')
];
export const trDay = k => new Date(k + 'T12:00:00Z').toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', timeZone: 'UTC' });

// ---- the calendar file (RFC 5545): all-day entries with a reminder at nine in the morning, the day before too where it matters
const stamp = k => k.replace(/-/g, ''), after = k => stamp(new Date(Date.parse(k + 'T12:00:00Z') + 864e5).toISOString().slice(0, 10));
const esc = t => t.replace(/\\/g, '\\\\').replace(/[,;]/g, m => '\\' + m).replace(/\n/g, '\\n');
// lines longer than 75 bytes are folded; a Turkish letter is two bytes and is never split
const fold = l => { const out = []; let cur = '', n = 0; for (const ch of l) { const b = new TextEncoder().encode(ch).length; if (n + b > 74) { out.push(cur); cur = ' '; n = 1; } cur += ch; n += b; } out.push(cur); return out.join('\r\n'); };
const NOTE = 'Tarihleri ÖSYM değiştirebilir. Başvuru: ais.osym.gov.tr';
function event(id, day, title, when) {
  return ['BEGIN:VEVENT', `UID:${id}@yds-quest`, `DTSTAMP:${stamp(CHECKED)}T000000Z`, `DTSTART;VALUE=DATE:${stamp(day)}`, `DTEND;VALUE=DATE:${after(day)}`, `SUMMARY:${esc(title)}`, `DESCRIPTION:${esc(NOTE)}`, 'TRANSP:TRANSPARENT',
    ...when.flatMap(t => ['BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${esc(title)}`, `TRIGGER:${t}`, 'END:VALARM']), 'END:VEVENT'];
}
export function ics(list = SINAVLAR) {
  const MORNING = 'PT9H', EVE = '-PT15H';
  const ev = list.flatMap(s => [
    ...event(s.id + '-ac', s.from, `${s.name}: başvuru açıldı (son gün ${trDay(s.to)})`, [MORNING]),
    ...event(s.id + '-son', s.to, `${s.name}: BAŞVURUNUN SON GÜNÜ`, [EVE, MORNING]),
    ...(s.late ? event(s.id + '-gec', s.late, `${s.name}: geç başvuru günü (ücreti daha yüksek)`, [EVE, MORNING]) : []),
    ...event(s.id + '-sinav', s.day, `${s.name} sınavı`, [EVE]),
    ...(s.result ? event(s.id + '-sonuc', s.result, `${s.name} sonuçları`, [MORNING]) : [])
  ]);
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//YDS Quest//TR', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:YDS tarihleri', ...ev, 'END:VCALENDAR'].map(fold).join('\r\n') + '\r\n';
}
