import dayjs from 'dayjs';

/**
 * Format a date string to DD/MM/YYYY for card display (e.g. Date of issue).
 */
export function formatCardDate(dateStr) {
  if (!dateStr) return '';
  return dayjs(dateStr).format('DD/MM/YYYY');
}

/**
 * Format a date string to DD MMM YYYY for Valid Upto box (e.g. 31 Dec 2029).
 */
export function formatValidUptoDate(dateStr) {
  if (!dateStr) return '';
  return dayjs(dateStr).format('DD MMM YYYY');
}

/**
 * Format a date string to YYYY-MM-DD for form inputs.
 */
export function formatInputDate(dateStr) {
  if (!dateStr) return '';
  return dayjs(dateStr).format('YYYY-MM-DD');
}

/**
 * Truncate text to a max length with ellipsis.
 */
export function truncate(text, maxLength = 30) {
  if (!text || text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '…';
}
