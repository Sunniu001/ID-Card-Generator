import { BLOOD_GROUPS } from './constants.js';

/**
 * Validate a single employee record.
 * Returns { valid, fieldErrors } where fieldErrors maps field names to error messages.
 */
export function validateEmployee(employee, existingIds = [], editingOriginalId = null) {
  const fieldErrors = {};

  const trimmedId = (employee.id || '').trim();
  if (!trimmedId) {
    fieldErrors.id = 'Employee ID is required.';
  } else {
    const isDuplicate = existingIds.some(
      (existingId) =>
        existingId.toLowerCase() === trimmedId.toLowerCase() &&
        (!editingOriginalId || existingId.toLowerCase() !== editingOriginalId.toLowerCase())
    );
    if (isDuplicate) {
      fieldErrors.id = `Employee ID "${trimmedId}" already exists.`;
    }
  }

  if (!employee.name || !employee.name.trim()) {
    fieldErrors.name = 'Name (English) is required.';
  }

  if (!employee.nameHindi || !employee.nameHindi.trim()) {
    fieldErrors.nameHindi = 'Name (Hindi) is required.';
  }

  if (!employee.padHindi || !employee.padHindi.trim()) {
    fieldErrors.padHindi = 'Pad (Hindi designation) is required.';
  }

  if (!employee.designation || !employee.designation.trim()) {
    fieldErrors.designation = 'Designation (English) is required.';
  }

  if (!employee.bloodGroup) {
    fieldErrors.bloodGroup = 'Blood group is required.';
  } else if (!BLOOD_GROUPS.includes(employee.bloodGroup)) {
    fieldErrors.bloodGroup = `Invalid blood group: ${employee.bloodGroup}`;
  }

  if (!employee.dateOfIssue) {
    fieldErrors.dateOfIssue = 'Date of issue is required.';
  }

  if (!employee.validUpto) {
    fieldErrors.validUpto = 'Validity date is required.';
  }

  return {
    valid: Object.keys(fieldErrors).length === 0,
    fieldErrors,
  };
}

/**
 * Check if an employee record is complete (all required fields + photo).
 */
export function isRecordComplete(employee) {
  return Boolean(
    employee?.id &&
      employee?.name &&
      employee?.nameHindi &&
      employee?.designation &&
      employee?.padHindi &&
      employee?.bloodGroup &&
      employee?.dateOfIssue &&
      employee?.validUpto &&
      employee?.photo
  );
}

/**
 * Return list of missing fields for an employee record.
 */
export function getMissingFields(employee) {
  const missing = [];
  if (!employee?.id) missing.push('Employee ID');
  if (!employee?.nameHindi) missing.push('नाम');
  if (!employee?.name) missing.push('Name');
  if (!employee?.padHindi) missing.push('पद');
  if (!employee?.designation) missing.push('Designation');
  if (!employee?.bloodGroup) missing.push('Blood Group');
  if (!employee?.dateOfIssue) missing.push('Date of Issue');
  if (!employee?.validUpto) missing.push('Valid Upto');
  if (!employee?.photo) missing.push('Photo');
  return missing;
}
