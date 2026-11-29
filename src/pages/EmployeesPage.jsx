import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Upload, AlertTriangle, FolderArchive } from 'lucide-react';
import toast from 'react-hot-toast';
import { useEmployees } from '../context/EmployeeContext';
import EmployeeTable from '../components/employees/EmployeeTable';
import EmployeeForm from '../components/employees/EmployeeForm';
import ImportModal from '../components/employees/ImportModal';
import Modal from '../components/common/Modal';
import { extractPhotosFromZip, matchPhotosToEmployees } from '../services/photoService';
import { removeSignatureBackground } from '../services/signatureService';

export default function EmployeesPage() {
  const {
    employees,
    addEmployee,
    updateEmployee,
    deleteEmployee,
    bulkAddEmployees,
    bulkAttachMedia,
  } = useEmployees();
  const navigate = useNavigate();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [deletingEmployee, setDeletingEmployee] = useState(null);

  const openAddModal = () => {
    setEditingEmployee(null);
    setIsFormOpen(true);
  };

  const openEditModal = (emp) => {
    setEditingEmployee(emp);
    setIsFormOpen(true);
  };

  const handleFormSubmit = async (formData) => {
    try {
      if (editingEmployee) {
        await updateEmployee(editingEmployee.id, formData);
        toast.success(`Updated "${formData.name}" (${formData.id}).`);
      } else {
        await addEmployee(formData);
        toast.success(`Added "${formData.name}" (${formData.id}).`);
      }
      setIsFormOpen(false);
      setEditingEmployee(null);
    } catch (err) {
      toast.error(err.message || 'Failed to save employee.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingEmployee) return;
    try {
      await deleteEmployee(deletingEmployee.id);
      toast.success(`Deleted "${deletingEmployee.name}" (${deletingEmployee.id}).`);
      setDeletingEmployee(null);
    } catch (err) {
      toast.error(err.message || 'Failed to delete employee.');
    }
  };

  const handlePreview = (emp) => {
    navigate(`/generate?id=${encodeURIComponent(emp.id)}`);
  };

  const handleStandaloneZipUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (employees.length === 0) {
      toast.error('Please add or import employee records first.');
      return;
    }

    const loadingToast = toast.loading('Extracting & matching photos and signatures...');
    try {
      const rawItems = await extractPhotosFromZip(file);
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

      const result = matchPhotosToEmployees(employees, processedItems);
      const updatedCount = await bulkAttachMedia(result.updatedRows);
      toast.dismiss(loadingToast);
      toast.success(
        `Updated ${updatedCount} employee(s) — ${result.matchedCount} photo(s), ${result.matchedSignCount} sign(s) matched.` +
          (result.unmatchedFiles.length > 0
            ? ` (${result.unmatchedFiles.length} unmatched file(s))`
            : '')
      );
    } catch (err) {
      toast.dismiss(loadingToast);
      toast.error(err.message || 'Failed to process ZIP file.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Employees</h2>
          <p className="text-sm text-gray-500 mt-1">
            Manage employee records, bulk import spreadsheets, and upload photographs.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <label
            title="Photos: <EmployeeID>.jpg | Signatures: <EmployeeID>_sign.jpg"
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium shadow-xs cursor-pointer"
          >
            <FolderArchive size={16} />
            Upload Photos / Signs ZIP
            <input
              type="file"
              accept=".zip"
              onChange={handleStandaloneZipUpload}
              className="hidden"
            />
          </label>
          <button
            type="button"
            onClick={() => setIsImportOpen(true)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium shadow-xs"
          >
            <Upload size={16} />
            Bulk Import (Excel / CSV)
          </button>
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors text-sm font-medium shadow-xs"
          >
            <Plus size={16} />
            Add Employee
          </button>
        </div>
      </div>

      <EmployeeTable
        employees={employees}
        onEdit={openEditModal}
        onDelete={setDeletingEmployee}
        onPreview={handlePreview}
      />

      {/* Add / Edit Employee Modal */}
      <Modal
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditingEmployee(null);
        }}
        title={editingEmployee ? `Edit Employee — ${editingEmployee.id}` : 'Add New Employee'}
        subtitle="All fields marked with * are required for card generation."
      >
        <EmployeeForm
          initialData={editingEmployee}
          existingIds={employees.map((e) => e.id)}
          onSubmit={handleFormSubmit}
          onCancel={() => {
            setIsFormOpen(false);
            setEditingEmployee(null);
          }}
        />
      </Modal>

      {/* Bulk Import Modal */}
      <ImportModal
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        existingIds={employees.map((e) => e.id)}
        onImportConfirm={bulkAddEmployees}
      />

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(deletingEmployee)}
        onClose={() => setDeletingEmployee(null)}
        title="Delete Employee Record"
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <div className="flex items-start gap-3 p-3 bg-red-50 border border-red-200 rounded-lg">
            <AlertTriangle size={20} className="text-red-600 shrink-0 mt-0.5" />
            <div className="text-sm text-red-800">
              Are you sure you want to delete{' '}
              <span className="font-semibold">{deletingEmployee?.name}</span> (
              <span className="font-mono">{deletingEmployee?.id}</span>)? This action
              cannot be undone.
            </div>
          </div>
          <div className="flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setDeletingEmployee(null)}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirmDelete}
              className="px-4 py-2 text-sm font-medium text-white bg-red-600 rounded-lg hover:bg-red-700"
            >
              Delete Employee
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
