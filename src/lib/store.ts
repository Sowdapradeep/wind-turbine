import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type UserRole = 'admin' | 'operator' | 'technician';
export type TurbineStatus = 'Normal' | 'Warning' | 'Cooldown' | 'Restart' | 'Shutdown' | 'Offline';
export type FaultType = 'Wind Gust' | 'Bearing Fault' | 'Blade Damage' | 'Sensor Failure' | 'None';
export type Severity = 'Low' | 'Medium' | 'High' | 'Critical';

export interface User {
  id: string;
  name: string;
  role: UserRole;
  email: string;
  avatar: string;
}

export interface TurbineReading {
  timestamp: number;
  rpm: number;
  vibration: number;
  powerOutput: number;
  windSpeed: number;
}

export interface FaultRecord {
  id: string;
  turbineId: string;
  faultType: FaultType;
  severity: Severity;
  timestamp: number;
  resolved: boolean;
  description: string;
  recommendedAction: string;
}

export interface MaintenanceRecord {
  id: string;
  turbineId: string;
  issue: string;
  repairSteps: string[];
  priority: 'Low' | 'Medium' | 'High' | 'Urgent';
  contactPerson: string;
  technicianAssigned: string;
  status: 'Pending' | 'In Progress' | 'Completed';
  timestamp: number;
}

export interface Notification {
  id: string;
  type: 'fault' | 'maintenance' | 'info' | 'warning' | 'critical';
  title: string;
  message: string;
  timestamp: number;
  read: boolean;
  turbineId: string;
}

export interface EventLog {
  id: string;
  turbineId: string;
  event: string;
  details: string;
  timestamp: number;
  category: 'control' | 'fault' | 'maintenance' | 'sensor' | 'system';
}

export interface Turbine {
  id: string;
  name: string;
  location: string;
  status: TurbineStatus;
  rpm: number;
  vibration: number;
  powerOutput: number;
  windSpeed: number;
  retryCount: number;
  lastUpdated: number;
  uptime: number;
  faultType: FaultType;
  severity: Severity;
  history: TurbineReading[];
  dailyUptime: { date: string; hours: number }[];
}

export interface Settings {
  rpmHighThreshold: number;
  rpmSafeThreshold: number;
  vibrationLimit: number;
  cooldownTime: number;
  maxRetries: number;
  alertPhone: string;
  alertEmail: string;
  smsEnabled: boolean;
  emailEnabled: boolean;
  inAppEnabled: boolean;
}

interface AppState {
  // Auth
  currentUser: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => boolean;
  logout: () => void;

  // Turbines
  turbines: Turbine[];
  selectedTurbineId: string;
  selectTurbine: (id: string) => void;
  updateTurbineData: () => void;
  controlTurbine: (turbineId: string, action: 'start' | 'stop' | 'restart' | 'emergency' | 'reset') => void;

  // Faults
  faultRecords: FaultRecord[];

  // Maintenance
  maintenanceRecords: MaintenanceRecord[];
  addMaintenanceRecord: (record: Omit<MaintenanceRecord, 'id' | 'timestamp'>) => void;
  updateMaintenanceStatus: (id: string, status: MaintenanceRecord['status']) => void;

  // Notifications
  notifications: Notification[];
  markNotificationRead: (id: string) => void;
  markAllRead: () => void;
  clearNotifications: () => void;

  // Event Logs
  eventLogs: EventLog[];

  // Settings
  settings: Settings;
  updateSettings: (settings: Partial<Settings>) => void;

  // Theme
  darkMode: boolean;
  toggleDarkMode: () => void;
}

const USERS: User[] = [
  { id: '1', name: 'Admin User', role: 'admin', email: 'admin@windtech.io', avatar: 'A' },
  { id: '2', name: 'John Operator', role: 'operator', email: 'operator@windtech.io', avatar: 'J' },
  { id: '3', name: 'Sara Technician', role: 'technician', email: 'technician@windtech.io', avatar: 'S' },
];

const CREDENTIALS: Record<string, string> = {
  'admin@windtech.io': 'admin123',
  'operator@windtech.io': 'oper123',
  'technician@windtech.io': 'tech123',
};

function detectFault(rpm: number, vibration: number, hasData: boolean): { faultType: FaultType; severity: Severity } {
  if (!hasData) return { faultType: 'Sensor Failure', severity: 'Critical' };
  if (rpm > 1800 && vibration < 0.3) return { faultType: 'Wind Gust', severity: 'Medium' };
  if (vibration > 0.7 && rpm >= 800 && rpm <= 1800) return { faultType: 'Bearing Fault', severity: 'High' };
  if (rpm < 400 && vibration > 0.5) return { faultType: 'Blade Damage', severity: 'Critical' };
  return { faultType: 'None', severity: 'Low' };
}

function generateReading(baseRpm: number, baseVib: number): TurbineReading {
  const rpm = Math.max(0, baseRpm + (Math.random() - 0.5) * 200);
  const vibration = Math.max(0, Math.min(1, baseVib + (Math.random() - 0.5) * 0.1));
  return {
    timestamp: Date.now(),
    rpm: Math.round(rpm),
    vibration: parseFloat(vibration.toFixed(3)),
    powerOutput: parseFloat((rpm * 0.0045).toFixed(2)),
    windSpeed: parseFloat((8 + Math.random() * 10).toFixed(1)),
  };
}

const now = Date.now();
const initialHistory: TurbineReading[] = Array.from({ length: 20 }, (_, i) => ({
  timestamp: now - (20 - i) * 30000,
  rpm: 900 + Math.round(Math.random() * 400),
  vibration: parseFloat((0.2 + Math.random() * 0.3).toFixed(3)),
  powerOutput: parseFloat((4 + Math.random() * 4).toFixed(2)),
  windSpeed: parseFloat((8 + Math.random() * 8).toFixed(1)),
}));

const dailyUptime = Array.from({ length: 7 }, (_, i) => {
  const d = new Date();
  d.setDate(d.getDate() - (6 - i));
  return { date: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), hours: parseFloat((18 + Math.random() * 6).toFixed(1)) };
});

const makeTurbine = (id: string, name: string, location: string, baseRpm: number, baseVib: number): Turbine => {
  const { faultType, severity } = detectFault(baseRpm, baseVib, true);
  return {
    id, name, location,
    status: faultType === 'None' ? 'Normal' : faultType === 'Sensor Failure' ? 'Shutdown' : 'Warning',
    rpm: baseRpm, vibration: baseVib,
    powerOutput: parseFloat((baseRpm * 0.0045).toFixed(2)),
    windSpeed: parseFloat((8 + Math.random() * 10).toFixed(1)),
    retryCount: 0, lastUpdated: now, uptime: 98.2,
    faultType, severity,
    history: [...initialHistory],
    dailyUptime: [...dailyUptime],
  };
};

const initialTurbines: Turbine[] = [
  makeTurbine('turbine-a', 'Turbine A', 'North Field - Zone 1', 1050, 0.22),
  makeTurbine('turbine-b', 'Turbine B', 'East Hill - Zone 2', 1750, 0.75),
  makeTurbine('turbine-c', 'Turbine C', 'West Ridge - Zone 3', 320, 0.65),
];

const initialFaults: FaultRecord[] = [
  {
    id: 'f1', turbineId: 'turbine-b', faultType: 'Bearing Fault', severity: 'High',
    timestamp: now - 3600000, resolved: false,
    description: 'High vibration detected with normal RPM range indicating bearing wear.',
    recommendedAction: 'Schedule immediate bearing inspection and lubrication. Prepare replacement bearings.',
  },
  {
    id: 'f2', turbineId: 'turbine-c', faultType: 'Blade Damage', severity: 'Critical',
    timestamp: now - 7200000, resolved: false,
    description: 'Low RPM with high vibration indicates possible blade damage or ice accumulation.',
    recommendedAction: 'Emergency inspection required. Do not restart until blades are inspected.',
  },
  {
    id: 'f3', turbineId: 'turbine-a', faultType: 'Wind Gust', severity: 'Medium',
    timestamp: now - 86400000, resolved: true,
    description: 'Sudden RPM spike due to wind gust. System auto-throttled successfully.',
    recommendedAction: 'Monitor RPM. Adjust governor sensitivity settings.',
  },
];

const initialMaintenance: MaintenanceRecord[] = [
  {
    id: 'm1', turbineId: 'turbine-b', issue: 'Bearing Fault Detected',
    repairSteps: ['Power down turbine safely', 'Access nacelle bearing assembly', 'Inspect for wear/damage', 'Apply lubricant or replace bearing', 'Run test cycle at low RPM'],
    priority: 'High', contactPerson: 'Field Engineer - Mike Ross',
    technicianAssigned: 'Sara Technician', status: 'In Progress', timestamp: now - 3600000,
  },
  {
    id: 'm2', turbineId: 'turbine-c', issue: 'Blade Structural Damage',
    repairSteps: ['Immediate shutdown', 'Visual inspection of all blades', 'Check for cracks or delamination', 'Arrange specialist blade repair team', 'Post-repair dynamic balancing'],
    priority: 'Urgent', contactPerson: 'Blade Specialist - Dr. Chen',
    technicianAssigned: 'Sara Technician', status: 'Pending', timestamp: now - 7200000,
  },
];

const initialNotifications: Notification[] = [
  { id: 'n1', type: 'critical', title: 'ALERT: Blade Damage', message: 'Turbine C: Blade damage detected. Emergency inspection required.', timestamp: now - 7200000, read: false, turbineId: 'turbine-c' },
  { id: 'n2', type: 'fault', title: 'ALERT: Bearing Fault', message: 'Turbine B: Bearing issue detected. Action: Schedule maintenance.', timestamp: now - 3600000, read: false, turbineId: 'turbine-b' },
  { id: 'n3', type: 'warning', title: 'Wind Gust Event', message: 'Turbine A: Wind gust detected. Auto-throttle engaged.', timestamp: now - 86400000, read: true, turbineId: 'turbine-a' },
  { id: 'n4', type: 'info', title: 'System Online', message: 'All turbines connected and data streaming active.', timestamp: now - 172800000, read: true, turbineId: '' },
];

const initialLogs: EventLog[] = [
  { id: 'l1', turbineId: 'turbine-b', event: 'Bearing Fault Detected', details: 'Vibration: 0.75, RPM: 1750', timestamp: now - 3600000, category: 'fault' },
  { id: 'l2', turbineId: 'turbine-c', event: 'Blade Damage Alert', details: 'Vibration: 0.65, RPM: 320', timestamp: now - 7200000, category: 'fault' },
  { id: 'l3', turbineId: 'turbine-a', event: 'Wind Gust Resolved', details: 'RPM returned to safe range', timestamp: now - 86400000, category: 'fault' },
  { id: 'l4', turbineId: 'turbine-a', event: 'Turbine Started', details: 'Manual start by operator', timestamp: now - 172800000, category: 'control' },
  { id: 'l5', turbineId: 'turbine-b', event: 'Maintenance Scheduled', details: 'Bearing inspection assigned to Sara Technician', timestamp: now - 3000000, category: 'maintenance' },
];

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      currentUser: null,
      isAuthenticated: false,
      login: (email, password) => {
        const user = USERS.find(u => u.email === email);
        if (user && CREDENTIALS[email] === password) {
          set({ currentUser: user, isAuthenticated: true });
          return true;
        }
        return false;
      },
      logout: () => set({ currentUser: null, isAuthenticated: false }),

      turbines: initialTurbines,
      selectedTurbineId: 'turbine-a',
      selectTurbine: (id) => set({ selectedTurbineId: id }),

      updateTurbineData: () => {
        set(state => ({
          turbines: state.turbines.map(t => {
            if (t.status === 'Shutdown' || t.status === 'Offline') return { ...t, lastUpdated: Date.now() };
            const reading = generateReading(t.rpm, t.vibration);
            const { faultType, severity } = detectFault(reading.rpm, reading.vibration, true);
            const newStatus: TurbineStatus = faultType === 'None' ? 'Normal' : faultType === 'Sensor Failure' ? 'Shutdown' : faultType === 'Blade Damage' ? 'Warning' : 'Warning';
            const newHistory = [...t.history.slice(-29), reading];
            return { ...t, rpm: reading.rpm, vibration: reading.vibration, powerOutput: reading.powerOutput, windSpeed: reading.windSpeed, lastUpdated: reading.timestamp, faultType, severity, status: newStatus, history: newHistory };
          }),
        }));
      },

      controlTurbine: (turbineId, action) => {
        const logEntry: EventLog = {
          id: `log-${Date.now()}`,
          turbineId,
          event: action === 'start' ? 'Turbine Started' : action === 'stop' ? 'Turbine Stopped' : action === 'restart' ? 'Manual Restart' : action === 'emergency' ? 'Emergency Shutdown' : 'Fault Reset',
          details: `Action: ${action} by ${get().currentUser?.name}`,
          timestamp: Date.now(),
          category: 'control',
        };
        set(state => ({
          turbines: state.turbines.map(t => {
            if (t.id !== turbineId) return t;
            if (action === 'start') return { ...t, status: 'Normal', rpm: 800 + Math.random() * 400, retryCount: 0 };
            if (action === 'stop') return { ...t, status: 'Shutdown', rpm: 0 };
            if (action === 'restart') return { ...t, status: 'Restart', retryCount: t.retryCount + 1 };
            if (action === 'emergency') return { ...t, status: 'Shutdown', rpm: 0, vibration: 0 };
            if (action === 'reset') return { ...t, faultType: 'None', severity: 'Low', status: 'Normal', retryCount: 0 };
            return t;
          }),
          eventLogs: [logEntry, ...state.eventLogs],
        }));
      },

      faultRecords: initialFaults,
      maintenanceRecords: initialMaintenance,
      addMaintenanceRecord: (record) => set(state => ({
        maintenanceRecords: [{ ...record, id: `m-${Date.now()}`, timestamp: Date.now() }, ...state.maintenanceRecords],
      })),
      updateMaintenanceStatus: (id, status) => set(state => ({
        maintenanceRecords: state.maintenanceRecords.map(r => r.id === id ? { ...r, status } : r),
      })),

      notifications: initialNotifications,
      markNotificationRead: (id) => set(state => ({ notifications: state.notifications.map(n => n.id === id ? { ...n, read: true } : n) })),
      markAllRead: () => set(state => ({ notifications: state.notifications.map(n => ({ ...n, read: true })) })),
      clearNotifications: () => set({ notifications: [] }),

      eventLogs: initialLogs,

      settings: {
        rpmHighThreshold: 2000, rpmSafeThreshold: 1500, vibrationLimit: 0.5,
        cooldownTime: 30, maxRetries: 3, alertPhone: '+1-555-0100',
        alertEmail: 'alerts@windtech.io', smsEnabled: true, emailEnabled: true, inAppEnabled: true,
      },
      updateSettings: (newSettings) => set(state => ({ settings: { ...state.settings, ...newSettings } })),

      darkMode: true,
      toggleDarkMode: () => set(state => ({ darkMode: !state.darkMode })),
    }),
    { name: 'wind-turbine-store', partialize: (state) => ({ currentUser: state.currentUser, isAuthenticated: state.isAuthenticated, settings: state.settings, darkMode: state.darkMode }) }
  )
);
