import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import db from '../db/database';
import { SAMPLE_EMPLOYEES } from '../db/sampleData';

const EmployeeContext = createContext(null);

const SEED_FLAG_KEY = 'rpo_idcard_seeded_v1';
const SETTINGS_KEY = 'rpo_idcard_settings_v1';

const DEFAULT_SETTINGS = {
  defaultZoom: 1,
  showFieldGuides: false,
  organizationName: 'Regional Passport Office, Ranchi',
  organizationNameHindi: 'क्षेत्रीय पासपोर्ट कार्यालय, राँची',
};

function loadSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : DEFAULT_SETTINGS;
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function EmployeeProvider({ children }) {
  const [initializing, setInitializing] = useState(true);
  const [settings, setSettingsState] = useState(loadSettings);

  const employees = useLiveQuery(
    () => db.employees.orderBy('createdAt').reverse().toArray(),
    [],
    []
  );

  // Seed fictional sample employees on first run
  useEffect(() => {
    let active = true;
    async function seedIfFirstRun() {
      try {
        const alreadySeeded = localStorage.getItem(SEED_FLAG_KEY);
        const count = await db.employees.count();
        if (!alreadySeeded && count === 0) {
          const now = Date.now();
          const records = SAMPLE_EMPLOYEES.map((emp, idx) => ({
            ...emp,
            createdAt: new Date(now - (SAMPLE_EMPLOYEES.length - idx) * 60000).toISOString(),
            updatedAt: new Date(now - (SAMPLE_EMPLOYEES.length - idx) * 60000).toISOString(),
          }));
          await db.employees.bulkPut(records);
          localStorage.setItem(SEED_FLAG_KEY, 'true');
        }
      } catch (err) {
        console.error('Failed to initialize employee database:', err);
      } finally {
        if (active) setInitializing(false);
      }
    }
    seedIfFirstRun();
    return () => {
      active = false;
    };
  }, []);

  const addEmployee = useCallback(async (employeeData) => {
    const now = new Date().toISOString();
    const record = {
      ...employeeData,
      id: employeeData.id.trim(),
      name: employeeData.name.trim(),
      nameHindi: employeeData.nameHindi.trim(),
      padHindi: employeeData.padHindi.trim(),
      designation: employeeData.designation.trim(),
      createdAt: now,
      updatedAt: now,
    };
    await db.employees.add(record);
    return record;
  }, []);

  const updateEmployee = useCallback(async (originalId, employeeData) => {
    const now = new Date().toISOString();
    const trimmedNewId = employeeData.id.trim();

    const updatedRecord = {
      ...employeeData,
      id: trimmedNewId,
      name: employeeData.name.trim(),
      nameHindi: employeeData.nameHindi.trim(),
      padHindi: employeeData.padHindi.trim(),
      designation: employeeData.designation.trim(),
      updatedAt: now,
    };

    if (originalId !== trimmedNewId) {
      await db.transaction('rw', db.employees, async () => {
        const existing = await db.employees.get(originalId);
        await db.employees.delete(originalId);
        await db.employees.put({
          ...updatedRecord,
          createdAt: existing?.createdAt || now,
        });
      });
    } else {
      await db.employees.update(originalId, updatedRecord);
    }

    return updatedRecord;
  }, []);

  const deleteEmployee = useCallback(async (id) => {
    await db.employees.delete(id);
  }, []);

  const bulkAddEmployees = useCallback(async (newRecords = []) => {
    const existing = await db.employees.toArray();
    const existingSet = new Set(existing.map((e) => e.id.toLowerCase()));
    const now = new Date().toISOString();

    const toInsert = [];
    const skippedIds = [];

    for (const emp of newRecords) {
      const trimmedId = (emp.id || '').trim();
      if (!trimmedId || existingSet.has(trimmedId.toLowerCase())) {
        skippedIds.push(trimmedId || '(empty)');
        continue;
      }
      existingSet.add(trimmedId.toLowerCase());
      toInsert.push({
        id: trimmedId,
        name: (emp.name || '').trim(),
        nameHindi: (emp.nameHindi || '').trim(),
        padHindi: (emp.padHindi || '').trim(),
        designation: (emp.designation || '').trim(),
        bloodGroup: (emp.bloodGroup || '').trim(),
        dateOfIssue: emp.dateOfIssue || '',
        validUpto: emp.validUpto || '',
        photo: emp.photo || null,
        photoFileName: emp.photoFileName || '',
        signature: emp.signature || null,
        signatureFileName: emp.signatureFileName || '',
        createdAt: now,
        updatedAt: now,
      });
    }

    if (toInsert.length > 0) {
      await db.employees.bulkAdd(toInsert);
    }

    return { importedCount: toInsert.length, skippedIds };
  }, []);

  const bulkAttachMedia = useCallback(async (updatedEmployees = []) => {
    const now = new Date().toISOString();
    let updatedCount = 0;

    await db.transaction('rw', db.employees, async () => {
      for (const emp of updatedEmployees) {
        const existing = await db.employees.get(emp.id);
        if (!existing) continue;
        const patch = {};
        if (emp.photo && emp.photo !== existing.photo) {
          patch.photo = emp.photo;
          patch.photoFileName = emp.photoFileName || existing.photoFileName || '';
        }
        if (emp.signature && emp.signature !== existing.signature) {
          patch.signature = emp.signature;
          patch.signatureFileName =
            emp.signatureFileName || existing.signatureFileName || '';
        }
        if (Object.keys(patch).length > 0) {
          patch.updatedAt = now;
          await db.employees.update(emp.id, patch);
          updatedCount += 1;
        }
      }
    });

    return updatedCount;
  }, []);

  const getEmployee = useCallback(async (id) => {
    return db.employees.get(id);
  }, []);

  const resetSampleData = useCallback(async () => {
    const now = Date.now();
    const records = SAMPLE_EMPLOYEES.map((emp, idx) => ({
      ...emp,
      createdAt: new Date(now - (SAMPLE_EMPLOYEES.length - idx) * 60000).toISOString(),
      updatedAt: new Date(now - (SAMPLE_EMPLOYEES.length - idx) * 60000).toISOString(),
    }));
    await db.employees.clear();
    await db.employees.bulkPut(records);
    localStorage.setItem(SEED_FLAG_KEY, 'true');
  }, []);

  const clearAllEmployees = useCallback(async () => {
    await db.employees.clear();
    localStorage.setItem(SEED_FLAG_KEY, 'true');
  }, []);

  const updateSettings = useCallback((partial) => {
    setSettingsState((prev) => {
      const next = { ...prev, ...partial };
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const value = {
    employees: employees || [],
    loading: initializing,
    addEmployee,
    updateEmployee,
    deleteEmployee,
    bulkAddEmployees,
    bulkAttachMedia,
    getEmployee,
    resetSampleData,
    clearAllEmployees,
    settings,
    updateSettings,
  };

  return (
    <EmployeeContext.Provider value={value}>
      {children}
    </EmployeeContext.Provider>
  );
}

export function useEmployees() {
  const context = useContext(EmployeeContext);
  if (!context) {
    throw new Error('useEmployees must be used within an EmployeeProvider');
  }
  return context;
}

export default EmployeeContext;
