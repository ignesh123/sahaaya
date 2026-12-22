export type Role = 'elder' | 'caregiver';
export interface User { id: string; name: string; email: string; role: Role; age?: number; city?: string; phone?: string; linkedElder?: string; }
export interface Medication { id: string; name: string; dosage: string; time: string; frequency: 'daily' | 'weekly'; days: string[]; stock: number; refillAt: number; notes?: string; }
export interface MedLog { id: string; medId: string; date: string; status: 'taken' | 'skipped'; }
export interface HealthRecord { id: string; type: 'bp' | 'sugar' | 'weight' | 'note'; value: string; secondary?: string; date: string; note?: string; }
export interface Appointment { id: string; doctor: string; hospital: string; date: string; time: string; reason: string; notes?: string; status: 'upcoming' | 'completed' | 'cancelled'; }
export interface Contact { id: string; name: string; relation: string; phone: string; email?: string; isEmergency: boolean; canViewHealth: boolean; canViewMeds: boolean; status: 'active' | 'invited'; }
export interface Checkin { id: string; date: string; feeling: string; medsTaken: boolean; eaten: boolean; needsAssistance: boolean; note?: string; }
export interface AssistanceRequest { id: string; category: string; title: string; details: string; status: 'pending' | 'accepted' | 'in-progress' | 'completed' | 'cancelled'; createdAt: string; }
export interface SosAlert { id: string; createdAt: string; status: 'local-only' | 'cancelled'; location?: string; note: string; }
export interface AppNotification { id: string; kind: string; title: string; body: string; createdAt: string; read: boolean; }
export interface State {
  user: User | null; accounts: (User & { password: string })[];
  medications: Medication[]; medLogs: MedLog[]; health: HealthRecord[];
  appointments: Appointment[]; contacts: Contact[]; checkins: Checkin[];
  requests: AssistanceRequest[]; sos: SosAlert[]; notifications: AppNotification[];
  doctor: { name: string; hospital: string; phone: string };
  medicalHistory: string; largeText: boolean; textScale?: number; highContrast?: boolean; seeded: boolean;
}
export const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36);
export const today = () => new Date().toISOString().slice(0, 10);
