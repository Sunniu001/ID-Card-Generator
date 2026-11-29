import { useState, useMemo } from 'react';
import {
  Upload,
  FileSpreadsheet,
  FolderArchive,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Download,
  Trash2,
  User,
  ArrowRight,
  Image as ImageIcon,
  PenTool,
} from 'lucide-react';
import toast from 'react-hot-toast';
import Modal from '../common/Modal';
import {
  TARGET_FIELDS,
  parseSpreadsheetFile,
  autoMapColumns,
  mapRowsToEmployees,
  downloadSampleCsvTemplate,
} from '../../services/importService';
import { extractPhotosFromZip, matchPhotosToEmployees } from '../../services/photoService';
import { removeSignatureBackground } from '../../services/signatureService';
import { validateEmployee } from '../../utils/validators';
import { BLOOD_GROUPS, DESIGNATIONS } from '../../utils/constants';

export default function ImportModal({
  isOpen,
  onClose,
  existingIds = [],
  onImportConfirm,
}) {
  const [step, setStep] = useState(1); // 1: Upload & Map, 2: Preview, Fix & Confirm
  const [sheetFileName, setSheetFileName] = useState('');
  const [headers, setHeaders] = useState([]);
  const [rawRows, setRawRows] = useState([]);
  const [columnMapping, setColumnMapping] = useState({});

  const [zipFileName, setZipFileName] = useState('');
  const [extractedPhotos, setExtractedPhotos] = useState([]);
  const [draftRows, setDraftRows] = useState([]);
  const [unmatchedFiles, setUnmatchedFiles] = useState([]);
  const [importing, setImporting] = useState(false);

  const resetState = () => {
    setStep(1);
    setSheetFileName('');
    setHeaders([]);
    setRawRows([]);
    setColumnMapping({});
    setZipFileName('');
    setExtractedPhotos([]);
    setDraftRows([]);
    setUnmatchedFiles([]);
    setImporting(false);
  };

  const handleClose = () => {
    resetState();
    onClose();
  };

  const handleSpreadsheetChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const { headers: parsedHeaders, rows } = await parseSpreadsheetFile(file);
      setSheetFileName(file.name);
      setHeaders(parsedHeaders);
      setRawRows(rows);
      setColumnMapping(autoMapColumns(parsedHeaders));
      toast.success(`Loaded ${rows.length} row(s) from ${file.name}`);
    } catch (err) {
      toast.error(err.message || 'Failed to parse spreadsheet.');
    }
  };

  const handleZipChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const rawItems = await extractPhotosFromZip(file);
      // Auto-remove background on any signature images in the ZIP
      const processedItems = await Promise.all(
        rawItems.map(async (item) => {
          if (item.kind === 'signature') {
            try {
              const cleaned = await removeSignatureBackground(item.dataUrl);
              return { ...item, dataUrl: cleaned };
            } catch {
              return item;
            }
          }
          return item;
        })
      );

      setZipFileName(file.name);
      setExtractedPhotos(processedItems);

      if (step === 2 && draftRows.length > 0) {
        const result = matchPhotosToEmployees(draftRows, processedItems);
        setDraftRows(result.updatedRows);
        setUnmatchedFiles(result.unmatchedFiles);
        toast.success(
          `Extracted ${processedItems.length} file(s); matched ${result.matchedCount} photo(s) & ${result.matchedSignCount} sign(s).`
        );
      } else {
        toast.success(`Extracted ${processedItems.length} image(s) from ${file.name}`);
      }
    } catch (err) {
      toast.error(err.message || 'Failed to extract ZIP archive.');
    }
  };

  const handleProceedToPreview = () => {
    const mapped = mapRowsToEmployees(rawRows, columnMapping);
    if (extractedPhotos.length > 0) {
      const result = matchPhotosToEmployees(mapped, extractedPhotos);
      setDraftRows(result.updatedRows);
      setUnmatchedFiles(result.unmatchedFiles);
    } else {
      setDraftRows(mapped);
      setUnmatchedFiles([]);
    }
    setStep(2);
  };

  const handleRowEdit = (index, field, value) => {
    setDraftRows((prev) =>
      prev.map((row, i) => (i === index ? { ...row, [field]: value } : row))
    );
  };

  const handleRowPhotoUpload = (index, file) => {
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      setDraftRows((prev) =>
        prev.map((row, i) =>
          i === index
            ? { ...row, photo: reader.result, photoFileName: file.name }
            : row
        )
      );
    };
    reader.readAsDataURL(file);
  };

  const handleRowSignatureUpload = (index, file) => {
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = async () => {
      let signData = reader.result;
      try {
        signData = await removeSignatureBackground(reader.result);
      } catch {
        // Fallback to raw image
      }
      setDraftRows((prev) =>
        prev.map((row, i) =>
          i === index
            ? { ...row, signature: signData, signatureFileName: file.name }
            : row
        )
      );
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveRow = (index) => {
    setDraftRows((prev) => prev.filter((_, i) => i !== index));
  };

  // Compute per-row validation, intra-batch duplicate detection, and existing DB conflicts
  const validatedRows = useMemo(() => {
    const existingSet = new Set(existingIds.map((id) => id.toLowerCase()));
    const batchCounts = {};
    draftRows.forEach((r) => {
      const key = (r.id || '').trim().toLowerCase();
      if (key) batchCounts[key] = (batchCounts[key] || 0) + 1;
    });

    return draftRows.map((row) => {
      const { fieldErrors } = validateEmployee(row, [], null);
      const errors = { ...fieldErrors };
      const idKey = (row.id || '').trim().toLowerCase();

      if (idKey && existingSet.has(idKey)) {
        errors.id = `Already exists in database (will not overwrite)`;
      } else if (idKey && batchCounts[idKey] > 1) {
        errors.id = `Duplicate Employee ID in this import file`;
      }

      const errorMessages = Object.values(errors);
      return {
        row,
        errors,
        errorMessages,
        isValid: errorMessages.length === 0,
      };
    });
  }, [draftRows, existingIds]);

  const validRecords = validatedRows.filter((v) => v.isValid).map((v) => v.row);
  const invalidCount = validatedRows.length - validRecords.length;
  const missingPhotosList = draftRows.filter((r) => !r.photo).map((r) => r.id || `Row ${r._rowIndex}`);

  const handleConfirmImport = async () => {
    if (validRecords.length === 0) {
      toast.error('No valid records to import. Please fix errors first.');
      return;
    }
    setImporting(true);
    try {
      const result = await onImportConfirm(validRecords);
      toast.success(
        `Imported ${result.importedCount} employee(s).` +
          (result.skippedIds.length > 0
            ? ` Skipped ${result.skippedIds.length} duplicate(s).`
            : '')
      );
      handleClose();
    } catch (err) {
      toast.error(err.message || 'Bulk import failed.');
    } finally {
      setImporting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Bulk Import Employees"
      subtitle={
        step === 1
          ? 'Step 1 of 2: Upload Excel/CSV, map columns, and optionally upload a ZIP of photos.'
          : 'Step 2 of 2: Review records, resolve validation errors or duplicates, and confirm import.'
      }
      maxWidth="max-w-5xl"
    >
      {step === 1 ? (
        <div className="space-y-6">
          {/* Upload Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Spreadsheet Upload */}
            <div className="p-4 border-2 border-dashed border-gray-300 rounded-xl bg-gray-50/70 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 bg-green-100 text-green-700 rounded-lg">
                    <FileSpreadsheet size={20} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900">
                      1. Employee Spreadsheet
                    </p>
                    <p className="text-xs text-gray-500">Supports .xlsx, .xls, .csv</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={downloadSampleCsvTemplate}
                  className="inline-flex items-center gap-1 text-xs font-medium text-primary-600 hover:text-primary-700"
                >
                  <Download size={13} />
                  Sample CSV
                </button>
              </div>

              <label className="flex items-center justify-center gap-2 px-4 py-2.5 bg-white border border-gray-300 rounded-lg text-xs font-medium text-gray-700 hover:bg-gray-100 cursor-pointer transition-colors">
                <Upload size={14} />
                {sheetFileName ? `Selected: ${sheetFileName}` : 'Choose Spreadsheet File'}
                <input
                  type="file"
                  accept=".xlsx,.xls,.csv"
                  onChange={handleSpreadsheetChange}
                  className="hidden"
                />
              </label>

              {rawRows.length > 0 && (
                <p className="text-xs text-green-700 font-medium">
                  ✓ Parsed {rawRows.length} row(s) and {headers.length} column(s).
                </p>
              )}
            </div>

            {/* ZIP Photos & Signatures Upload */}
            <div className="p-4 border-2 border-dashed border-gray-300 rounded-xl bg-gray-50/70 space-y-2.5">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-blue-100 text-blue-700 rounded-lg">
                  <FolderArchive size={20} />
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900">
                    2. Photos & Signatures ZIP (Optional)
                  </p>
                  <p className="text-xs text-gray-500">
                    Auto-matched by Employee ID (images are not mandatory)
                  </p>
                </div>
              </div>

              <div className="text-[11px] bg-white border border-gray-200 rounded-lg px-3 py-2 text-gray-600 space-y-0.5">
                <div>
                  <span className="font-semibold text-gray-800">Photos:</span>{' '}
                  <code className="text-primary-700">&lt;EmployeeID&gt;.jpg</code> (e.g.{' '}
                  <code>PSP2346.jpg</code>)
                </div>
                <div>
                  <span className="font-semibold text-gray-800">Signatures:</span>{' '}
                  <code className="text-primary-700">&lt;EmployeeID&gt;_sign.jpg</code> or{' '}
                  <code>signatures/&lt;EmployeeID&gt;.jpg</code>
                </div>
              </div>

              <label className="flex items-center justify-center gap-2 px-4 py-2.5 bg-white border border-gray-300 rounded-lg text-xs font-medium text-gray-700 hover:bg-gray-100 cursor-pointer transition-colors">
                <Upload size={14} />
                {zipFileName ? `Selected: ${zipFileName}` : 'Choose ZIP Archive'}
                <input
                  type="file"
                  accept=".zip"
                  onChange={handleZipChange}
                  className="hidden"
                />
              </label>

              {extractedPhotos.length > 0 && (
                <p className="text-xs text-blue-700 font-medium">
                  ✓ Extracted {extractedPhotos.length} image(s).
                </p>
              )}
            </div>
          </div>

          {/* Column Mapping */}
          {headers.length > 0 && (
            <div className="border border-gray-200 rounded-xl overflow-hidden">
              <div className="bg-gray-50 px-4 py-3 border-b border-gray-200">
                <h4 className="text-sm font-semibold text-gray-900">
                  Column Mapping
                </h4>
                <p className="text-xs text-gray-500">
                  Verify how your spreadsheet columns map to employee fields.
                </p>
              </div>
              <div className="p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {TARGET_FIELDS.map((field) => (
                  <div key={field.key}>
                    <label className="block text-xs font-semibold text-gray-700 mb-1">
                      {field.label}{' '}
                      {field.required && <span className="text-red-500">*</span>}
                    </label>
                    <select
                      value={columnMapping[field.key] || ''}
                      onChange={(e) =>
                        setColumnMapping((prev) => ({
                          ...prev,
                          [field.key]: e.target.value,
                        }))
                      }
                      className="w-full px-3 py-1.5 border border-gray-300 rounded-lg text-xs bg-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                    >
                      <option value="">— Not Mapped —</option>
                      {headers.map((h) => (
                        <option key={h} value={h}>
                          {h}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={rawRows.length === 0}
              onClick={handleProceedToPreview}
              className="inline-flex items-center gap-2 px-5 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Preview & Validate ({rawRows.length})
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Summary & ZIP Upload Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 bg-gray-50 rounded-xl border border-gray-200 text-xs">
            <div className="flex flex-wrap items-center gap-4">
              <span className="inline-flex items-center gap-1.5 font-semibold text-green-700">
                <CheckCircle2 size={15} />
                {validRecords.length} Valid
              </span>
              <span className="inline-flex items-center gap-1.5 font-semibold text-red-600">
                <XCircle size={15} />
                {invalidCount} With Errors / Duplicates
              </span>
              <span className="inline-flex items-center gap-1.5 font-semibold text-amber-700">
                <AlertTriangle size={15} />
                {missingPhotosList.length} Missing Photo(s)
              </span>
            </div>

            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-gray-300 rounded-lg text-xs font-medium text-gray-700 hover:bg-gray-100 cursor-pointer">
              <FolderArchive size={14} />
              {zipFileName ? 'Replace Photos ZIP' : 'Upload Photos ZIP'}
              <input
                type="file"
                accept=".zip"
                onChange={handleZipChange}
                className="hidden"
              />
            </label>
          </div>

          {/* Unmatched ZIP Files / Missing Photos Warnings */}
          {(unmatchedFiles.length > 0 || missingPhotosList.length > 0) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              {missingPhotosList.length > 0 && (
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-amber-800">
                  <p className="font-semibold mb-1">
                    Missing Photographs ({missingPhotosList.length}):
                  </p>
                  <p className="truncate" title={missingPhotosList.join(', ')}>
                    {missingPhotosList.join(', ')}
                  </p>
                </div>
              )}
              {unmatchedFiles.length > 0 && (
                <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg text-blue-800">
                  <p className="font-semibold mb-1">
                    Unmatched ZIP Files ({unmatchedFiles.length}):
                  </p>
                  <p className="truncate" title={unmatchedFiles.join(', ')}>
                    {unmatchedFiles.join(', ')}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Editable Preview Table */}
          <div className="border border-gray-200 rounded-xl overflow-x-auto max-h-[45vh]">
            <table className="w-full text-xs">
              <thead className="bg-gray-50 border-b border-gray-200 sticky top-0 z-10 text-gray-600">
                <tr>
                  <th className="px-2.5 py-2 text-left">Status</th>
                  <th className="px-2.5 py-2 text-left">Photo</th>
                  <th className="px-2.5 py-2 text-left">Sign</th>
                  <th className="px-2.5 py-2 text-left">Employee ID *</th>
                  <th className="px-2.5 py-2 text-left">नाम (Hindi) *</th>
                  <th className="px-2.5 py-2 text-left">Name *</th>
                  <th className="px-2.5 py-2 text-left">पद (Hindi) *</th>
                  <th className="px-2.5 py-2 text-left">Designation *</th>
                  <th className="px-2.5 py-2 text-left">Blood *</th>
                  <th className="px-2.5 py-2 text-left">Issue Date *</th>
                  <th className="px-2.5 py-2 text-left">Valid Upto *</th>
                  <th className="px-2.5 py-2 text-right">Remove</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {validatedRows.map(({ row, errors, errorMessages, isValid }, idx) => (
                  <tr
                    key={idx}
                    className={isValid ? 'bg-white' : 'bg-red-50/40'}
                  >
                    <td className="px-2.5 py-2 whitespace-nowrap">
                      {isValid ? (
                        <span className="inline-flex items-center gap-1 text-green-700 font-medium">
                          <CheckCircle2 size={14} /> Valid
                        </span>
                      ) : (
                        <span
                          title={errorMessages.join('\n')}
                          className="inline-flex items-center gap-1 text-red-600 font-medium cursor-help"
                        >
                          <XCircle size={14} /> {errorMessages.length} issue(s)
                        </span>
                      )}
                    </td>
                    <td className="px-2.5 py-2">
                      <label className="cursor-pointer block w-8 h-9 rounded border border-gray-300 bg-gray-100 overflow-hidden flex items-center justify-center relative group">
                        {row.photo ? (
                          <img
                            src={row.photo}
                            alt=""
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <User size={14} className="text-gray-400" />
                        )}
                        <span className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white transition-opacity">
                          <ImageIcon size={12} />
                        </span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={(e) => handleRowPhotoUpload(idx, e.target.files?.[0])}
                          className="hidden"
                        />
                      </label>
                    </td>
                    <td className="px-2.5 py-2">
                      <label className="cursor-pointer block w-12 h-9 rounded border border-gray-300 bg-white overflow-hidden flex items-center justify-center relative group">
                        {row.signature ? (
                          <img
                            src={row.signature}
                            alt=""
                            className="max-w-full max-h-full object-contain"
                          />
                        ) : (
                          <PenTool size={13} className="text-gray-400" />
                        )}
                        <span className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white transition-opacity">
                          <ImageIcon size={12} />
                        </span>
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={(e) => handleRowSignatureUpload(idx, e.target.files?.[0])}
                          className="hidden"
                        />
                      </label>
                    </td>
                    <td className="px-2 py-2">
                      <input
                        type="text"
                        value={row.id}
                        onChange={(e) => handleRowEdit(idx, 'id', e.target.value)}
                        className={`w-28 px-2 py-1 border rounded text-xs font-mono ${
                          errors.id ? 'border-red-400 bg-red-50' : 'border-gray-300'
                        }`}
                      />
                      {errors.id && (
                        <p className="text-[10px] text-red-600 mt-0.5 max-w-[120px] leading-tight">
                          {errors.id}
                        </p>
                      )}
                    </td>
                    <td className="px-2 py-2">
                      <input
                        type="text"
                        value={row.nameHindi}
                        onChange={(e) => handleRowEdit(idx, 'nameHindi', e.target.value)}
                        className={`w-32 px-2 py-1 border rounded text-xs font-hindi ${
                          errors.nameHindi ? 'border-red-400 bg-red-50' : 'border-gray-300'
                        }`}
                      />
                    </td>
                    <td className="px-2 py-2">
                      <input
                        type="text"
                        value={row.name}
                        onChange={(e) => handleRowEdit(idx, 'name', e.target.value)}
                        className={`w-32 px-2 py-1 border rounded text-xs ${
                          errors.name ? 'border-red-400 bg-red-50' : 'border-gray-300'
                        }`}
                      />
                    </td>
                    <td className="px-2 py-2">
                      <input
                        type="text"
                        value={row.padHindi}
                        onChange={(e) => handleRowEdit(idx, 'padHindi', e.target.value)}
                        className={`w-32 px-2 py-1 border rounded text-xs font-hindi ${
                          errors.padHindi ? 'border-red-400 bg-red-50' : 'border-gray-300'
                        }`}
                      />
                    </td>
                    <td className="px-2 py-2">
                      <select
                        value={row.designation}
                        onChange={(e) => {
                          const val = e.target.value;
                          const match = DESIGNATIONS.find((d) => d.english === val);
                          setDraftRows((prev) =>
                            prev.map((r, i) =>
                              i === idx
                                ? {
                                    ...r,
                                    designation: val,
                                    padHindi: match ? match.hindi : r.padHindi,
                                  }
                                : r
                            )
                          );
                        }}
                        className={`w-40 px-1.5 py-1 border rounded text-xs ${
                          errors.designation ? 'border-red-400 bg-red-50' : 'border-gray-300'
                        }`}
                      >
                        <option value="">Select designation</option>
                        {DESIGNATIONS.map((d) => (
                          <option key={d.english} value={d.english}>
                            {d.english}
                          </option>
                        ))}
                        {row.designation &&
                          !DESIGNATIONS.some((d) => d.english === row.designation) && (
                            <option value={row.designation}>{row.designation}</option>
                          )}
                      </select>
                    </td>
                    <td className="px-2 py-2">
                      <select
                        value={row.bloodGroup}
                        onChange={(e) => handleRowEdit(idx, 'bloodGroup', e.target.value)}
                        className={`w-16 px-1.5 py-1 border rounded text-xs ${
                          errors.bloodGroup ? 'border-red-400 bg-red-50' : 'border-gray-300'
                        }`}
                      >
                        <option value="">—</option>
                        {BLOOD_GROUPS.map((bg) => (
                          <option key={bg} value={bg}>
                            {bg}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="px-2 py-2">
                      <input
                        type="date"
                        value={row.dateOfIssue}
                        onChange={(e) => handleRowEdit(idx, 'dateOfIssue', e.target.value)}
                        className={`px-1.5 py-1 border rounded text-xs ${
                          errors.dateOfIssue ? 'border-red-400 bg-red-50' : 'border-gray-300'
                        }`}
                      />
                    </td>
                    <td className="px-2 py-2">
                      <input
                        type="date"
                        value={row.validUpto}
                        onChange={(e) => handleRowEdit(idx, 'validUpto', e.target.value)}
                        className={`px-1.5 py-1 border rounded text-xs ${
                          errors.validUpto ? 'border-red-400 bg-red-50' : 'border-gray-300'
                        }`}
                      />
                    </td>
                    <td className="px-2 py-2 text-right">
                      <button
                        type="button"
                        onClick={() => handleRemoveRow(idx)}
                        className="p-1 text-gray-400 hover:text-red-600 rounded"
                        title="Remove row"
                      >
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Footer Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Back to Mapping
            </button>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleClose}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={importing || validRecords.length === 0}
                onClick={handleConfirmImport}
                className="px-5 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {importing
                  ? 'Importing...'
                  : `Confirm & Import ${validRecords.length} Valid Record(s)`}
              </button>
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
}
