import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pill, Plus, Check, X, Phone, MessageCircle, MapPin, CalendarDays, HeartPulse, Users, HandHelping, Bell, Trash2, Pencil, ShieldAlert, Mic, Send, ChevronRight, Clock, Stethoscope, ShoppingBasket, Wrench, Car, Sparkles } from 'lucide-react';
import { useStore } from './lib/store';
import { today, uid, type Medication } from './lib/types';
import { Badge, Btn, Card, Empty, Field, Modal, fmtDate, fmtTime, inputCls } from './components/ui';

const notify = (set: any, kind: string, title: string, body: string) =>
  set((p: any) => ({ ...p, notifications: [{ id: uid(), kind, title, body, createdAt: today(), read: false }, ...p.notifications] }));

/* ---------------- Medications ---------------- */
export function Medications() {
  const { s, set, toast } = useStore();
  const [editing, setEditing] = useState<Medication | null>(null);
  const [adding, setAdding] = useState(false);
  const logFor = (id: string) => s.medLogs.find(l => l.medId === id && l.date === today());
  const mark = (m: Medication, status: 'taken' | 'skipped') => {
    set(p => ({ ...p, medLogs: [...p.medLogs.filter(l => !(l.medId === m.id && l.date === today())), { id: uid(), medId: m.id, date: today(), status }],
      medications: p.medications.map(x => x.id === m.id && status === 'taken' ? { ...x, stock: Math.max(0, x.stock - 1) } : x) }));
    toast(status === 'taken' ? `${m.name} marked taken ✓` : `${m.name} skipped`);
    if (status === 'skipped') notify(set, 'caregiver', 'Medication skipped', `${m.name} was skipped today`);
  };
  const undo = (m: Medication) => set(p => ({ ...p, medLogs: p.medLogs.filter(l => !(l.medId === m.id && l.date === today())) }));
  const groups: [string, Medication[]][] = [['Morning', s.medications.filter(m => m.time < '12:00')], ['Afternoon', s.medications.filter(m => m.time >= '12:00' && m.time < '17:00')], ['Evening & Night', s.medications.filter(m => m.time >= '17:00')]];
  const week = useMemo(() => Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (6 - i)); const iso = d.toISOString().slice(0, 10);
    const logs = s.medLogs.filter(l => l.date === iso);
    return { label: d.toLocaleDateString('en-IN', { weekday: 'narrow' }), pct: logs.length ? Math.round(logs.filter(l => l.status === 'taken').length / logs.length * 100) : 0 };
  }), [s.medLogs]);
  return (
    <div className="space-y-5 rise">
      <div className="flex items-start justify-between gap-3"><div><h1 className="font-display text-[40px] leading-tight">Medications</h1><p className="text-forest-900/60 mt-1">What to take, when, and how the week is going.</p></div>
        <Btn onClick={() => setAdding(true)}><Plus /> Add</Btn></div>
      <Card><div className="flex flex-wrap items-baseline justify-between gap-2 mb-3"><h2 className="font-display text-[24px]">Last 7 days</h2><p className="text-forest-900/60 font-semibold">{week.length?Math.round(week.reduce((a,w)=>a+w.pct,0)/week.length):0}% average adherence</p></div>
        <div className="flex items-end gap-2 h-28" role="img" aria-label="Weekly medication adherence chart">
          {week.map((w, i) => <div key={i} className="flex-1 flex flex-col items-center gap-1">
            <span className="text-xs font-bold">{w.pct}%</span>
            <div className="w-full rounded-t-xl bg-forest-500/90 transition-all" style={{ height: `${Math.max(6, w.pct)}%` }} />
            <span className="text-xs text-forest-900/60">{w.label}</span></div>)}
        </div></Card>
      {s.medications.length === 0 && <Card><Empty title="No medications yet" body="Add your first medication with the Add button." /></Card>}
      {groups.map(([label, meds]) => meds.length > 0 && (
        <div key={label}><h2 className="font-bold text-[18px] mb-2 text-forest-700">{label}</h2><div className="space-y-3">
          {meds.map(m => { const log = logFor(m.id); return (
            <Card key={m.id} className="!p-4">
              <div className="flex gap-4">
                <div className="w-14 h-14 shrink-0 rounded-2xl bg-forest-100 grid place-items-center text-forest-700"><Pill size={28} /></div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2"><p className="font-extrabold text-lg">{m.name}</p>
                    {log ? <Badge tone={log.status === 'taken' ? 'green' : 'red'}>{log.status}</Badge> : <Badge tone="orange">due {fmtTime(m.time)}</Badge>}
                    {m.stock <= m.refillAt && <Badge tone="red">refill soon · {m.stock} left</Badge>}</div>
                  <p className="text-forest-900/70">{m.dosage} · {fmtTime(m.time)} · {m.frequency}{m.days.length ? ` (${m.days.join(', ')})` : ''}{m.notes ? ` · ${m.notes}` : ''}</p>
                  <div className="h-2 bg-sage-100 rounded-full mt-2 overflow-hidden"><div className={`h-full rounded-full ${m.stock <= m.refillAt ? 'bg-clay-500' : 'bg-forest-500'}`} style={{ width: `${Math.min(100, m.stock * 4)}%` }} /></div>
                  <div className="flex flex-wrap gap-2 mt-3">
                    {!log && <><Btn className="!min-h-[48px]" onClick={() => mark(m, 'taken')}><Check /> Taken</Btn>
                      <Btn variant="outline" className="!min-h-[48px]" onClick={() => mark(m, 'skipped')}>Skip</Btn></>}
                    {log && <Btn variant="ghost" className="!min-h-[48px]" onClick={() => undo(m)}>Undo</Btn>}
                    <button aria-label={`Edit ${m.name}`} className="w-12 h-12 rounded-2xl bg-sage-100 grid place-items-center" onClick={() => setEditing(m)}><Pencil size={20} /></button>
                    <button aria-label={`Delete ${m.name}`} className="w-12 h-12 rounded-2xl bg-red-50 text-red-700 grid place-items-center"
                      onClick={() => { set(p => ({ ...p, medications: p.medications.filter(x => x.id !== m.id) })); toast(`${m.name} deleted`); }}><Trash2 size={20} /></button>
                  </div>
                </div>
              </div>
            </Card>); })}
        </div></div>
      ))}
      {(adding || editing) && <MedForm initial={editing} onClose={() => { setAdding(false); setEditing(null); }} />}
      <Card><h2 className="font-bold text-[18px] mb-2">History</h2>
        {s.medLogs.length===0&&<Empty title="No history yet" body="Taken and skipped medicines will be recorded here."/>}{s.medLogs.slice().sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8).map(l => (
          <p key={l.id} className="py-1.5 border-b border-forest-50 last:border-0 flex justify-between">
            <span>{s.medications.find(m => m.id === l.medId)?.name || 'Medication'}</span>
            <span className="text-forest-900/60">{fmtDate(l.date)} · <b className={l.status === 'taken' ? 'text-forest-600' : 'text-red-600'}>{l.status}</b></span></p>))}
      </Card>
    </div>
  );
}
function MedForm({ initial, onClose }: { initial: Medication | null; onClose: () => void }) {
  const { set, toast } = useStore();
  const [f, setF] = useState(initial || { id: uid(), name: '', dosage: '', time: '08:00', frequency: 'daily', days: [], stock: 30, refillAt: 7, notes: '' } as Medication);
  const [err, setErr] = useState('');
  const save = (e: React.FormEvent) => { e.preventDefault();
    if (!f.name.trim() || !f.dosage.trim() || !f.time) { setErr('Name, dosage and time are required.'); return; }
    set(p => ({ ...p, medications: initial ? p.medications.map(m => m.id === f.id ? f : m) : [...p.medications, f] }));
    toast(initial ? 'Medication updated' : 'Medication added'); onClose(); };
  const up = (k: string, v: any) => setF({ ...f, [k]: v });
  return <Modal title={initial ? 'Edit medication' : 'Add medication'} onClose={onClose}>
    <form onSubmit={save} className="space-y-4">
      <Field label="Medicine name"><input className={inputCls} value={f.name} onChange={e => up('name', e.target.value)} placeholder="e.g. Amlodipine" /></Field>
      <Field label="Dosage"><input className={inputCls} value={f.dosage} onChange={e => up('dosage', e.target.value)} placeholder="e.g. 5 mg · 1 tablet" /></Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Time"><input type="time" className={inputCls} value={f.time} onChange={e => up('time', e.target.value)} /></Field>
        <Field label="Schedule"><select className={inputCls} value={f.frequency} onChange={e => up('frequency', e.target.value)}><option value="daily">Daily</option><option value="weekly">Weekly</option></select></Field>
        <Field label="Stock left"><input type="number" min="0" className={inputCls} value={f.stock} onChange={e => up('stock', +e.target.value)} /></Field>
        <Field label="Refill when below"><input type="number" min="0" className={inputCls} value={f.refillAt} onChange={e => up('refillAt', +e.target.value)} /></Field>
      </div>
      <Field label="Notes (optional)"><input className={inputCls} value={f.notes || ''} onChange={e => up('notes', e.target.value)} placeholder="After breakfast" /></Field>
      {err && <p className="text-red-700 font-semibold" role="alert">{err}</p>}
      <Btn type="submit" className="w-full">{initial ? 'Save changes' : 'Add medication'}</Btn>
    </form></Modal>;
}

/* ---------------- Health ---------------- */
export function Health() {
  const { s, set, toast } = useStore();
  const [adding, setAdding] = useState(false);
  const latest = (t: string) => s.health.filter(h => h.type === t).sort((a, b) => b.date.localeCompare(a.date))[0];
  const bp = latest('bp'), sugar = latest('sugar'), weight = latest('weight');
  const bpSeries = s.health.filter(h => h.type === 'bp').sort((a, b) => a.date.localeCompare(b.date)).slice(-7);
  const maxBp = Math.max(160, ...bpSeries.map(h => +h.value));
  return <div className="space-y-5 rise">
    <div className="flex items-center justify-between"><h1 className="font-display text-[40px] leading-tight">Health records</h1><Btn onClick={() => setAdding(true)}><Plus /> Record</Btn></div>
    <p className="text-forest-900/60 -mt-3">Demo records you enter yourself. SAAHAYAA does not diagnose — discuss readings with your doctor.</p>
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {[['Blood pressure', bp ? `${bp.value}/${bp.secondary}` : '—', 'mmHg', bp?.date], ['Blood sugar', sugar?.value || '—', 'mg/dL', sugar?.date], ['Weight', weight?.value || '—', 'kg', weight?.date]].map(([label, v, unit, date]: any) => (
        <Card key={label}><p className="text-forest-900/60 font-semibold">{label}</p>
          <p className="text-4xl font-extrabold mt-1">{v}<span className="text-base font-semibold text-forest-900/50"> {unit}</span></p>
          <p className="text-sm text-forest-900/50 mt-1">{date ? fmtDate(date) : 'No record yet'}</p></Card>))}
    </div>
    <Card><h2 className="font-bold text-[18px] mb-3">Blood pressure trend</h2>
      {bpSeries.length ? <div className="flex items-end gap-2 h-32">{bpSeries.map(h => (
        <div key={h.id} className="flex-1 flex flex-col items-center gap-1"><span className="text-xs font-bold">{h.value}</span>
          <div className="w-full bg-clay-400/90 rounded-t-xl" style={{ height: `${(+h.value / maxBp) * 100}%` }} />
          <span className="text-xs text-forest-900/60">{fmtDate(h.date).split(' ')[1]}</span></div>))}</div>
        : <Empty title="No BP records" body="Add a reading to see your trend." />}</Card>
    <Card><h2 className="font-bold text-[18px] flex items-center gap-2"><Stethoscope className="text-forest-600" /> My doctor</h2>
      <p className="mt-2 text-lg font-semibold">{s.doctor.name}</p><p className="text-forest-900/70">{s.doctor.hospital}</p>
      <a href={`tel:${s.doctor.phone.replace(/\s/g, '')}`} className="mt-3 inline-flex"><Btn variant="ghost"><Phone size={20} /> Call clinic</Btn></a>
      <h3 className="font-bold mt-5 mb-1">Medical history</h3><p className="text-forest-900/80">{s.medicalHistory}</p></Card>
    <Card><h2 className="font-bold text-[18px] mb-2">Record history</h2>
      {s.health.length === 0 && <Empty title="No records" body="Your health records will appear here." />}
      {s.health.slice().sort((a, b) => b.date.localeCompare(a.date)).map(h => (
        <div key={h.id} className="py-2.5 border-b border-forest-50 last:border-0 flex items-center justify-between gap-3">
          <div><p className="font-semibold capitalize">{h.type === 'bp' ? 'Blood pressure' : h.type} · {h.value}{h.secondary ? `/${h.secondary}` : ''}</p>
            <p className="text-sm text-forest-900/60">{fmtDate(h.date)}{h.note ? ` · ${h.note}` : ''}</p></div>
          <button aria-label="Delete record" className="w-10 h-10 rounded-xl bg-red-50 text-red-700 grid place-items-center"
            onClick={() => { set(p => ({ ...p, health: p.health.filter(x => x.id !== h.id) })); toast('Record deleted'); }}><Trash2 size={18} /></button>
        </div>))}</Card>
    {adding && <HealthForm onClose={() => setAdding(false)} />}
  </div>;
}
function HealthForm({ onClose }: { onClose: () => void }) {
  const { set, toast } = useStore();
  const [type, setType] = useState('bp'); const [value, setValue] = useState(''); const [secondary, setSecondary] = useState(''); const [note, setNote] = useState(''); const [err, setErr] = useState('');
  const save = (e: React.FormEvent) => { e.preventDefault();
    if (!value || isNaN(+value) || (type === 'bp' && (!secondary || isNaN(+secondary)))) { setErr('Enter a valid number' + (type === 'bp' ? ' for both systolic and diastolic.' : '.')); return; }
    set(p => ({ ...p, health: [...p.health, { id: uid(), type: type as any, value, secondary: secondary || undefined, date: today(), note }] }));
    toast('Health record saved'); onClose(); };
  return <Modal title="Add health record" onClose={onClose}><form onSubmit={save} className="space-y-4">
    <Field label="Type"><select className={inputCls} value={type} onChange={e => setType(e.target.value)}>
      <option value="bp">Blood pressure</option><option value="sugar">Blood sugar (mg/dL)</option><option value="weight">Weight (kg)</option></select></Field>
    <div className="grid grid-cols-2 gap-3">
      <Field label={type === 'bp' ? 'Systolic (top)' : 'Value'}><input inputMode="decimal" className={inputCls} value={value} onChange={e => setValue(e.target.value)} placeholder={type === 'bp' ? '120' : ''} /></Field>
      {type === 'bp' && <Field label="Diastolic (bottom)"><input inputMode="decimal" className={inputCls} value={secondary} onChange={e => setSecondary(e.target.value)} placeholder="80" /></Field>}
    </div>
    <Field label="Note (optional)"><input className={inputCls} value={note} onChange={e => setNote(e.target.value)} placeholder="Morning, before food" /></Field>
    {err && <p className="text-red-700 font-semibold" role="alert">{err}</p>}
    <Btn type="submit" className="w-full">Save record</Btn></form></Modal>;
}
