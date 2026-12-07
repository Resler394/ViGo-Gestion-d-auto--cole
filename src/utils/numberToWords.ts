const UNITS = [
  'zéro',
  'un',
  'deux',
  'trois',
  'quatre',
  'cinq',
  'six',
  'sept',
  'huit',
  'neuf',
  'dix',
  'onze',
  'douze',
  'treize',
  'quatorze',
  'quinze',
  'seize',
  'dix-sept',
  'dix-huit',
  'dix-neuf',
];

const TENS = [
  '',
  'dix',
  'vingt',
  'trente',
  'quarante',
  'cinquante',
  'soixante',
  'soixante',
  'quatre-vingt',
  'quatre-vingt',
];

function convertBelowHundred(n: number): string {
  if (n < 20) return UNITS[n];
  const ten = Math.floor(n / 10);
  const unit = n % 10;

  if (ten === 7 || ten === 9) {
    const base = TENS[ten];
    const rem = 10 + unit;
    if (rem === 11 && ten === 7) return 'soixante et onze';
    return `${base}-${UNITS[rem]}`;
  }

  if (ten === 8) {
    if (unit === 0) return 'quatre-vingts';
    return `quatre-vingt-${UNITS[unit]}`;
  }

  if (unit === 0) return TENS[ten];
  if (unit === 1) return `${TENS[ten]} et un`;
  return `${TENS[ten]}-${UNITS[unit]}`;
}

function convertBelowThousand(n: number): string {
  if (n < 100) return convertBelowHundred(n);
  const hundreds = Math.floor(n / 100);
  const rest = n % 100;

  let prefix = hundreds === 1 ? 'cent' : `${UNITS[hundreds]} cent`;
  if (rest === 0 && hundreds > 1) {
    prefix += 's';
  }
  if (rest === 0) return prefix;
  return `${prefix} ${convertBelowHundred(rest)}`;
}

export function numberToFrenchWords(amount: number): string {
  const n = Math.max(0, Math.round(amount));
  if (n === 0) return 'Zéro dinar algérien';

  const millions = Math.floor(n / 1_000_000);
  const thousands = Math.floor((n % 1_000_000) / 1000);
  const remainder = n % 1000;

  const parts: string[] = [];

  if (millions > 0) {
    parts.push(
      millions === 1
        ? 'un million'
        : `${convertBelowThousand(millions)} millions`,
    );
  }

  if (thousands > 0) {
    if (thousands === 1) {
      parts.push('mille');
    } else {
      parts.push(`${convertBelowThousand(thousands)} mille`);
    }
  }

  if (remainder > 0) {
    parts.push(convertBelowThousand(remainder));
  }

  const text = parts.join(' ');
  const currency = n === 1 ? 'dinar algérien' : 'dinars algériens';
  const full = `${text} ${currency}`;
  return full.charAt(0).toUpperCase() + full.slice(1);
}

export function formatDZD(amount: number): string {
  return `${Math.round(amount)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} DA`;
}

export function formatDateFR(isoDate: string): string {
  if (!isoDate) return '—';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}
