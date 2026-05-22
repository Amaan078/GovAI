import fs from 'fs';
import path from 'path';
import { Application, Citizen } from '../types';

const DB_PATH = path.join(process.cwd(), 'data', 'applications.json');
const CITIZEN_DB_PATH = path.join(process.cwd(), 'data', 'citizens.json');

// Ensure the data directory and file exist
function initDB() {
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    // Write some initial dummy data for the dashboard to look good immediately
    const initialData: Application[] = [
      {
        id: '1',
        name: 'John Doe',
        description: 'A major water pipe burst on Main St causing severe flooding to nearby businesses.',
        priority: 'Critical',
        department: 'Infrastructure',
        summary: 'Major water pipe burst on Main St causing flooding.',
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(), // 2 hours ago
        status: 'In Progress'
      },
      {
        id: '2',
        name: 'Alice Smith',
        description: 'The streetlights in my neighborhood have been out for a week, making it feel very unsafe to walk at night.',
        priority: 'High',
        department: 'Public Safety',
        summary: 'Neighborhood streetlights out for a week causing safety concerns.',
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(), // 1 day ago
        status: 'Open'
      },
      {
        id: '3',
        name: 'Bob Johnson',
        description: 'There is a small pothole on Elm street. Not dangerous, but annoying.',
        priority: 'Low',
        department: 'Infrastructure',
        summary: 'Small pothole on Elm street.',
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(), // 2 days ago
        status: 'Open'
      }
    ];
    fs.writeFileSync(DB_PATH, JSON.stringify(initialData, null, 2), 'utf-8');
  }
}

export function getApplications(): Application[] {
  initDB();
  const data = fs.readFileSync(DB_PATH, 'utf-8');
  return JSON.parse(data) as Application[];
}

export function saveApplication(app: Application) {
  initDB();
  const apps = getApplications();
  apps.unshift(app); // Add to the top
  fs.writeFileSync(DB_PATH, JSON.stringify(apps, null, 2), 'utf-8');
}

export function updateApplication(id: string, updates: Partial<Application>) {
  initDB();
  const apps = getApplications();
  const index = apps.findIndex(a => a.id === id);
  if (index !== -1) {
    apps[index] = { ...apps[index], ...updates };
    fs.writeFileSync(DB_PATH, JSON.stringify(apps, null, 2), 'utf-8');
    return apps[index];
  }
  return null;
}

// Ensure the citizen data directory and file exist
function initCitizenDB() {
  const dir = path.dirname(CITIZEN_DB_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(CITIZEN_DB_PATH)) {
    // Write some initial synthetic data for citizens
    const initialData: Citizen[] = [
      {
        id: 'c1',
        name: 'John Doe',
        email: 'john.doe@example.com',
        phone: '+1 (555) 123-4567',
        location: 'Downtown District',
        registeredAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 30).toISOString(), // 30 days ago
        status: 'Active'
      },
      {
        id: 'c2',
        name: 'Alice Smith',
        email: 'alice.smith@example.com',
        phone: '+1 (555) 987-6543',
        location: 'Westside Neighborhood',
        registeredAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 15).toISOString(), // 15 days ago
        status: 'Active'
      },
      {
        id: 'c3',
        name: 'Bob Johnson',
        email: 'bob.j@example.com',
        phone: '+1 (555) 456-7890',
        location: 'North Hills',
        registeredAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(), // 5 days ago
        status: 'Active'
      },
      {
        id: 'c4',
        name: 'Sarah Connor',
        email: 'sarah.c@example.com',
        phone: '+1 (555) 222-3333',
        location: 'Southside',
        registeredAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(), // 2 days ago
        status: 'Inactive'
      }
    ];
    fs.writeFileSync(CITIZEN_DB_PATH, JSON.stringify(initialData, null, 2), 'utf-8');
  }
}

export function getCitizens(): Citizen[] {
  initCitizenDB();
  const data = fs.readFileSync(CITIZEN_DB_PATH, 'utf-8');
  return JSON.parse(data) as Citizen[];
}

export function saveCitizen(citizen: Citizen) {
  initCitizenDB();
  const citizens = getCitizens();
  citizens.unshift(citizen); // Add to the top
  fs.writeFileSync(CITIZEN_DB_PATH, JSON.stringify(citizens, null, 2), 'utf-8');
}

export function saveCitizens(newCitizens: Citizen[]) {
  initCitizenDB();
  const citizens = getCitizens();
  // Add new citizens to the top
  const updatedCitizens = [...newCitizens, ...citizens];
  fs.writeFileSync(CITIZEN_DB_PATH, JSON.stringify(updatedCitizens, null, 2), 'utf-8');
}

export function deleteCitizen(id: string): boolean {
  initCitizenDB();
  const citizens = getCitizens();
  const filtered = citizens.filter(c => c.id !== id);
  if (filtered.length !== citizens.length) {
    fs.writeFileSync(CITIZEN_DB_PATH, JSON.stringify(filtered, null, 2), 'utf-8');
    return true;
  }
  return false;
}
