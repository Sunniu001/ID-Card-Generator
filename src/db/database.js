import Dexie from 'dexie';

const db = new Dexie('IDCardGeneratorDB');

db.version(1).stores({
  employees:
    'id, name, nameHindi, designation, padHindi, bloodGroup, dateOfIssue, validUpto, createdAt, updatedAt',
});

export default db;
