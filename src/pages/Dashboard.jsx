import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  UserCheck,
  AlertTriangle,
  Camera,
  UserPlus,
  CreditCard,
  Settings,
  ArrowRight,
  User,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useEmployees } from '../context/EmployeeContext';
import { isRecordComplete } from '../utils/validators';
import Modal from '../components/common/Modal';
import EmployeeForm from '../components/employees/EmployeeForm';

export default function Dashboard() {
  const { employees, loading, addEmployee } = useEmployees();
  const navigate = useNavigate();
  const [isAddOpen, setIsAddOpen] = useState(false);

  const totalCount = employees.length;
  const readyCount = employees.filter(isRecordComplete).length;
  const incompleteCount = totalCount - readyCount;
  const photosCount = employees.filter((e) => Boolean(e.photo)).length;

  const stats = [
    {
      label: 'Total Employees',
      value: totalCount,
      icon: Users,
      bgLight: 'bg-blue-50',
      textColor: 'text-blue-700',
      description: 'Records in local database',
    },
    {
      label: 'Cards Ready',
      value: readyCount,
      icon: UserCheck,
      bgLight: 'bg-green-50',
      textColor: 'text-green-700',
      description: 'All fields & photo complete',
    },
    {
      label: 'Missing Data',
      value: incompleteCount,
      icon: AlertTriangle,
      bgLight: 'bg-amber-50',
      textColor: 'text-amber-700',
      description: 'Missing fields or photo',
    },
    {
      label: 'Photos Uploaded',
      value: photosCount,
      icon: Camera,
      bgLight: 'bg-purple-50',
      textColor: 'text-purple-700',
      description: `${totalCount > 0 ? Math.round((photosCount / totalCount) * 100) : 0}% coverage`,
    },
  ];

  const handleAddEmployee = async (data) => {
    try {
      await addEmployee(data);
      toast.success(`Employee "${data.name}" added successfully.`);
      setIsAddOpen(false);
    } catch (err) {
      toast.error(err.message || 'Failed to add employee.');
    }
  };

  const recentEmployees = employees.slice(0, 5);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Dashboard</h2>
        <p className="text-sm text-gray-500 mt-1">
          Overview of employee records and ID card readiness.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="bg-white rounded-xl border border-gray-200 p-5 shadow-xs hover:shadow-sm transition-shadow"
            >
              <div className="flex items-center justify-between mb-3">
                <div className={`${stat.bgLight} p-2.5 rounded-lg`}>
                  <Icon size={20} className={stat.textColor} />
                </div>
              </div>
              <p className="text-3xl font-bold text-gray-900">
                {loading ? '—' : stat.value}
              </p>
              <p className="text-sm font-medium text-gray-700 mt-1">{stat.label}</p>
              <p className="text-xs text-gray-400 mt-0.5">{stat.description}</p>
            </div>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-xs">
        <h3 className="text-base font-semibold text-gray-900 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <button
            type="button"
            onClick={() => setIsAddOpen(true)}
            className="flex items-center justify-center gap-2 px-4 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors font-medium text-sm"
          >
            <UserPlus size={18} />
            Add Employee
          </button>
          <button
            type="button"
            onClick={() => navigate('/generate')}
            className="flex items-center justify-center gap-2 px-4 py-3 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium text-sm"
          >
            <CreditCard size={18} />
            Generate Cards
          </button>
          <button
            type="button"
            onClick={() => navigate('/settings')}
            className="flex items-center justify-center gap-2 px-4 py-3 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium text-sm"
          >
            <Settings size={18} />
            Settings & Data
          </button>
        </div>
      </div>

      {/* Recent Employees */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-semibold text-gray-900">
            Recent Employee Records
          </h3>
          <button
            type="button"
            onClick={() => navigate('/employees')}
            className="inline-flex items-center gap-1 text-xs font-medium text-primary-600 hover:text-primary-700"
          >
            View all ({totalCount})
            <ArrowRight size={14} />
          </button>
        </div>

        {recentEmployees.length === 0 ? (
          <div className="text-center py-8 text-gray-400">
            <Users size={38} className="mx-auto mb-2 opacity-40" />
            <p className="text-sm">No employee records yet.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {recentEmployees.map((emp) => (
              <div
                key={emp.id}
                className="py-3 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-10 rounded-md border border-gray-200 bg-gray-100 overflow-hidden flex items-center justify-center shrink-0">
                    {emp.photo ? (
                      <img
                        src={emp.photo}
                        alt={emp.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <User size={16} className="text-gray-400" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {emp.name}{' '}
                      <span className="text-xs text-gray-400 font-normal font-hindi">
                        ({emp.nameHindi})
                      </span>
                    </p>
                    <p className="text-xs text-gray-500 truncate">
                      {emp.id} • {emp.designation}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => navigate(`/generate?id=${encodeURIComponent(emp.id)}`)}
                  className="px-3 py-1.5 text-xs font-medium text-primary-700 bg-primary-50 hover:bg-primary-100 rounded-lg transition-colors shrink-0"
                >
                  Preview Card
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Employee Modal */}
      <Modal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        title="Add New Employee"
        subtitle="Enter employee details in English and Hindi for ID card generation."
      >
        <EmployeeForm
          existingIds={employees.map((e) => e.id)}
          onSubmit={handleAddEmployee}
          onCancel={() => setIsAddOpen(false)}
        />
      </Modal>
    </div>
  );
}
