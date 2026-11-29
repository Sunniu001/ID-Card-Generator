import { Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { EmployeeProvider } from './context/EmployeeContext';
import Layout from './components/layout/Layout';
import Dashboard from './pages/Dashboard';
import EmployeesPage from './pages/EmployeesPage';
import GenerateCardsPage from './pages/GenerateCardsPage';
import SettingsPage from './pages/SettingsPage';

function App() {
  return (
    <EmployeeProvider>
      <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="employees" element={<EmployeesPage />} />
          <Route path="generate" element={<GenerateCardsPage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
      </Routes>
    </EmployeeProvider>
  );
}

export default App;
