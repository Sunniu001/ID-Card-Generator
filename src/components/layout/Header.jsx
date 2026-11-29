import { CreditCard } from 'lucide-react';
import { useEmployees } from '../../context/EmployeeContext';

export default function Header() {
  const { settings } = useEmployees();

  return (
    <header className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between shadow-sm">
      <div className="flex items-center gap-3">
        <div className="bg-primary-700 text-white p-2 rounded-lg shadow-sm">
          <CreditCard size={22} />
        </div>
        <div>
          <h1 className="text-lg font-bold text-gray-900 leading-tight">
            Employee ID Card Generator
          </h1>
          <p className="text-xs text-gray-500">
            {settings.organizationName}
          </p>
        </div>
      </div>
      <div className="text-sm font-medium text-gray-600 font-hindi hidden sm:block">
        {settings.organizationNameHindi}
      </div>
    </header>
  );
}
