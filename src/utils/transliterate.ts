const COMMON_NAMES_AR: Record<string, string> = {
  meziane: 'مزيان',
  yacine: 'ياسين',
  amrani: 'عمراني',
  amine: 'أمين',
  imane: 'إيمان',
  bouzid: 'بوزيد',
  nassim: 'نسيم',
  cherif: 'شريف',
  karim: 'كريم',
  riad: 'رياض',
  haddad: 'حداد',
  yasmine: 'ياسمين',
  ouali: 'والي',
  saidi: 'سعيدي',
  lina: 'لينة',
  gharbi: 'غربي',
  sofiane: 'سفيان',
  ferhat: 'فرحات',
  omar: 'عمر',
  djebbar: 'جبار',
  rachid: 'رشيد',
  slimani: 'سليماني',
  nadia: 'نادية',
  testi: 'تستي',
  mohamed: 'محمد',
  ahmed: 'أحمد',
  sarah: 'سارة',
  mehdi: 'مهدي',
  walid: 'وليد',
  samira: 'سميرة',
  kamel: 'كمال',
  farid: 'فريد',
  salim: 'سليم',
  adel: 'عادل',
  meriem: 'مريم',
  ines: 'إيناس',
  bilal: 'بلال',
  mourad: 'مراد',
  hakim: 'حكيم',
  leila: 'ليلى',
};

const DIGRAPHS: Array<[string, string]> = [
  ['ch', 'ش'],
  ['sh', 'ش'],
  ['kh', 'خ'],
  ['gh', 'غ'],
  ['th', 'ث'],
  ['dh', 'ذ'],
  ['ou', 'و'],
  ['dj', 'ج'],
];

const CHARS: Record<string, string> = {
  a: 'ا',
  b: 'ب',
  c: 'ك',
  d: 'د',
  e: 'ي',
  f: 'ف',
  g: 'ق',
  h: 'ه',
  i: 'ي',
  j: 'ج',
  k: 'ك',
  l: 'ل',
  m: 'م',
  n: 'ن',
  o: 'و',
  p: 'ب',
  q: 'ق',
  r: 'ر',
  s: 'س',
  t: 'ت',
  u: 'و',
  v: 'ف',
  w: 'و',
  x: 'كس',
  y: 'ي',
  z: 'ز',
};

export function transliterateToArabic(input: string): string {
  const clean = input.trim().toLowerCase();
  if (!clean) return '';

  return clean
    .split(/\s+/)
    .map((word) => {
      if (COMMON_NAMES_AR[word]) return COMMON_NAMES_AR[word];
      let out = '';
      let i = 0;
      while (i < word.length) {
        const pair = word.slice(i, i + 2);
        const dig = DIGRAPHS.find(([k]) => k === pair);
        if (dig) {
          out += dig[1];
          i += 2;
          continue;
        }
        const ch = word[i];
        if (i > 0 && i < word.length - 1 && (ch === 'e' || ch === 'a')) {
          i += 1;
          continue;
        }
        out += CHARS[ch] ?? ch;
        i += 1;
      }
      return out;
    })
    .join(' ');
}
