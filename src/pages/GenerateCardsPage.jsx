import { useState, useEffect, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  CreditCard,
  UserPlus,
  AlertCircle,
  CheckCircle2,
  FileDown,
  ImageDown,
  Files,
  Loader2,
  AlertTriangle,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useEmployees } from '../context/EmployeeContext';
import CardPreview from '../components/card/CardPreview';
import CardRenderer from '../components/card/CardRenderer';
import { isRecordComplete, getMissingFields } from '../utils/validators';
import { formatCardDate } from '../utils/formatters';
import { exportCardAsPng } from '../services/exportService';
import {
  generateSingleEmployeePdf,
  generateBulkEmployeesPdf,
} from '../services/pdfService';

export default function GenerateCardsPage() {
  const { employees, settings } = useEmployees();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const rendererRef = useRef(null);

  const paramId = searchParams.get('id');
  const [selectedId, setSelectedId] = useState(paramId || '');
  const [selectedForBulk, setSelectedForBulk] = useState([]);

  const [exportingSingle, setExportingSingle] = useState(false);
  const [bulkProgress, setBulkProgress] = useState(null); // { current, total, employeeName }
  const [bulkErrors, setBulkErrors] = useState([]);

  useEffect(() => {
    if (paramId && employees.some((e) => e.id === paramId)) {
      setSelectedId(paramId);
    } else if ((!selectedId || !employees.some((e) => e.id === selectedId)) && employees.length > 0) {
      setSelectedId(employees[0].id);
    }
  }, [paramId, employees, selectedId]);

  const currentIndex = employees.findIndex((e) => e.id === selectedId);
  const selectedEmployee = currentIndex >= 0 ? employees[currentIndex] : employees[0] || null;

  const handleSelect = (id) => {
    setSelectedId(id);
    setSearchParams({ id });
  };

  const handlePrev = () => {
    if (employees.length === 0) return;
    const prevIdx = (currentIndex - 1 + employees.length) % employees.length;
    handleSelect(employees[prevIdx].id);
  };

  const handleNext = () => {
    if (employees.length === 0) return;
    const nextIdx = (currentIndex + 1) % employees.length;
    handleSelect(employees[nextIdx].id);
  };

  // Individual PDF Export (Front + Back, 85.6 x 54 mm)
  const handleExportSinglePdf = async () => {
    if (!selectedEmployee || !rendererRef.current) return;
    setExportingSingle(true);
    try {
      const { frontElement, backElement } = await rendererRef.current.renderEmployee(
        selectedEmployee
      );
      const fileName = await generateSingleEmployeePdf(
        selectedEmployee,
        frontElement,
        backElement
      );
      toast.success(`Exported ${fileName} (85.6 × 54 mm CR80).`);
    } catch (err) {
      toast.error(err.message || 'Failed to export PDF.');
    } finally {
      setExportingSingle(false);
    }
  };

  // Individual PNG Export (Front or Back)
  const handleExportSinglePng = async (side) => {
    if (!selectedEmployee || !rendererRef.current) return;
    setExportingSingle(true);
    try {
      const { frontElement, backElement } = await rendererRef.current.renderEmployee(
        selectedEmployee
      );
      const safeId = (selectedEmployee.id || 'employee').replace(/[^a-zA-Z0-9_-]/g, '_');
      if (side === 'front') {
        await exportCardAsPng(frontElement, `${safeId}_front.png`);
        toast.success(`Downloaded ${safeId}_front.png`);
      } else {
        await exportCardAsPng(backElement, `${safeId}_back.png`);
        toast.success(`Downloaded ${safeId}_back.png`);
      }
    } catch (err) {
      toast.error(err.message || 'Failed to export PNG.');
    } finally {
      setExportingSingle(false);
    }
  };

  // Bulk PDF Export (Selected or All)
  const handleBulkExport = async (targetEmployees) => {
    if (!targetEmployees.length || !rendererRef.current) {
      toast.error('Please select at least one employee.');
      return;
    }

    setBulkErrors([]);
    setBulkProgress({ current: 0, total: targetEmployees.length, employeeName: '' });

    try {
      const result = await generateBulkEmployeesPdf(
        targetEmployees,
        (emp) => rendererRef.current.renderEmployee(emp),
        ({ current, total, employee }) => {
          setBulkProgress({
            current,
            total,
            employeeName: employee?.name || employee?.id || '',
          });
        }
      );

      if (result.errors.length > 0) {
        setBulkErrors(result.errors);
        toast.success(
          `Exported ${result.successCount} card(s) to ${result.fileName} with ${result.errors.length} error(s).`
        );
      } else {
        toast.success(
          `Successfully exported ${result.successCount} card(s) to ${result.fileName}!`
        );
      }
    } catch (err) {
      toast.error(err.message || 'Bulk PDF export failed.');
    } finally {
      setBulkProgress(null);
    }
  };

  const toggleBulkId = (id) => {
    setSelectedForBulk((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  if (employees.length === 0) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Generate Cards</h2>
          <p className="text-sm text-gray-500 mt-1">
            Preview and export print-ready CR80 employee ID cards (85.6 × 54 mm).
          </p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-12 text-center shadow-xs">
          <CreditCard size={48} className="mx-auto mb-4 text-gray-300" />
          <h3 className="text-lg font-semibold text-gray-800">No employees to preview</h3>
          <p className="text-sm text-gray-500 mt-1 max-w-md mx-auto">
            Add or import employee records first, then return here to preview and export their ID cards.
          </p>
          <button
            type="button"
            onClick={() => navigate('/employees')}
            className="mt-5 inline-flex items-center gap-2 px-4 py-2.5 bg-primary-600 text-white rounded-lg hover:bg-primary-700 text-sm font-medium transition-colors"
          >
            <UserPlus size={16} />
            Go to Employees
          </button>
        </div>
      </div>
    );
  }

  const complete = isRecordComplete(selectedEmployee);
  const missing = getMissingFields(selectedEmployee);
  const selectedEmployeesList = employees.filter((e) => selectedForBulk.includes(e.id));

  return (
    <div className="space-y-6">
      {/* Off-screen high-resolution renderer for PNG/PDF capture */}
      <CardRenderer ref={rendererRef} />

      {/* Header + Individual Export Actions */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Generate Cards</h2>
          <p className="text-sm text-gray-500 mt-1">
            Preview and export print-ready CR80 ID cards (85.6 × 54 mm, landscape).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={exportingSingle || Boolean(bulkProgress)}
            onClick={() => handleExportSinglePng('front')}
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 text-xs font-medium transition-colors"
          >
            <ImageDown size={15} />
            Front PNG
          </button>
          <button
            type="button"
            disabled={exportingSingle || Boolean(bulkProgress)}
            onClick={() => handleExportSinglePng('back')}
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 text-xs font-medium transition-colors"
          >
            <ImageDown size={15} />
            Back PNG
          </button>
          <button
            type="button"
            disabled={exportingSingle || Boolean(bulkProgress)}
            onClick={handleExportSinglePdf}
            className="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 text-sm font-medium transition-colors shadow-xs"
          >
            {exportingSingle ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <FileDown size={16} />
            )}
            Export Card PDF
          </button>
        </div>
      </div>

      {/* Employee Selector Bar */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <label
            htmlFor="employee-selector"
            className="text-sm font-semibold text-gray-700 whitespace-nowrap"
          >
            Preview Employee:
          </label>
          <select
            id="employee-selector"
            value={selectedEmployee?.id || ''}
            onChange={(e) => handleSelect(e.target.value)}
            className="flex-1 max-w-md px-3.5 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            {employees.map((emp) => (
              <option key={emp.id} value={emp.id}>
                {emp.id} — {emp.name} ({emp.designation})
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-3">
          {complete ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-green-50 text-green-700 border border-green-200">
              <CheckCircle2 size={14} />
              Card Ready
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200">
              <AlertCircle size={14} />
              Missing: {missing.join(', ')}
            </span>
          )}

          <div className="inline-flex items-center gap-1">
            <button
              type="button"
              onClick={handlePrev}
              className="p-2 border border-gray-300 rounded-lg bg-white hover:bg-gray-50 text-gray-700 transition-colors"
              title="Previous employee"
            >
              <ChevronLeft size={16} />
            </button>
            <span className="text-xs font-medium text-gray-500 px-2">
              {currentIndex + 1} / {employees.length}
            </span>
            <button
              type="button"
              onClick={handleNext}
              className="p-2 border border-gray-300 rounded-lg bg-white hover:bg-gray-50 text-gray-700 transition-colors"
              title="Next employee"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Card Preview Panel */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-xs">
        <CardPreview
          employee={selectedEmployee}
          defaultZoom={settings.defaultZoom}
          defaultShowGuides={settings.showFieldGuides}
        />

        {selectedEmployee && (
          <div className="mt-5 pt-4 border-t border-gray-100 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div>
              <span className="text-gray-400 block">नाम / Name</span>
              <span className="font-medium text-gray-800 font-hindi">
                {selectedEmployee.nameHindi}
              </span>
              <span className="text-gray-600 block">{selectedEmployee.name}</span>
            </div>
            <div>
              <span className="text-gray-400 block">पद / Designation</span>
              <span className="font-medium text-gray-800 font-hindi">
                {selectedEmployee.padHindi}
              </span>
              <span className="text-gray-600 block">{selectedEmployee.designation}</span>
            </div>
            <div>
              <span className="text-gray-400 block">Employee ID & Blood Group</span>
              <span className="font-mono font-semibold text-gray-800">
                {selectedEmployee.id}
              </span>
              <span className="text-red-700 font-semibold block">
                Blood Group: {selectedEmployee.bloodGroup}
              </span>
            </div>
            <div>
              <span className="text-gray-400 block">Issue & Validity</span>
              <span className="text-gray-800 block">
                Issued: {formatCardDate(selectedEmployee.dateOfIssue)}
              </span>
              <span className="text-gray-800 block">
                Valid Upto: {formatCardDate(selectedEmployee.validUpto)}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Bulk PDF Export Panel */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-primary-50 text-primary-700 rounded-lg">
              <Files size={20} />
            </div>
            <div>
              <h3 className="text-base font-semibold text-gray-900">
                Bulk PDF Export (CR80 85.6 × 54 mm)
              </h3>
              <p className="text-xs text-gray-500">
                Generates a multi-page landscape PDF with Front & Back pages for each selected employee.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={Boolean(bulkProgress) || selectedEmployeesList.length === 0}
              onClick={() => handleBulkExport(selectedEmployeesList)}
              className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 text-gray-800 rounded-lg hover:bg-gray-50 disabled:opacity-40 text-xs font-semibold transition-colors"
            >
              <FileDown size={15} />
              Export Selected ({selectedEmployeesList.length})
            </button>
            <button
              type="button"
              disabled={Boolean(bulkProgress)}
              onClick={() => handleBulkExport(employees)}
              className="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 disabled:opacity-50 text-xs font-semibold transition-colors"
            >
              <FileDown size={15} />
              Export All Employees ({employees.length})
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        {bulkProgress && (
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl space-y-2">
            <div className="flex items-center justify-between text-xs font-medium text-blue-900">
              <span className="flex items-center gap-2">
                <Loader2 size={14} className="animate-spin" />
                Rendering card {bulkProgress.current} of {bulkProgress.total}
                {bulkProgress.employeeName ? ` — ${bulkProgress.employeeName}` : ''}
              </span>
              <span>
                {Math.round((bulkProgress.current / bulkProgress.total) * 100)}%
              </span>
            </div>
            <div className="w-full h-2 bg-blue-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-primary-600 transition-all duration-200"
                style={{
                  width: `${Math.round((bulkProgress.current / bulkProgress.total) * 100)}%`,
                }}
              />
            </div>
          </div>
        )}

        {/* Per-card error summary (if any occurred without crashing batch) */}
        {bulkErrors.length > 0 && (
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-800 space-y-1">
            <p className="font-semibold flex items-center gap-1.5">
              <AlertTriangle size={14} />
              Some cards encountered errors and were skipped:
            </p>
            <ul className="list-disc pl-5">
              {bulkErrors.map((err, i) => (
                <li key={i}>
                  {err.id} ({err.name}): {err.message}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Selection Quick Controls */}
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <button
            type="button"
            onClick={() => setSelectedForBulk(employees.map((e) => e.id))}
            className="text-primary-600 hover:underline font-medium"
          >
            Select All ({employees.length})
          </button>
          <span className="text-gray-300">|</span>
          <button
            type="button"
            onClick={() =>
              setSelectedForBulk(employees.filter(isRecordComplete).map((e) => e.id))
            }
            className="text-green-700 hover:underline font-medium"
          >
            Select Ready Only ({employees.filter(isRecordComplete).length})
          </button>
          <span className="text-gray-300">|</span>
          <button
            type="button"
            onClick={() => setSelectedForBulk([])}
            className="text-gray-500 hover:underline font-medium"
          >
            Clear Selection
          </button>
        </div>

        {/* Employee Checkbox Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-60 overflow-y-auto pr-1">
          {employees.map((emp) => {
            const checked = selectedForBulk.includes(emp.id);
            const ready = isRecordComplete(emp);
            return (
              <label
                key={emp.id}
                className={`flex items-center gap-3 p-2.5 rounded-lg border cursor-pointer transition-colors ${
                  checked
                    ? 'bg-primary-50/70 border-primary-300'
                    : 'bg-gray-50/60 border-gray-200 hover:bg-gray-100/70'
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleBulkId(emp.id)}
                  className="h-4 w-4 text-primary-600 rounded border-gray-300 focus:ring-primary-500"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-gray-800 truncate">
                    {emp.name}
                  </p>
                  <p className="text-[11px] text-gray-500 font-mono truncate">
                    {emp.id}
                  </p>
                </div>
                {!ready && (
                  <span
                    title="Missing photo or fields"
                    className="w-2 h-2 rounded-full bg-amber-500 shrink-0"
                  />
                )}
              </label>
            );
          })}
        </div>
      </div>
    </div>
  );
}
