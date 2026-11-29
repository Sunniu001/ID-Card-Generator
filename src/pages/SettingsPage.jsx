import { useState } from 'react';
import { RotateCcw, Trash2, Save, Database, Sliders } from 'lucide-react';
import toast from 'react-hot-toast';
import { useEmployees } from '../context/EmployeeContext';
import Modal from '../components/common/Modal';

export default function SettingsPage() {
  const {
    employees,
    settings,
    updateSettings,
    resetSampleData,
    clearAllEmployees,
  } = useEmployees();

  const [confirmAction, setConfirmAction] = useState(null); // 'reset' | 'clear' | null
  const [orgName, setOrgName] = useState(settings.organizationName);
  const [orgNameHindi, setOrgNameHindi] = useState(settings.organizationNameHindi);

  const handleSaveOrg = (e) => {
    e.preventDefault();
    updateSettings({
      organizationName: orgName.trim() || 'Regional Passport Office, Ranchi',
      organizationNameHindi: orgNameHindi.trim() || 'क्षेत्रीय पासपोर्ट कार्यालय, राँची',
    });
    toast.success('Settings saved.');
  };

  const handleConfirmDatabaseAction = async () => {
    if (confirmAction === 'reset') {
      await resetSampleData();
      toast.success('Sample employee records restored.');
    } else if (confirmAction === 'clear') {
      await clearAllEmployees();
      toast.success('All employee records cleared.');
    }
    setConfirmAction(null);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Settings</h2>
        <p className="text-sm text-gray-500 mt-1">
          Configure card preview defaults and manage local IndexedDB storage.
        </p>
      </div>

      {/* Preview & Display Settings */}
      <form
        onSubmit={handleSaveOrg}
        className="bg-white rounded-xl border border-gray-200 p-6 shadow-xs space-y-5"
      >
        <div className="flex items-center gap-2.5 border-b border-gray-100 pb-3">
          <Sliders size={18} className="text-primary-600" />
          <h3 className="text-base font-semibold text-gray-900">
            Application & Preview Defaults
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Header Office Name (English)
            </label>
            <input
              type="text"
              value={orgName}
              onChange={(e) => setOrgName(e.target.value)}
              className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Header Office Name (Hindi)
            </label>
            <input
              type="text"
              value={orgNameHindi}
              onChange={(e) => setOrgNameHindi(e.target.value)}
              className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm font-hindi focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
          <div>
            <p className="text-sm font-medium text-gray-800">
              Show Field Alignment Guides by Default
            </p>
            <p className="text-xs text-gray-500">
              Displays dashed bounding boxes on the card preview to verify field alignment.
            </p>
          </div>
          <input
            type="checkbox"
            checked={settings.showFieldGuides}
            onChange={(e) => updateSettings({ showFieldGuides: e.target.checked })}
            className="h-4 w-4 text-primary-600 rounded border-gray-300 focus:ring-primary-500"
          />
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 text-sm font-medium transition-colors"
          >
            <Save size={16} />
            Save Preferences
          </button>
        </div>
      </form>

      {/* Local Data Management */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2.5 border-b border-gray-100 pb-3">
          <Database size={18} className="text-primary-600" />
          <div>
            <h3 className="text-base font-semibold text-gray-900">
              Local Database Management
            </h3>
            <p className="text-xs text-gray-500">
              Currently storing <span className="font-semibold">{employees.length}</span>{' '}
              employee record(s) in browser IndexedDB.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3 pt-1">
          <button
            type="button"
            onClick={() => setConfirmAction('reset')}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 text-sm font-medium transition-colors"
          >
            <RotateCcw size={16} />
            Restore Sample Employees
          </button>
          <button
            type="button"
            onClick={() => setConfirmAction('clear')}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-red-50 border border-red-200 text-red-700 rounded-lg hover:bg-red-100 text-sm font-medium transition-colors"
          >
            <Trash2 size={16} />
            Clear All Records
          </button>
        </div>
      </div>

      {/* Confirmation Modal */}
      <Modal
        isOpen={Boolean(confirmAction)}
        onClose={() => setConfirmAction(null)}
        title={
          confirmAction === 'reset'
            ? 'Restore Sample Employees?'
            : 'Clear All Employee Records?'
        }
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            {confirmAction === 'reset'
              ? 'This will replace all current employee records in IndexedDB with the 7 fictional sample records.'
              : 'This will permanently delete all employee records from your browser IndexedDB storage.'}
          </p>
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setConfirmAction(null)}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirmDatabaseAction}
              className={`px-4 py-2 text-sm font-medium text-white rounded-lg ${
                confirmAction === 'clear'
                  ? 'bg-red-600 hover:bg-red-700'
                  : 'bg-primary-600 hover:bg-primary-700'
              }`}
            >
              Confirm
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

