// UI uses Jalali dates; API continues to receive Gregorian YYYY-MM-DD values.
const formatter = new Intl.DateTimeFormat('en-US-u-ca-persian-nu-latn', {
  timeZone: 'UTC', year: 'numeric', month: 'numeric', day: 'numeric'
});

function parts(date) {
  const values = Object.fromEntries(formatter.formatToParts(date).map(part => [part.type, part.value]));
  return { year: Number(values.year), month: Number(values.month), day: Number(values.day) };
}

export function gregorianToJalali(value) {
  if (!value) return '';
  const match = String(value).match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return '';
  const [, year, month, day] = match;
  const j = parts(new Date(Date.UTC(Number(year), Number(month) - 1, Number(day))));
  return `${j.year}/${String(j.month).padStart(2, '0')}/${String(j.day).padStart(2, '0')}`;
}

function normalizeDigits(value) {
  return String(value)
    .replace(/[۰-۹]/g, c => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(c)))
    .replace(/[٠-٩]/g, c => String('٠١٢٣٤٥٦٧٨٩'.indexOf(c)))
    .replace(/[.\-]/g, '/');
}

export function jalaliToGregorian(value) {
  const match = normalizeDigits(value).trim().match(/^(\d{4})\/(\d{1,2})\/(\d{1,2})$/);
  if (!match) throw new Error('Enter date as YYYY/MM/DD using the Jalali calendar.');
  const [, y, m, d] = match;
  const jy = Number(y), jm = Number(m), jd = Number(d);
  if (jm < 1 || jm > 12 || jd < 1 || jd > 31) throw new Error('Invalid Jalali date.');

  // Find the first day of the requested Jalali year, then add the month/day offset.
  let newYear = null;
  for (let day = 19; day <= 22; day += 1) {
    const candidate = new Date(Date.UTC(jy + 621, 2, day));
    const p = parts(candidate);
    if (p.year === jy && p.month === 1 && p.day === 1) { newYear = candidate; break; }
  }
  if (!newYear) throw new Error('Jalali year is outside the supported range.');
  const offset = (jm <= 6 ? (jm - 1) * 31 : 186 + (jm - 7) * 30) + jd - 1;
  const result = new Date(newYear.getTime() + offset * 86400000);
  const check = parts(result);
  if (check.year !== jy || check.month !== jm || check.day !== jd) throw new Error('Invalid Jalali date.');
  return `${result.getUTCFullYear()}-${String(result.getUTCMonth() + 1).padStart(2, '0')}-${String(result.getUTCDate()).padStart(2, '0')}`;
}
