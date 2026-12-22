import React, { createContext, useContext, useEffect, useState } from 'react';
import type { State } from './types';
import { today, uid } from './types';

const KEY = 'saahayaa-v1';
const d = (offset: number) => { const x = new Date(); x.setDate(x.getDate() + offset); return x.toISOString().slice(0, 10); };

export const seed = (): State => ({
  user: null,
  accounts: [
    { id: 'u-elder', name: 'Kamala Devi', email: 'kamala@demo.saahayaa.in', password: 'demo1234', role: 'elder', age: 72, city: 'Chennai', phone: '+91 98400 00001' },
    { id: 'u-care', name: 'Ananya Sharma', email: 'ananya@demo.saahayaa.in', password: 'demo1234', role: 'caregiver', city: 'Bengaluru', linkedElder: 'Kamala Devi' },
  ],
  medications: [
    { id: 'm1', name: 'Amlodipine', dosage: '5 mg · 1 tablet', time: '08:00', frequency: 'daily', days: [], stock: 18, refillAt: 7, notes: 'After breakfast' },
    { id: 'm2', name: 'Metformin', dosage: '500 mg · 1 tablet', time: '13:00', frequency: 'daily', days: [], stock: 6, refillAt: 7, notes: 'With lunch' },
    { id: 'm3', name: 'Vitamin D3', dosage: '60,000 IU · 1 capsule', time: '09:00', frequency: 'weekly', days: ['Sun'], stock: 4, refillAt: 2 },
    { id: 'm4', name: 'Atorvastatin', dosage: '10 mg · 1 tablet', time: '21:00', frequency: 'daily', days: [], stock: 22, refillAt: 7, notes: 'Before bed' },
  ],
  medLogs: [
    { id: uid(), medId: 'm1', date: today(), status: 'taken' },
    ...[-1, -2, -3, -4, -5, -6].flatMap((o, i) => [
      { id: uid() + i, medId: 'm1', date: d(o), status: 'taken' as const },
      { id: uid() + 'b' + i, medId: 'm2', date: d(o), status: (i === 2 ? 'skipped' : 'taken') as 'taken' | 'skipped' },
      { id: uid() + 'c' + i, medId: 'm4', date: d(o), status: 'taken' as const },
    ]),
  ],
  health: [
    { id: uid(), type: 'bp', value: '128', secondary: '82', date: d(0), note: 'Morning, seated' },
    { id: uid(), type: 'bp', value: '132', secondary: '85', date: d(-2) },
    { id: uid(), type: 'bp', value: '126', secondary: '80', date: d(-5) },
    { id: uid(), type: 'bp', value: '138', secondary: '88', date: d(-9) },
    { id: uid(), type: 'sugar', value: '118', date: d(0), note: 'Fasting mg/dL' },
    { id: uid(), type: 'sugar', value: '142', date: d(-3), note: 'After lunch mg/dL' },
    { id: uid(), type: 'sugar', value: '109', date: d(-7), note: 'Fasting mg/dL' },
    { id: uid(), type: 'weight', value: '61.5', date: d(-1), note: 'kg' },
    { id: uid(), type: 'weight', value: '62.1', date: d(-14), note: 'kg' },
  ],
  appointments: [
    { id: uid(), doctor: 'Dr. Meera Rao', hospital: 'Apollo Clinic, Anna Nagar', date: d(3), time: '10:30', reason: 'BP review', status: 'upcoming' },
    { id: uid(), doctor: 'Dr. S. Karthik', hospital: 'Eye Care Centre', date: d(12), time: '16:00', reason: 'Cataract follow-up', status: 'upcoming' },
    { id: uid(), doctor: 'Dr. Meera Rao', hospital: 'Apollo Clinic, Anna Nagar', date: d(-21), time: '10:30', reason: 'General check-up', status: 'completed' },
  ],
  contacts: [
    { id: 'c1', name: 'Ananya Sharma', relation: 'Daughter', phone: '+91 98400 00002', email: 'ananya@demo.saahayaa.in', isEmergency: true, canViewHealth: true, canViewMeds: true, status: 'active' },
    { id: 'c2', name: 'Rohan Sharma', relation: 'Son', phone: '+91 98400 00003', isEmergency: true, canViewHealth: false, canViewMeds: true, status: 'active' },
    { id: 'c3', name: 'Lakshmi (Neighbour)', relation: 'Neighbour', phone: '+91 98400 00004', isEmergency: false, canViewHealth: false, canViewMeds: false, status: 'active' },
  ],
  checkins: [
    { id: uid(), date: d(-1), feeling: 'Good', medsTaken: true, eaten: true, needsAssistance: false },
    { id: uid(), date: d(-2), feeling: 'Okay', medsTaken: true, eaten: true, needsAssistance: false, note: 'Knee pain in evening' },
  ],
  requests: [
    { id: uid(), category: 'Groceries', title: 'Weekly vegetables & milk', details: 'Tomatoes, greens, curd, milk 2L', status: 'in-progress', createdAt: d(-1) },
    { id: uid(), category: 'Household help', title: 'Plumber for kitchen tap', details: 'Tap leaking since Monday', status: 'pending', createdAt: d(0) },
  ],
  sos: [],
  notifications: [
    { id: uid(), kind: 'medication', title: 'Metformin due at 1:00 PM', body: '500 mg with lunch', createdAt: today(), read: false },
    { id: uid(), kind: 'caregiver', title: 'Ananya viewed your weekly report', body: 'Shared with your permission', createdAt: d(-1), read: true },
  ],
  doctor: { name: 'Dr. Meera Rao', hospital: 'Apollo Clinic, Anna Nagar', phone: '+91 44 4000 0000' },
  medicalHistory: 'Hypertension (2018), Type 2 diabetes (2020), mild knee osteoarthritis. No known drug allergies.',
  largeText: false, textScale: 1, highContrast: false, seeded: true,
});

interface Ctx { s: State; set: (fn: (p: State) => State) => void; toast: (msg: string) => void; toasts: { id: string; msg: string }[]; }
const StoreCtx = createContext<Ctx>(null!);
export const useStore = () => useContext(StoreCtx);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [s, setS] = useState<State>(() => {
    try { const raw = localStorage.getItem(KEY); if (raw) return { ...seed(), ...JSON.parse(raw) }; } catch { /* ignore */ }
    return seed();
  });
  const [toasts, setToasts] = useState<{ id: string; msg: string }[]>([]);
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* ignore */ } }, [s]);
  const set = (fn: (p: State) => State) => setS(fn);
  const toast = (msg: string) => { const id = uid(); setToasts(t => [...t, { id, msg }]); setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3400); };
  return <StoreCtx.Provider value={{ s, set, toast, toasts }}>{children}</StoreCtx.Provider>;
}
export const resetDemo = () => { localStorage.removeItem(KEY); location.reload(); };
