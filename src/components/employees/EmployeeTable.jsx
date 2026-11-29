import { useState, useMemo } from 'react';
import {
  Search,
  Edit2,
  Trash2,
  Eye,
  User,
  CheckCircle2,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Users,
} from 'lucide-react';
import { isRecordComplete, getMissingFields } from '../../utils/validators';
import { formatCardDate } from '../../utils/formatters';

const PAGE_SIZE_OPTIONS = [5, 10, 25];

export default function EmployeeTable({
  employees = [],
  onEdit,
  onDelete,
  onPreview,
}) {
  const [search, setSearch] = useState('');
  const [pageSize, setPageSize] = useState(5);
  const [currentPage, setCurrentPage] = useState(1);

  const filteredEmployees = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return employees;
    return employees.filter(
      (emp) =>
        emp.id?.toLowerCase().includes(q) ||
        emp.name?.toLowerCase().includes(q) ||
        emp.nameHindi?.toLowerCase().includes(q) ||
        emp.designation?.toLowerCase().includes(q) ||
        emp.padHindi?.toLowerCase().includes(q) ||
        emp.bloodGroup?.toLowerCase().includes(q)
    );
  }, [employees, search]);

  const totalPages = Math.max(1, Math.ceil(filteredEmployees.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * pageSize;
  const paginatedEmployees = filteredEmployees.slice(startIndex, startIndex + pageSize);

  const handleSearchChange = (e) => {
    setSearch(e.target.value);
    setCurrentPage(1);
  };

  const handlePageSizeChange = (e) => {
    setPageSize(Number(e.target.value));
    setCurrentPage(1);
  };

  return (
    <div className="space-y-4">
      {/* Search and Page Size Controls */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search
            size={16}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            value={search}
            onChange={handleSearchChange}
            placeholder="Search by ID, name, designation, or blood group..."
            className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white"
          />
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <span>Show</span>
          <select
            value={pageSize}
            onChange={handlePageSizeChange}
            className="px-2.5 py-1.5 border border-gray-300 rounded-lg bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
          >
            {PAGE_SIZE_OPTIONS.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
          <span>per page</span>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-xs uppercase tracking-wider text-gray-500">
                <th className="text-left px-4 py-3 font-semibold">Photo</th>
                <th className="text-left px-4 py-3 font-semibold">Employee ID</th>
                <th className="text-left px-4 py-3 font-semibold">Name / नाम</th>
                <th className="text-left px-4 py-3 font-semibold">Designation / पद</th>
                <th className="text-left px-4 py-3 font-semibold">Blood Group</th>
                <th className="text-left px-4 py-3 font-semibold">Validity</th>
                <th className="text-left px-4 py-3 font-semibold">Status</th>
                <th className="text-right px-4 py-3 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {paginatedEmployees.length === 0 ? (
                <tr>
                  <td colSpan="8" className="text-center py-12 text-gray-400">
                    <Users size={38} className="mx-auto mb-3 opacity-40" />
                    <p className="font-medium text-gray-500">
                      {search ? 'No matching employees found' : 'No employees yet'}
                    </p>
                    <p className="text-xs mt-1">
                      {search
                        ? 'Try adjusting your search query.'
                        : 'Click "Add Employee" to create your first record.'}
                    </p>
                  </td>
                </tr>
              ) : (
                paginatedEmployees.map((emp) => {
                  const complete = isRecordComplete(emp);
                  const missing = getMissingFields(emp);

                  return (
                    <tr
                      key={emp.id}
                      className="hover:bg-gray-50/80 transition-colors"
                    >
                      <td className="px-4 py-3">
                        <div className="w-10 h-12 rounded-md border border-gray-200 bg-gray-100 overflow-hidden flex items-center justify-center">
                          {emp.photo ? (
                            <img
                              src={emp.photo}
                              alt={emp.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <User size={18} className="text-gray-400" />
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs font-semibold text-gray-800 whitespace-nowrap">
                        {emp.id}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-gray-900">{emp.name}</p>
                        <p className="text-xs text-gray-500 font-hindi">
                          {emp.nameHindi}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-gray-800">{emp.designation}</p>
                        <p className="text-xs text-gray-500 font-hindi">
                          {emp.padHindi}
                        </p>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-50 text-red-700 border border-red-100">
                          {emp.bloodGroup || '—'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-600 whitespace-nowrap">
                        <div>Valid: {formatCardDate(emp.validUpto)}</div>
                        <div className="text-gray-400">
                          Issued: {formatCardDate(emp.dateOfIssue)}
                        </div>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        {complete ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-green-50 text-green-700 border border-green-200">
                            <CheckCircle2 size={12} />
                            Ready
                          </span>
                        ) : (
                          <span
                            title={`Missing: ${missing.join(', ')}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200"
                          >
                            <AlertTriangle size={12} />
                            Missing {missing.join(', ')}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onPreview(emp)}
                            title="Preview ID Card"
                            className="p-1.5 text-gray-500 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                          >
                            <Eye size={16} />
                          </button>
                          <button
                            type="button"
                            onClick={() => onEdit(emp)}
                            title="Edit Employee"
                            className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          >
                            <Edit2 size={16} />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDelete(emp)}
                            title="Delete Employee"
                            className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        {filteredEmployees.length > 0 && (
          <div className="px-4 py-3 bg-gray-50 border-t border-gray-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-600">
            <div>
              Showing <span className="font-semibold">{startIndex + 1}</span> to{' '}
              <span className="font-semibold">
                {Math.min(startIndex + pageSize, filteredEmployees.length)}
              </span>{' '}
              of <span className="font-semibold">{filteredEmployees.length}</span>{' '}
              employees
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={safePage === 1}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-gray-300 bg-white hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft size={14} />
                Prev
              </button>
              <span className="px-3 py-1 font-medium">
                Page {safePage} of {totalPages}
              </span>
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={safePage === totalPages}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-gray-300 bg-white hover:bg-gray-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                Next
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

