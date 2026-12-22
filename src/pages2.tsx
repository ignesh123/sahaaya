import React, { useEffect, useRef, useState } from 'react';
import { Phone, MessageCircle, MapPin, CalendarDays, Plus, Trash2, ShieldAlert, Mic, Send, ShoppingBasket, Wrench, Car, HeartHandshake, Bell, Check, Clock } from 'lucide-react';
import { useStore } from './lib/store';
import { today, uid } from './lib/types';
import { Badge, Btn, Card, Empty, Field, Modal, fmtDate, fmtTime, inputCls } from './components/ui';

const notify = (set: any, kind: string, title: string, body: string) =>
  set((p: any) => ({ ...p, notifications: [{ id: uid(), kind, title, body, createdAt: today(), read: false }, ...p.notifications] }));

/* ---------------- Family ---------------- */
export function Family() {
  const { s, set, toast } = useStore(); const [adding, setAdding] = useState(false);
  const toggle = (id: string, key: 'canViewHealth' | 'canViewMeds' | 'isEmergency') =>
    set(p => ({ ...p, contacts: p.contacts.map(c => c.id === id ? { ...c, [key]: !c[key] } : c) }));
  return <div className="space-y-5 rise">
    <div className="flex items-center justify-between"><h1 className="font-display text-[40px] leading-tight">Family & caregivers</h1><Btn onClick={() => setAdding(true)}><Plus /> Add</Btn></div>
    <p className="text-forest-900/60 -mt-3">You control what each person can see — health, medicines and emergency status are separate. Changes apply immediately in this demo; with Supabase they are enforced by row-level security.</p>
    {s.contacts.length === 0 && <Card><Empty title="No contacts yet" body="Add a family member or caregiver." /></Card>}
    {s.contacts.map(c => <Card key={c.id}>
      <div className="flex gap-4">
        <div className="w-14 h-14 rounded-full bg-forest-700 text-white grid place-items-center text-xl font-extrabold shrink-0">{c.name[0]}</div>
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap gap-2 items-center"><p className="font-extrabold text-lg">{c.name}</p>
            <Badge>{c.relation}</Badge>{c.isEmergency && <Badge tone="red">emergency contact</Badge>}
            {c.status === 'invited' && <Badge tone="orange">invited</Badge>}</div>
          <p className="text-forest-900/70">{c.phone}</p>
          <div className="flex flex-wrap gap-2 mt-3">
            <a href={`tel:${c.phone.replace(/\s/g, '')}`}><Btn className="!min-h-[48px]"><Phone size={19} /> Call</Btn></a>
            <a href={`sms:${c.phone.replace(/\s/g, '')}`}><Btn variant="ghost" className="!min-h-[48px]"><MessageCircle size={19} /> Message</Btn></a>
            <button aria-label={`Remove ${c.name}`} className="w-12 h-12 rounded-2xl bg-red-50 text-red-700 grid place-items-center"
              onClick={() => { set(p => ({ ...p, contacts: p.contacts.filter(x => x.id !== c.id) })); toast(`${c.name} removed`); }}><Trash2 size={19} /></button>
          </div>
          <div className="mt-4 space-y-2">
            {([['canViewHealth', 'Can view health records'], ['canViewMeds', 'Can view medications'], ['isEmergency', 'Emergency contact']] as const).map(([key, label]) => (
              <label key={key} className="flex items-center justify-between gap-3 bg-cream rounded-2xl px-4 py-3 cursor-pointer">
                <span className="font-semibold">{label}</span>
                <input type="checkbox" className="w-6 h-6 accent-[#394628]" checked={c[key]} onChange={() => toggle(c.id, key)} />
              </label>))}
          </div>
        </div>
      </div></Card>)}
    {adding && <ContactForm onClose={() => setAdding(false)} />}
  </div>;
}
function ContactForm({ onClose }: { onClose: () => void }) {
  const { set, toast } = useStore();
  const [f, setF] = useState({ name: '', relation: '', phone: '', email: '' }); const [err, setErr] = useState('');
  const save = (e: React.FormEvent) => { e.preventDefault();
    if (!f.name.trim() || !f.relation.trim() || f.phone.replace(/\D/g, '').length < 10) { setErr('Name, relation and a valid 10-digit phone are required.'); return; }
    set(p => ({ ...p, contacts: [...p.contacts, { id: uid(), ...f, isEmergency: false, canViewHealth: false, canViewMeds: false, status: f.email ? 'invited' : 'active' }] }));
    toast(f.email ? 'Contact added — invite noted (demo: no email sent)' : 'Contact added'); onClose(); };
  const up = (k: string, v: string) => setF({ ...f, [k]: v });
  return <Modal title="Add family / caregiver" onClose={onClose}><form onSubmit={save} className="space-y-4">
    <Field label="Name"><input className={inputCls} value={f.name} onChange={e => up('name', e.target.value)} /></Field>
    <Field label="Relation"><input className={inputCls} value={f.relation} onChange={e => up('relation', e.target.value)} placeholder="Daughter, son, neighbour…" /></Field>
    <Field label="Phone"><input className={inputCls} inputMode="tel" value={f.phone} onChange={e => up('phone', e.target.value)} placeholder="+91 …" /></Field>
    <Field label="Email for invite (optional)"><input className={inputCls} type="email" value={f.email} onChange={e => up('email', e.target.value)} /></Field>
    {err && <p className="text-red-700 font-semibold" role="alert">{err}</p>}
    <Btn type="submit" className="w-full">Add contact</Btn></form></Modal>;
}

/* ---------------- Appointments ---------------- */
export function Appointments() {
  const { s, set, toast } = useStore(); const [adding, setAdding] = useState(false);
  const sorted = s.appointments.slice().sort((a, b) => a.date.localeCompare(b.date));
  return <div className="space-y-5 rise">
    <div className="flex items-center justify-between"><h1 className="font-display text-[40px] leading-tight">Appointments</h1><Btn onClick={() => setAdding(true)}><Plus /> Add</Btn></div>
    {sorted.length === 0 && <Card><Empty title="No appointments" body="Add your next doctor visit." /></Card>}
    {sorted.map(a => <Card key={a.id} className={a.status !== 'upcoming' ? 'opacity-70' : ''}>
      <div className="flex gap-4">
        <div className="w-14 h-14 rounded-2xl bg-sage-100 grid place-items-center text-forest-700 shrink-0"><CalendarDays size={28} /></div>
        <div className="flex-1">
          <div className="flex flex-wrap gap-2 items-center"><p className="font-extrabold text-lg">{a.doctor}</p><Badge tone={a.status === 'upcoming' ? 'green' : 'sage'}>{a.status}</Badge></div>
          <p className="text-forest-900/70">{a.reason} · {a.hospital}</p>
          <p className="font-semibold mt-1">{fmtDate(a.date)} at {fmtTime(a.time)}</p>
          {a.notes && <p className="text-forest-900/60">{a.notes}</p>}
          {a.status === 'upcoming' && <div className="flex flex-wrap gap-2 mt-3">
            <Btn variant="ghost" className="!min-h-[48px]" onClick={() => { set(p => ({ ...p, appointments: p.appointments.map(x => x.id === a.id ? { ...x, status: 'completed' } : x) })); toast('Marked completed'); }}><Check size={19} /> Done</Btn>
            <Btn variant="outline" className="!min-h-[48px]" onClick={() => { set(p => ({ ...p, appointments: p.appointments.map(x => x.id === a.id ? { ...x, status: 'cancelled' } : x) })); toast('Appointment cancelled'); }}>Cancel</Btn>
          </div>}
        </div>
      </div></Card>)}
    {adding && <ApptForm onClose={() => setAdding(false)} />}
  </div>;
}
function ApptForm({ onClose }: { onClose: () => void }) {
  const { set, toast } = useStore();
  const [f, setF] = useState({ doctor: '', hospital: '', date: today(), time: '10:00', reason: '', notes: '' }); const [err, setErr] = useState('');
  const save = (e: React.FormEvent) => { e.preventDefault();
    if (!f.doctor.trim() || !f.hospital.trim() || !f.date || !f.reason.trim()) { setErr('Doctor, hospital, date and reason are required.'); return; }
    set(p => ({ ...p, appointments: [...p.appointments, { id: uid(), ...f, status: 'upcoming' }] }));
    notify(set, 'appointment', `Appointment: ${f.doctor}`, `${fmtDate(f.date)} at ${fmtTime(f.time)}`);
    toast('Appointment saved'); onClose(); };
  const up = (k: string, v: string) => setF({ ...f, [k]: v });
  return <Modal title="Add appointment" onClose={onClose}><form onSubmit={save} className="space-y-4">
    <Field label="Doctor"><input className={inputCls} value={f.doctor} onChange={e => up('doctor', e.target.value)} placeholder="Dr. …" /></Field>
    <Field label="Hospital / clinic"><input className={inputCls} value={f.hospital} onChange={e => up('hospital', e.target.value)} /></Field>
    <div className="grid grid-cols-2 gap-3">
      <Field label="Date"><input type="date" className={inputCls} value={f.date} onChange={e => up('date', e.target.value)} /></Field>
      <Field label="Time"><input type="time" className={inputCls} value={f.time} onChange={e => up('time', e.target.value)} /></Field>
    </div>
    <Field label="Reason"><input className={inputCls} value={f.reason} onChange={e => up('reason', e.target.value)} placeholder="BP review" /></Field>
    <Field label="Notes (optional)"><input className={inputCls} value={f.notes} onChange={e => up('notes', e.target.value)} /></Field>
    {err && <p className="text-red-700 font-semibold" role="alert">{err}</p>}
    <Btn type="submit" className="w-full">Save appointment</Btn></form></Modal>;
}

/* ---------------- Assistance ---------------- */
const CATS = [
  { name: 'Groceries', icon: ShoppingBasket }, { name: 'Household help', icon: Wrench },
  { name: 'Medical visit', icon: Car }, { name: 'Healthcare services', icon: HeartHandshake },
  { name: 'General support', icon: HandHelpingIcon },
];
function HandHelpingIcon(props: any) { return <HeartHandshake {...props} />; }
export function Assistance() {
  const { s, set, toast } = useStore(); const [cat, setCat] = useState<string | null>(null);
  const cycle = (id: string) => set(p => ({ ...p, requests: p.requests.map(r => {
    if (r.id !== id) return r;
    const next = r.status === 'pending' ? 'accepted' : r.status === 'accepted' ? 'in-progress' : r.status === 'in-progress' ? 'completed' : r.status;
    return { ...r, status: next as any }; }) }));
  return <div className="space-y-5 rise">
    <h1 className="font-display text-[40px] leading-tight">Assistance</h1>
    <p className="text-forest-900/60 -mt-3">Ask family or caregivers for everyday help and track its status.</p>
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
      {CATS.map(({ name, icon: Icon }) => (
        <button key={name} onClick={() => setCat(name)} className="bg-ivory rounded-[24px] shadow-soft border border-forest-900/[.07] p-5 text-left hover:border-forest-500 transition min-h-[118px]">
          <Icon size={30} className="text-forest-600" /><p className="font-bold mt-2">{name}</p></button>))}
    </div>
    <h2 className="font-display text-[24px]">My requests</h2>
    {s.requests.length === 0 && <Card><Empty title="No requests yet" body="Choose a category above to ask for help." /></Card>}
    {s.requests.slice().reverse().map(r => <Card key={r.id}>
      <div className="flex flex-wrap gap-2 items-center"><p className="font-extrabold text-lg">{r.title}</p>
        <Badge tone={r.status === 'completed' ? 'green' : r.status === 'cancelled' ? 'red' : 'orange'}>{r.status.replace('-', ' ')}</Badge></div>
      <p className="text-forest-900/70 mt-1">{r.category} · {fmtDate(r.createdAt)}{r.details ? ` · ${r.details}` : ''}</p>
      <div className="flex gap-1.5 mt-3" aria-hidden>{['pending', 'accepted', 'in-progress', 'completed'].map((st, i) => {
        const cur = ['pending', 'accepted', 'in-progress', 'completed'].indexOf(r.status);
        return <div key={st} className={`h-2 flex-1 rounded-full ${i <= cur && r.status !== 'cancelled' ? 'bg-forest-500' : 'bg-sage-100'}`} />; })}</div>
      {r.status !== 'completed' && r.status !== 'cancelled' && <div className="flex gap-2 mt-4">
        <Btn variant="ghost" className="!min-h-[48px]" onClick={() => { cycle(r.id); toast('Request status updated'); }}>Update status</Btn>
        <Btn variant="outline" className="!min-h-[48px]" onClick={() => set(p => ({ ...p, requests: p.requests.map(x => x.id === r.id ? { ...x, status: 'cancelled' } : x) }))}>Cancel</Btn>
      </div>}
    </Card>)}
    {cat && <RequestForm category={cat} onClose={() => setCat(null)} />}
  </div>;
}
function RequestForm({ category, onClose }: { category: string; onClose: () => void }) {
  const { set, toast } = useStore();
  const [title, setTitle] = useState(''); const [details, setDetails] = useState(''); const [err, setErr] = useState('');
  const save = (e: React.FormEvent) => { e.preventDefault();
    if (!title.trim()) { setErr('Please say what you need.'); return; }
    set(p => ({ ...p, requests: [...p.requests, { id: uid(), category, title, details, status: 'pending', createdAt: today() }] }));
    notify(set, 'request', `New ${category} request`, title);
    toast('Request created — family can see it in this demo'); onClose(); };
  return <Modal title={`${category} request`} onClose={onClose}><form onSubmit={save} className="space-y-4">
    <Field label="What do you need?"><input className={inputCls} value={title} onChange={e => setTitle(e.target.value)} placeholder="Weekly vegetables & milk" /></Field>
    <Field label="Details (optional)"><textarea className={inputCls} rows={3} value={details} onChange={e => setDetails(e.target.value)} /></Field>
    {err && <p className="text-red-700 font-semibold" role="alert">{err}</p>}
    <Btn type="submit" className="w-full">Send request</Btn></form></Modal>;
}

/* ---------------- SOS ---------------- */
export function SosModal({ onClose }: { onClose: () => void }) {
  const { s, set, toast } = useStore();
  const [phase, setPhase] = useState<'confirm' | 'countdown' | 'done'>('confirm');
  const [count, setCount] = useState(5); const [loc, setLoc] = useState<string>('');
  const timer = useRef<any>(null);
  useEffect(() => () => clearInterval(timer.current), []);
  const emergency = s.contacts.filter(c => c.isEmergency);
  const start = () => {
    setPhase('countdown'); setCount(5);
    if (navigator.geolocation) navigator.geolocation.getCurrentPosition(
      pos => setLoc(`${pos.coords.latitude.toFixed(5)}, ${pos.coords.longitude.toFixed(5)}`),
      () => setLoc('Location permission not granted'), { timeout: 4000 });
    else setLoc('Geolocation not supported on this device');
    timer.current = setInterval(() => setCount(c => {
      if (c <= 1) { clearInterval(timer.current); finish(); return 0; } return c - 1;
    }), 1000);
  };
  const finish = () => {
    setPhase('done');
    set(p => ({ ...p, sos: [{ id: uid(), createdAt: new Date().toISOString(), status: 'local-only', location: loc || 'Location unavailable', note: 'Recorded on this device only — no backend connected, alert NOT delivered.' }, ...p.sos] }));
    notify(set, 'sos', 'SOS recorded locally', 'Demo mode: alert was not sent to contacts');
  };
  const cancel = () => { clearInterval(timer.current); toast('SOS cancelled'); onClose(); };
  return <Modal title="Emergency SOS" onClose={phase === 'countdown' ? cancel : onClose}>
    {phase === 'confirm' && <div className="text-center space-y-4">
      <div className="w-24 h-24 mx-auto rounded-full bg-red-600 text-white grid place-items-center sos-pulse"><ShieldAlert size={44} /></div>
      <p className="text-lg">This will start an SOS for <b>{emergency.map(c => c.name).join(', ') || 'your emergency contacts'}</b>.</p>
      <p className="bg-orange-50 border border-orange-200 rounded-2xl p-3 text-clay-600 font-semibold">Demo mode: no backend is connected, so the alert will be recorded on this device only and NOT delivered. For a real emergency call 112.</p>
      <Btn variant="danger" className="w-full !min-h-[64px] text-xl" onClick={start}>Start SOS</Btn>
      <a href="tel:112" className="block"><Btn variant="outline" className="w-full !min-h-[56px]"><Phone /> Call 112 now</Btn></a>
      <Btn variant="ghost" className="w-full" onClick={onClose}>Cancel</Btn>
    </div>}
    {phase === 'countdown' && <div className="text-center space-y-4">
      <p className="text-7xl font-extrabold text-red-600" aria-live="assertive">{count}</p>
      <p className="text-lg">Recording SOS… tap cancel if this was a mistake.</p>
      {loc && <p className="flex items-center justify-center gap-2 text-forest-900/70"><MapPin size={18} /> {loc}</p>}
      <Btn variant="outline" className="w-full !min-h-[64px] text-xl" onClick={cancel}>Cancel SOS</Btn>
    </div>}
    {phase === 'done' && <div className="space-y-4">
      <p className="bg-red-50 border border-red-200 rounded-2xl p-4 font-semibold text-red-800">SOS recorded on this device only. It was <u>not delivered</u> to anyone — connect Supabase + an SMS/push provider for real alerts.</p>
      <p className="flex items-center gap-2"><MapPin size={18} /> {loc || 'Location unavailable'}</p>
      <h3 className="font-bold">Call directly</h3>
      {emergency.map(c => <a key={c.id} href={`tel:${c.phone.replace(/\s/g, '')}`} className="block"><Btn className="w-full !min-h-[56px]"><Phone /> Call {c.name}</Btn></a>)}
      <a href="tel:112" className="block"><Btn variant="danger" className="w-full !min-h-[56px]"><Phone /> Call 112</Btn></a>
      <Btn variant="ghost" className="w-full" onClick={onClose}>Close</Btn>
    </div>}
  </Modal>;
}
export function SosHistory() {
  const { s } = useStore();
  if (!s.sos.length) return null;
  return <Card><h2 className="font-bold text-[18px] mb-2">Emergency history</h2>
    {s.sos.map(a => <div key={a.id} className="py-2 border-b border-forest-50 last:border-0">
      <p className="font-semibold">{new Date(a.createdAt).toLocaleString('en-IN')} <Badge tone="orange">{a.status}</Badge></p>
      <p className="text-sm text-forest-900/60">{a.location} · {a.note}</p></div>)}</Card>;
}

/* ---------------- Notifications ---------------- */
export function Notifications() {
  const { s, set } = useStore();
  const generated = [
    ...s.medications.filter(m => !s.medLogs.some(l => l.medId === m.id && l.date === today()))
      .map(m => ({ id: 'g' + m.id, kind: 'medication', title: `${m.name} due at ${fmtTime(m.time)}`, body: m.dosage, createdAt: today(), read: false })),
    ...s.appointments.filter(a => a.status === 'upcoming').slice(0, 2)
      .map(a => ({ id: 'ga' + a.id, kind: 'appointment', title: `${a.doctor} · ${fmtDate(a.date)}`, body: `${a.hospital} at ${fmtTime(a.time)}`, createdAt: today(), read: false })),
  ];
  const all = [...s.notifications, ...generated.filter(g => !s.notifications.some(n => n.title === g.title))];
  return <div className="space-y-4 rise">
    <div className="flex items-center justify-between"><h1 className="font-display text-[40px] leading-tight">Notifications</h1>
      <Btn variant="ghost" onClick={() => set(p => ({ ...p, notifications: p.notifications.map(n => ({ ...n, read: true })) }))}>Mark all read</Btn></div>
    {all.length === 0 && <Card><Empty title="All quiet" body="Medication, appointment and family updates appear here." /></Card>}
    {all.map(n => <Card key={n.id} className={`!p-4 ${n.read ? 'opacity-70' : ''}`}>
      <div className="flex gap-3"><div className="w-11 h-11 rounded-2xl bg-sage-100 grid place-items-center text-forest-700 shrink-0"><Bell size={20} /></div>
        <div><p className="font-bold">{n.title} {!n.read && <Badge tone="orange">new</Badge>}</p>
          <p className="text-forest-900/70">{n.body}</p><p className="text-xs text-forest-900/50 mt-0.5">{n.kind} · {fmtDate(n.createdAt)}</p></div></div>
    </Card>)}
  </div>;
}

/* ---------------- Companion ---------------- */
export function Companion() {
  const { s } = useStore();
  const [msgs, setMsgs] = useState<{ from: 'me' | 'bot'; text: string }[]>([
    { from: 'bot', text: `Namaste ${s.user?.name?.split(' ')[0] || ''}  I'm your SAAHAYAA companion. Ask me about your medicines, appointments, or just chat.` }]);
  const [input, setInput] = useState(''); const [typing, setTyping] = useState(false);
  const reply = (q: string): string => {
    const t = q.toLowerCase();
    if (/medicine|tablet|dose|pill/.test(t)) {
      const due = s.medications.filter(m => !s.medLogs.some(l => l.medId === m.id && l.date === today()));
      return due.length ? `Still to take today: ${due.map(m => `${m.name} at ${fmtTime(m.time)}`).join(', ')}. You can mark them in Health → Medications.` : 'All medicines for today are marked done. Well done!';
    }
    if (/appointment|doctor|hospital/.test(t)) {
      const a = s.appointments.filter(x => x.status === 'upcoming').sort((x, y) => x.date.localeCompare(y.date))[0];
      return a ? `Your next appointment is with ${a.doctor} at ${a.hospital} on ${fmtDate(a.date)} at ${fmtTime(a.time)}.` : 'No upcoming appointments. Add one from the Appointments screen.';
    }
    if (/pain|fever|sick|dizzy|chest|breath|emergency|help me/.test(t))
      return 'I’m sorry you’re not feeling well. I can’t diagnose — please call your family or doctor, or use the red SOS button if it feels urgent.';
    if (/family|daughter|son|call/.test(t)) return `Your family contacts: ${s.contacts.map(c => `${c.name} (${c.relation})`).join(', ')}. Tap Family below to call them.`;
    if (/hello|hi|namaste/.test(t)) return 'Namaste! How are you feeling today? You can also do your daily check-in on the Home screen.';
    if (/thank/.test(t)) return 'You’re most welcome. Take care and drink some water ';
    return 'I can help with medicines, appointments and family contacts. Try asking “What medicines are due?” (Local demo companion — no AI service is called.)';
  };
  const send = (text = input) => {
    if (!text.trim()) return;
    setMsgs(m => [...m, { from: 'me', text }]); setInput(''); setTyping(true);
    setTimeout(() => { setTyping(false); setMsgs(m => [...m, { from: 'bot', text: reply(text) }]); }, 700);
  };
  const voice = () => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) { setMsgs(m => [...m, { from: 'bot', text: 'Voice input is not supported in this browser — please type instead.' }]); return; }
    const rec = new SR(); rec.lang = 'en-IN'; rec.onresult = (e: any) => send(e.results[0][0].transcript); rec.start();
  };
  return <div className="space-y-4 rise">
    <h1 className="font-display text-[40px] leading-tight">Companion</h1><p className="text-forest-900/60 -mt-2">A thoughtful assistant for medicines, appointments and family.</p>
    <Card className="!p-4">
      <div className="space-y-3 max-h-[52dvh] overflow-y-auto pr-1" aria-live="polite">
        {msgs.map((m, i) => <div key={i} className={`flex ${m.from === 'me' ? 'justify-end' : ''}`}>
          <p className={`max-w-[85%] px-4 py-3 rounded-[24px] text-[17px] leading-relaxed ${m.from === 'me' ? 'bg-forest-700 text-white rounded-br-md' : 'bg-sage-100 rounded-bl-md'}`}>{m.text}</p></div>)}
        {typing && <p className="text-forest-900/50 italic">Companion is typing…</p>}
      </div>
      <div className="flex flex-wrap gap-2 mt-4">
        {['What medicines are due?', 'Next appointment?', 'Call family'].map(q => (
          <button key={q} onClick={() => send(q)} className="px-4 py-2.5 rounded-full bg-cream border border-forest-900/[.07] font-semibold">{q}</button>))}
      </div>
      <form className="flex gap-2 mt-3" onSubmit={e => { e.preventDefault(); send(); }}>
        <input className={inputCls} value={input} onChange={e => setInput(e.target.value)} placeholder="Type a message…" aria-label="Message" />
        <button type="button" onClick={voice} aria-label="Voice input" className="w-[52px] shrink-0 rounded-2xl bg-sage-100 grid place-items-center"><Mic /></button>
        <button type="submit" aria-label="Send" className="w-[52px] shrink-0 rounded-2xl bg-forest-700 text-white grid place-items-center"><Send /></button>
      </form>
    </Card>
  </div>;
}
