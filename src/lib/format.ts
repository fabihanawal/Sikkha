/**
 * Bilingual formatting helpers for Bangladeshi institutions
 */

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
const EN_DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];

export function toBnDigits(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return '';
  return String(value).replace(/[0-9]/g, (match) => BN_DIGITS[parseInt(match, 10)]);
}

export function toEnDigits(value: string | null | undefined): string {
  if (!value) return '';
  let res = value;
  BN_DIGITS.forEach((bn, idx) => {
    res = res.replaceAll(bn, EN_DIGITS[idx]);
  });
  return res;
}

export function formatBnDigits(value: string | number, digitStyle: 'bn' | 'en' = 'bn'): string {
  return digitStyle === 'bn' ? toBnDigits(value) : String(value);
}

const BN_MONTHS = [
  'জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন',
  'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'
];

const BN_DAYS = [
  'রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার'
];

const BANGLA_MONTHS = [
  'বৈশাখ', 'জ্যৈষ্ঠ', 'আষাঢ়', 'শ্রাবণ', 'ভাদ্র', 'আশ্বিন',
  'কার্তিক', 'অগ্রহায়ণ', 'পৌষ', 'মাঘ', 'ফাল্গুন', 'চৈত্র'
];

export function formatDateBn(
  dateInput: Date | string | number | null | undefined,
  digitStyle: 'bn' | 'en' = 'bn'
): string {
  if (!dateInput) return '';
  const date = typeof dateInput === 'object' && 'toDate' in (dateInput as any)
    ? (dateInput as any).toDate()
    : new Date(dateInput);

  if (isNaN(date.getTime())) return '';

  const day = String(date.getDate()).padStart(2, '0');
  const month = BN_MONTHS[date.getMonth()];
  const year = date.getFullYear();

  if (digitStyle === 'bn') {
    return `${toBnDigits(day)} ${month}, ${toBnDigits(year)}`;
  }
  return `${day} ${month}, ${year}`;
}

export function formatDateNumeric(
  dateInput: Date | string | number | null | undefined,
  digitStyle: 'bn' | 'en' = 'bn'
): string {
  if (!dateInput) return '';
  const date = typeof dateInput === 'object' && 'toDate' in (dateInput as any)
    ? (dateInput as any).toDate()
    : new Date(dateInput);

  if (isNaN(date.getTime())) return '';

  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();

  const formatted = `${day}-${month}-${year}`;
  return digitStyle === 'bn' ? toBnDigits(formatted) : formatted;
}

export function formatDateTimeBn(
  dateInput: Date | string | number | null | undefined,
  digitStyle: 'bn' | 'en' = 'bn'
): string {
  if (!dateInput) return '';
  const date = typeof dateInput === 'object' && 'toDate' in (dateInput as any)
    ? (dateInput as any).toDate()
    : new Date(dateInput);

  if (isNaN(date.getTime())) return '';

  const dateStr = formatDateBn(date, digitStyle);
  let hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const ampm = hours >= 12 ? 'অপরাহ্ন' : 'পূর্বাহ্ন';
  hours = hours % 12 || 12;

  const timeStr = digitStyle === 'bn'
    ? `${toBnDigits(hours)}:${toBnDigits(minutes)} ${ampm}`
    : `${hours}:${minutes} ${ampm}`;

  return `${dateStr}, ${timeStr}`;
}

/**
 * Approximate Bangla San (বঙ্গাব্দ) calculation for Bangladesh.
 * Pohela Boishakh is celebrated on April 14.
 * Months:
 * Boishakh (31), Jyoistho (31), Ashar (31), Srabon (31), Bhadro (31), Ashwin (31 - modified Bengali calendar in BD)
 * Kartik (30), Agrahayan (30), Poush (30), Magh (30), Falgun (29/30), Choitro (30)
 */
export function toBanglaSan(date: Date = new Date()): string {
  const day = date.getDate();
  const month = date.getMonth(); // 0-indexed (0=Jan, 3=Apr)
  const year = date.getFullYear();

  // Approximate Bangla year:
  // Before April 14, Bangla year is Gregorian - 594; from April 14, it is Gregorian - 593
  let banglaYear = year - 593;
  if (month < 3 || (month === 3 && day < 14)) {
    banglaYear = year - 594;
  }

  // Simplified approximate bangla month & date
  // Month calculation relative to April 14:
  const dayOfYear = Math.floor((date.getTime() - new Date(year, 0, 0).getTime()) / (1000 * 60 * 60 * 24));
  const april14DayOfYear = Math.floor((new Date(year, 3, 14).getTime() - new Date(year, 0, 0).getTime()) / (1000 * 60 * 60 * 24));

  let banglaMonthIndex = 0;
  let banglaDay = 1;

  if (dayOfYear >= april14DayOfYear) {
    const diff = dayOfYear - april14DayOfYear;
    // Boishakh to Ashwin have 31 days each (first 6 months = 186 days)
    if (diff < 186) {
      banglaMonthIndex = Math.floor(diff / 31);
      banglaDay = (diff % 31) + 1;
    } else {
      const remaining = diff - 186;
      banglaMonthIndex = 6 + Math.floor(remaining / 30);
      banglaDay = (remaining % 30) + 1;
      if (banglaMonthIndex > 11) banglaMonthIndex = 11;
    }
  } else {
    // Before April 14 (Poush, Magh, Falgun, Choitro)
    const prevYearApril14 = Math.floor((new Date(year - 1, 3, 14).getTime() - new Date(year - 1, 0, 0).getTime()) / (1000 * 60 * 60 * 24));
    const totalLastYearDays = 365;
    const diff = (totalLastYearDays - prevYearApril14) + dayOfYear;
    const remaining = diff - 186;
    banglaMonthIndex = 6 + Math.floor(remaining / 30);
    banglaDay = (remaining % 30) + 1;
    if (banglaMonthIndex > 11) banglaMonthIndex = 11;
  }

  const banglaMonth = BANGLA_MONTHS[banglaMonthIndex] || 'বৈশাখ';
  return `${toBnDigits(banglaDay)} ${banglaMonth}, ${toBnDigits(banglaYear)} বঙ্গাব্দ`;
}

export function getBengaliDayOfWeek(date: Date = new Date()): string {
  return BN_DAYS[date.getDay()];
}

export function isRecent(dateInput: Date | string | number | null | undefined, days = 3): boolean {
  if (!dateInput) return false;
  const date = typeof dateInput === 'object' && 'toDate' in (dateInput as any)
    ? (dateInput as any).toDate()
    : new Date(dateInput);
  if (isNaN(date.getTime())) return false;
  const diffTime = Math.abs(Date.now() - date.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays <= days;
}
