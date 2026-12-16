/**
 * Formats a numeric value into Indonesian Rupiah (IDR) currency string.
 * This function assumes the input value is already in the final unit (not in millions).
 * 
 * @param value The numeric value to format
 * @returns Formatted currency string (e.g., "Rp 50.000.000")
 */
export const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(value).replace('IDR', 'Rp').trim();
};

/**
 * Parses a date string (YYYY-MM-DD, DD/MM/YYYY, DD-MM-YYYY, or ISO) and optional time string (HH:mm or HH.mm)
 * into epoch milliseconds for chronological sorting. Returns Number.MAX_SAFE_INTEGER for empty/unparseable dates.
 */
export const parseDateTimeMs = (dateStr: string, timeStr?: string): number => {
  if (!dateStr) return Number.MAX_SAFE_INTEGER;
  const trimmed = dateStr.trim();

  let year: number | undefined;
  let month: number | undefined;
  let day: number | undefined;

  const ymdMatch = trimmed.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
  const dmyMatch = trimmed.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})/);

  if (ymdMatch) {
    year = Number(ymdMatch[1]);
    month = Number(ymdMatch[2]);
    day = Number(ymdMatch[3]);
  } else if (dmyMatch) {
    day = Number(dmyMatch[1]);
    month = Number(dmyMatch[2]);
    year = Number(dmyMatch[3]);
  } else {
    const parsed = Date.parse(trimmed);
    if (!Number.isNaN(parsed)) return parsed;
    return Number.MAX_SAFE_INTEGER;
  }

  let hour = 0;
  let minute = 0;
  if (timeStr) {
    const timeMatch = timeStr.trim().match(/(\d{1,2})[:.](\d{2})/);
    if (timeMatch) {
      hour = Number(timeMatch[1]);
      minute = Number(timeMatch[2]);
    }
  }

  return new Date(year, month - 1, day, hour, minute).getTime();
};
