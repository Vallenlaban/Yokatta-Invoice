const ONES = [
  '',
  'satu',
  'dua',
  'tiga',
  'empat',
  'lima',
  'enam',
  'tujuh',
  'delapan',
  'sembilan',
  'sepuluh',
  'sebelas',
];

function convertBelowThousand(n: number): string {
  if (n < 12) return ONES[n];
  if (n < 20) return `${ONES[n - 10]} belas`;
  if (n < 100) {
    const tens = Math.floor(n / 10);
    const rem = n % 10;
    return `${ONES[tens]} puluh${rem ? ` ${ONES[rem]}` : ''}`;
  }
  const hundreds = Math.floor(n / 100);
  const rem = n % 100;
  const prefix = hundreds === 1 ? 'seratus' : `${ONES[hundreds]} ratus`;
  return `${prefix}${rem ? ` ${convertBelowThousand(rem)}` : ''}`;
}

function convertIntegerToIndonesianWords(num: number): string {
  if (num === 0) return 'nol';
  if (num < 0) return `minus ${convertIntegerToIndonesianWords(Math.abs(num))}`;

  const parts: string[] = [];
  const scales = [
    { value: 1_000_000_000_000, label: 'triliun' },
    { value: 1_000_000_000, label: 'miliar' },
    { value: 1_000_000, label: 'juta' },
    { value: 1_000, label: 'ribu' },
  ];

  let remaining = Math.floor(num);

  for (const scale of scales) {
    if (remaining >= scale.value) {
      const chunk = Math.floor(remaining / scale.value);
      remaining %= scale.value;
      if (scale.value === 1_000 && chunk === 1) {
        parts.push('seribu');
      } else {
        parts.push(`${convertBelowThousand(chunk)} ${scale.label}`);
      }
    }
  }

  if (remaining > 0) {
    parts.push(convertBelowThousand(remaining));
  }

  return parts.join(' ').replace(/\s+/g, ' ').trim();
}

export function numberToTerbilang(amount: number): string {
  if (!Number.isFinite(amount) || amount <= 0) {
    return 'nol rupiah';
  }
  return `${convertIntegerToIndonesianWords(Math.round(amount))} rupiah`;
}

export function formatIDR(amount: number, withSpace = true): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  const formatted = new Intl.NumberFormat('id-ID').format(safe);
  return withSpace ? `IDR. ${formatted},-` : `IDR.${formatted},-`;
}

export function calculateInvoiceTotal(items: { qty: number; unitPrice: number }[]): number {
  return items.reduce((sum, item) => {
    const q = Number.isFinite(item.qty) ? item.qty : 0;
    const p = Number.isFinite(item.unitPrice) ? item.unitPrice : 0;
    return sum + q * p;
  }, 0);
}

/**
 * Generates next sequential invoice number matching pattern e.g. YLI/144/12/26 -> YLI/145/12/26
 */
export function incrementInvoiceNumber(currentNo: string, existingNos: string[] = []): string {
  const now = new Date();
  const currentMonth = String(now.getMonth() + 1).padStart(2, '0');
  const currentYear = String(now.getFullYear()).slice(-2);

  const allNos = [currentNo, ...existingNos];
  let maxSeq = 0;
  let prefix = 'YLI';

  for (const no of allNos) {
    const match = no.trim().match(/^([A-Za-z0-9-]+)\/(\d+)\/(\d{1,2})\/(\d{2,4})$/);
    if (match) {
      prefix = match[1];
      const seq = parseInt(match[2], 10);
      if (seq > maxSeq) maxSeq = seq;
    }
  }

  if (maxSeq > 0) {
    const nextSeq = String(maxSeq + 1).padStart(3, '0');
    return `${prefix}/${nextSeq}/${currentMonth}/${currentYear}`;
  }

  return `YLI/001/${currentMonth}/${currentYear}`;
}

export function generateId(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

/**
 * Renders ordinal indicators like "14th" with clean superscript matching the sample PDF.
 */
export function splitOrdinalTokens(text: string): Array<{ text: string; sup?: string }> {
  const regex = /(\d+)(st|nd|rd|th)\b/gi;
  const result: Array<{ text: string; sup?: string }> = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      result.push({ text: text.slice(lastIndex, match.index) });
    }
    result.push({ text: match[1], sup: match[2].toLowerCase() });
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    result.push({ text: text.slice(lastIndex) });
  }

  return result;
}
