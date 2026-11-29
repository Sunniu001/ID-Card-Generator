import * as XLSX from 'xlsx';
import dayjs from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat.js';
import { findHindiPad, findEnglishDesignation } from '../utils/constants.js';

dayjs.extend(customParseFormat);

export const TARGET_FIELDS = [
  { key: 'id', label: 'Employee ID', required: true },
  { key: 'nameHindi', label: 'Name (Hindi / नाम)', required: true },
  { key: 'name', label: 'Name (English)', required: true },
  { key: 'designation', label: 'Designation (English)', required: true },
  { key: 'padHindi', label: 'Pad (Hindi / पद)', required: true },
  { key: 'bloodGroup', label: 'Blood Group', required: true },
  { key: 'dateOfIssue', label: 'Date of Issue', required: true },
  { key: 'validUpto', label: 'Validity Date (Valid Upto)', required: true },
  { key: 'photoFileName', label: 'Photo Filename (Optional)', required: false },
  { key: 'signatureFileName', label: 'Signature Filename (Optional)', required: false },
];

const HEADER_ALIASES = {
  id: ['employee id', 'emp id', 'empid', 'id', 'employee_id', 'emp_id', 'code', 'आईडी'],
  nameHindi: ['नाम (hindi name)', 'name (hindi)', 'name hindi', 'hindi name', 'हिंदी में', 'नाम', 'name_hindi', 'namehindi'],
  name: ['employee name - english', 'employee name – english', 'name (english)', 'english name', 'employee name', 'full name', 'name'],
  designation: ['designation (english)', 'english designation', 'designation / पदनाम', 'designation', 'desg', 'role', 'position'],
  padHindi: ['पद (hindi designation)', 'pad (hindi)', 'pad hindi', 'hindi designation', 'पदनाम', 'पद', 'pad', 'pad_hindi', 'padhindi'],
  bloodGroup: ['blood group', 'bloodgroup', 'blood_group', 'रक्त समूह', 'blood', 'bg'],
  dateOfIssue: ['date of issue', 'issue date', 'issued date', 'issued on', 'date of issuing', 'issue', 'doi', 'जारी'],
  validUpto: ['validity date (valid upto)', 'valid upto', 'valid up to', 'validity date', 'valid till', 'valid until', 'validity', 'expiry date', 'expiry', 'वैध'],
  photoFileName: ['passport size photograph', 'employee photograph', 'photo filename', 'photo', 'photofilename', 'photo_filename', 'image', 'picture', 'फोटो'],
  signatureFileName: ['employee signature', 'signature filename', 'signature', 'sign', 'हस्ताक्षर'],
};

/**
 * Normalize a date cell value (Excel serial number, Date, DD/MM/YYYY, YYYY-MM-DD) to YYYY-MM-DD.
 */
export function normalizeSpreadsheetDate(value) {
  if (value === null || value === undefined || value === '') return '';

  // Excel serial number
  if (typeof value === 'number' && value > 1000) {
    const parsed = XLSX.SSF.parse_date_code(value);
    if (parsed) {
      const m = String(parsed.m).padStart(2, '0');
      const d = String(parsed.d).padStart(2, '0');
      return `${parsed.y}-${m}-${d}`;
    }
  }

  if (value instanceof Date && !isNaN(value.getTime())) {
    return dayjs(value).format('YYYY-MM-DD');
  }

  const str = String(value).trim();
  const formats = ['YYYY-MM-DD', 'DD/MM/YYYY', 'DD-MM-YYYY', 'D/M/YYYY', 'MM/DD/YYYY', 'YYYY/MM/DD'];
  for (const fmt of formats) {
    const d = dayjs(str, fmt, true);
    if (d.isValid()) return d.format('YYYY-MM-DD');
  }

  const fallback = dayjs(str);
  return fallback.isValid() ? fallback.format('YYYY-MM-DD') : '';
}

/**
 * Parse an uploaded .xlsx, .xls, or .csv file into { headers, rows }.
 */
export async function parseSpreadsheetFile(file) {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array', cellDates: true });
  const firstSheetName = workbook.SheetNames[0];
  if (!firstSheetName) {
    throw new Error('The uploaded spreadsheet has no sheets.');
  }

  const sheet = workbook.Sheets[firstSheetName];
  const rawMatrix = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });

  if (!rawMatrix || rawMatrix.length < 2) {
    throw new Error('Spreadsheet must contain a header row and at least one data row.');
  }

  const rawHeaders = rawMatrix[0].map((h) => String(h || '').replace(/\s+/g, ' ').trim());
  const headers = rawHeaders.filter(Boolean);

  // Build row objects keyed by the exact normalized header string so trailing spaces/newlines never cause undefined lookups
  const rows = [];
  for (let r = 1; r < rawMatrix.length; r++) {
    const rowArr = rawMatrix[r];
    if (!rowArr || rowArr.every((cell) => cell === '' || cell === null || cell === undefined)) {
      continue;
    }
    const obj = {};
    for (let c = 0; c < rawHeaders.length; c++) {
      const key = rawHeaders[c];
      if (!key) continue;
      obj[key] = rowArr[c] !== undefined && rowArr[c] !== null ? rowArr[c] : '';
    }
    rows.push(obj);
  }

  return { headers, rows, sheetName: firstSheetName };
}

/**
 * Auto-detect column mapping from spreadsheet headers to target employee fields.
 * Handles newlines, extra whitespace, and prevents one header from being claimed twice.
 */
export function autoMapColumns(headers = []) {
  const mapping = {};
  const usedHeaders = new Set();
  const normalizedHeaders = headers.map((h) => ({
    raw: h,
    norm: h.toLowerCase().replace(/[\r\n_]+/g, ' ').replace(/\s+/g, ' ').trim(),
  }));

  // Pass 1: Exact normalized match
  for (const field of TARGET_FIELDS) {
    const aliases = HEADER_ALIASES[field.key] || [field.key.toLowerCase()];
    const exact = normalizedHeaders.find(
      (h) => !usedHeaders.has(h.raw) && aliases.includes(h.norm)
    );
    if (exact) {
      mapping[field.key] = exact.raw;
      usedHeaders.add(exact.raw);
    }
  }

  // Pass 2: Partial match for any remaining unmapped fields
  for (const field of TARGET_FIELDS) {
    if (mapping[field.key]) continue;
    const aliases = HEADER_ALIASES[field.key] || [field.key.toLowerCase()];
    const partial = normalizedHeaders.find(
      (h) =>
        !usedHeaders.has(h.raw) &&
        aliases.some((alias) => h.norm.includes(alias))
    );
    if (partial) {
      mapping[field.key] = partial.raw;
      usedHeaders.add(partial.raw);
    } else {
      mapping[field.key] = '';
    }
  }

  return mapping;
}

/**
 * Apply column mapping to raw spreadsheet rows to produce normalized employee draft records.
 */
export function mapRowsToEmployees(rows = [], columnMapping = {}) {
  return rows.map((row, index) => {
    const getVal = (fieldKey) => {
      const col = columnMapping[fieldKey];
      if (!col) return '';
      const val = row[col];
      return val === null || val === undefined ? '' : String(val).trim();
    };

    const getRaw = (fieldKey) => {
      const col = columnMapping[fieldKey];
      return col ? row[col] : '';
    };

    const rawDesignation = getVal('designation');
    const rawPadHindi = getVal('padHindi');
    const designation = rawDesignation || findEnglishDesignation(rawPadHindi);
    const padHindi = rawPadHindi || findHindiPad(designation);

    return {
      _rowIndex: index + 2, // 1-indexed + header row
      id: getVal('id'),
      nameHindi: getVal('nameHindi'),
      name: getVal('name'),
      padHindi,
      designation,
      bloodGroup: getVal('bloodGroup').toUpperCase(),
      dateOfIssue: normalizeSpreadsheetDate(getRaw('dateOfIssue')),
      validUpto: normalizeSpreadsheetDate(getRaw('validUpto')),
      photoFileName: getVal('photoFileName'),
      photo: null,
      signatureFileName: getVal('signatureFileName'),
      signature: null,
    };
  });
}

/**
 * Generate and download a sample CSV template so administrators know the expected format.
 */
export function downloadSampleCsvTemplate() {
  const headers = [
    'Employee ID',
    'Name (Hindi)',
    'Name',
    'Pad',
    'Designation',
    'Blood Group',
    'Date of Issue',
    'Valid Upto',
    'Photo Filename',
  ];
  const sampleRow = [
    'RPO-RNC-101',
    'विकास कुमार गुप्ता',
    'Vikas Kumar Gupta',
    'पासपोर्ट सहायक',
    'Passport Assistant',
    'O+',
    '2026-11-29',
    '2029-11-28',
    'RPO-RNC-101.jpg',
  ];
  const csv = [headers.join(','), sampleRow.join(',')].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'employee_import_template.csv';
  link.click();
  URL.revokeObjectURL(url);
}
