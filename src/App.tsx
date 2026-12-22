
import React, { useEffect, useMemo, useState } from 'react';
import { Home, HeartPulse, Users, HandHelping, CircleUserRound, ShieldAlert, Bell, Pill, CalendarDays, Phone, LogOut, Leaf, MessageCircleHeart, ClipboardList, ChevronRight, Sparkles, Mic, Sun, Moon, Coffee, Check, Clock, Stethoscope, ArrowRight, Accessibility, Type, Contrast } from 'lucide-react';
import { StoreProvider, useStore, resetDemo } from './lib/store';
import { today, uid } from './lib/types';
import { backendMode } from './lib/supabase';
import { Badge, Btn, Card, Eyebrow, Field, SectionHead, fmtDate, fmtTime, inputCls } from './components/ui';
import { Medications, Health } from './pages';
import { Family, Appointments, Assistance, SosModal, SosHistory, Notifications, Companion } from './pages2';
type Tab='home'|'health'|'family'|'assistance'|'profile'; type Sub='main'|'meds'|'appointments'|'companion'|'notifications';
export default function App(){return <StoreProvider><Shell/></StoreProvider>}
function Shell(){
 const {s,set,toasts,toast}=useStore(); const [tab,setTab]=useState<Tab>('home'); const [sub,setSub]=useState<Sub>('main'); const [sos,setSos]=useState(false); const [voice,setVoice]=useState(false);
 if(!s.user) return <Auth/>;
 const go=(t:Tab,sb:Sub='main')=>{setTab(t);setSub(sb);window.scrollTo({top:0,behavior:'smooth'})};
 const unread=s.notifications.filter(n=>!n.read).length;
 const nav:[Tab,string,any][]=[['home','Home',Home],['health','Health',HeartPulse],['family','Family',Users],['assistance','Assistance',HandHelping],['profile','Profile',CircleUserRound]];
 const runCommand=(raw:string)=>{
   const q=raw.toLowerCase();
   if(/sos|emergency|help me now/.test(q)){setSos(true);return 'Opening emergency help. Please confirm only if you need it.'}
   if(/medicine|tablet|pill/.test(q)){go('health','meds');return 'Showing your medicines.'}
   if(/appointment|doctor/.test(q)){go('home','appointments');return 'Showing appointments.'}
   if(/family|daughter|son|call/.test(q)){go('family');return 'Showing family. Tap a name to call.'}
   if(/assistance|grocer|household|support/.test(q)){go('assistance');return 'Showing assistance requests.'}
   if(/health|blood|pressure|sugar|weight/.test(q)){go('health');return 'Showing health.'}
   if(/companion|chat|talk/.test(q)){go('home','companion');return 'Opening companion.'}
   if(/notification|alert/.test(q)){go('home','notifications');return 'Showing notifications.'}
   if(/profile|setting|text|contrast/.test(q)){go('profile');return 'Showing profile and accessibility settings.'}
   if(/home|today|my day/.test(q)){go('home');return 'Showing today.'}
   if(/taken|took/.test(q)){const due=s.medications.find(m=>!s.medLogs.some(l=>l.medId===m.id&&l.date===today())); if(due){set(p=>({...p,medLogs:[...p.medLogs,{id:uid(),medId:due.id,date:today(),status:'taken'}],medications:p.medications.map(m=>m.id===due.id?{...m,stock:Math.max(0,m.stock-1)}:m)})); return `${due.name} marked as taken.`} return 'All medicines are already marked for today.'}
   return 'Try: medicines, appointments, family, health, assistance, or emergency.';
 };
 return <div className={`min-h-dvh text-scale-${s.textScale||(s.largeText?2:1)} ${s.highContrast?'high-contrast':''}`}>
  <aside className="hidden lg:flex fixed inset-y-0 left-0 w-[300px] flex-col bg-forest-900 text-ivory p-7 z-30">
   <Logo light/>
   <p className="text-ivory/55 leading-relaxed mt-5 text-[15px]">A calmer way to care — for {s.user.role==='elder'?'you':'your family'}, every day.</p>
   <nav className="mt-10 space-y-1.5" aria-label="Main">{nav.map(([t,label,Icon])=><button key={t} onClick={()=>go(t)} aria-current={tab===t?'page':undefined} className={`w-full flex items-center gap-3.5 px-4 py-3.5 rounded-2xl font-semibold text-[17px] transition ${tab===t&&sub==='main'?'bg-ivory text-forest-900':'text-ivory/80 hover:bg-white/10 hover:text-white'}`}><Icon size={22}/>{label}{t==='assistance'&&s.requests.some(r=>r.status==='pending')&&<span className="ml-auto w-2.5 h-2.5 rounded-full bg-clay-400"/>}</button>)}</nav>
   <button onClick={()=>setVoice(true)} className="mt-6 flex items-center gap-3 px-4 py-3.5 rounded-2xl bg-white/10 hover:bg-white/15 font-semibold text-left"><Mic size={22}/> Talk to SAAHAYAA<span className="block text-sm font-normal text-ivory/60">“Show my medicines”</span></button>
   <button onClick={()=>setSos(true)} className="mt-auto bg-[#b92823] hover:bg-[#9e1f1a] rounded-full py-4 font-bold text-lg flex items-center justify-center gap-2 sos-pulse"><ShieldAlert/> Emergency SOS</button>
   <p className="text-ivory/45 text-xs mt-4 leading-relaxed">{backendMode==='supabase'?'Connected to Supabase':'Demo mode · data stays on this device'}</p>
  </aside>
  <div className="lg:pl-[300px]">
   <header className="sticky top-0 z-20 bg-cream/85 backdrop-blur-xl border-b border-forest-900/[.06]">
    <div className="max-w-4xl mx-auto px-5 py-3.5 flex items-center justify-between gap-3">
     <div className="lg:hidden"><Logo/></div>
     <p className="hidden lg:block text-forest-900/55 font-medium">{new Date().toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long'})}</p>
     <div className="flex items-center gap-2">
      <Badge tone="orange">{backendMode==='supabase'?'live backend':'demo data'}</Badge>
      <button aria-label="Voice commands" onClick={()=>setVoice(true)} className="w-12 h-12 rounded-full bg-forest-700 text-ivory shadow-soft grid place-items-center"><Mic size={21}/></button>
      <button aria-label={`Notifications${unread?`, ${unread} unread`:''}`} onClick={()=>go('home','notifications')} className="relative w-12 h-12 rounded-full bg-ivory border border-forest-900/10 grid place-items-center"><Bell size={21}/>{unread>0&&<span className="absolute -top-1 -right-1 bg-[#b92823] text-white text-xs font-bold w-6 h-6 rounded-full grid place-items-center">{unread}</span>}</button>
     </div>
    </div>
   </header>
   <main className="max-w-4xl mx-auto px-5 pt-7 pb-40 lg:pb-20">
    {sub==='meds'&&<BackWrap back={()=>go('health')}><Medications/></BackWrap>}
    {sub==='appointments'&&<BackWrap back={()=>go('home')}><Appointments/></BackWrap>}
    {sub==='companion'&&<BackWrap back={()=>go('home')}><Companion/></BackWrap>}
    {sub==='notifications'&&<BackWrap back={()=>go('home')}><Notifications/></BackWrap>}
    {sub==='main'&&tab==='home'&&(s.user.role==='caregiver'?<CaregiverHome go={go} openSos={()=>setSos(true)}/>:<ElderHome go={go} openSos={()=>setSos(true)} openVoice={()=>setVoice(true)}/>)}
    {sub==='main'&&tab==='health'&&<HealthHub go={go}/>}
    {sub==='main'&&tab==='family'&&<Family/>}
    {sub==='main'&&tab==='assistance'&&<Assistance/>}
    {sub==='main'&&tab==='profile'&&<Profile/>}
   </main>
  </div>
  <button onClick={()=>setSos(true)} aria-label="Emergency SOS" className="lg:hidden fixed right-5 bottom-28 z-30 h-16 px-5 rounded-full bg-[#b92823] text-white font-extrabold tracking-wide shadow-lift sos-pulse flex items-center gap-2"><ShieldAlert size={22}/> SOS</button>
  <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-ivory/95 backdrop-blur-xl border-t border-forest-900/[.07] pb-[env(safe-area-inset-bottom)]" aria-label="Main">
   <div className="grid grid-cols-5">{nav.map(([t,label,Icon])=><button key={t} onClick={()=>go(t)} aria-current={tab===t?'page':undefined} className={`py-2.5 flex flex-col items-center gap-1 text-[11px] font-bold ${tab===t&&sub==='main'?'text-forest-800':'text-forest-900/45'}`}><span className={`px-4 py-1.5 rounded-full transition ${tab===t&&sub==='main'?'bg-sage-200':''}`}><Icon size={23}/></span>{label}</button>)}</div>
  </nav>
  {sos&&<SosModal onClose={()=>setSos(false)}/>}
  {voice&&<VoiceSheet onClose={()=>setVoice(false)} run={runCommand}/>}
  <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[60] space-y-2 w-[92%] max-w-md" aria-live="polite">{toasts.map(t=><p key={t.id} className="bg-forest-900 text-ivory font-semibold rounded-full px-5 py-3.5 shadow-lift text-center rise">{t.msg}</p>)}</div>
 </div>
}
const Logo=({light}:{light?:boolean})=>(<div className="flex items-center gap-3"><span className={`w-11 h-11 rounded-full grid place-items-center ${light?'bg-ivory text-forest-800':'bg-forest-700 text-ivory'}`}><Leaf size={23}/></span><span className={`font-display text-[24px] tracking-[.08em] ${light?'text-ivory':'text-forest-900'}`}>SAAHAYAA</span></div>);
const BackWrap=({back,children}:any)=>(<div><button onClick={back} className="mb-5 font-bold text-forest-800 bg-ivory border border-forest-900/10 rounded-full px-4 py-2.5">← Back</button>{children}</div>);

function VoiceSheet({onClose,run}:{onClose:()=>void;run:(q:string)=>string}){
 const [text,setText]=useState(''); const [msg,setMsg]=useState('Say or type what you need.'); const [listening,setListening]=useState(false);
 const submit=(q:string)=>{if(!q.trim())return; const r=run(q); setMsg(r); if(!/emergency/i.test(q)) setTimeout(onClose,650); else onClose();};
 const listen=()=>{const SR=(window as any).SpeechRecognition||(window as any).webkitSpeechRecognition; if(!SR){setMsg('Voice is not supported in this browser — type below instead.');return} const rec=new SR(); rec.lang='en-IN'; setListening(true); rec.onresult=(e:any)=>{setListening(false);submit(e.results[0][0].transcript)}; rec.onerror=()=>{setListening(false);setMsg('I could not hear that. Please type instead.')}; rec.start();};
 return <div className="fixed inset-0 z-50 bg-forest-900/55 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-6" role="dialog" aria-modal="true" aria-label="Voice commands" onClick={onClose}>
  <div className="bg-cream w-full max-w-lg rounded-t-[32px] sm:rounded-[32px] p-7 rise" onClick={e=>e.stopPropagation()}>
   <Eyebrow>Voice-first</Eyebrow><h2 className="font-display text-[32px] mt-1">How can I help?</h2>
   <p className="text-forest-900/65 mt-2" aria-live="polite">{msg}</p>
   <button onClick={listen} className={`mx-auto mt-7 w-24 h-24 rounded-full bg-forest-700 text-ivory grid place-items-center shadow-lift ${listening?'breathe':''}`} aria-label="Start listening"><Mic size={38}/></button>
   <p className="text-center font-semibold mt-3">{listening?'Listening…':'Tap and speak'}</p>
   <div className="flex flex-wrap justify-center gap-2 mt-6">{['Show my medicines','Next appointment','Call family','I took my medicine','Assistance'].map(q=><button key={q} onClick={()=>submit(q)} className="px-4 py-2.5 rounded-full bg-ivory border border-forest-900/10 font-semibold">{q}</button>)}</div>
   <form className="flex gap-2 mt-5" onSubmit={e=>{e.preventDefault();submit(text)}}><input className={inputCls} value={text} onChange={e=>setText(e.target.value)} placeholder="Or type a command…" aria-label="Type a command"/><Btn type="submit">Go</Btn></form>
   <Btn variant="ghost" className="w-full mt-3" onClick={onClose}>Close</Btn>
  </div></div>
}

function Auth(){
 const {s,set,toast}=useStore(); const [mode,setMode]=useState<'login'|'register'|'recover'>('login');
 const [f,setF]=useState({name:'',email:'',password:'',role:'elder',age:'',city:''}); const [err,setErr]=useState(''); const [busy,setBusy]=useState(false);
 const up=(k:string,v:string)=>setF({...f,[k]:v});
 const submit=(e:React.FormEvent)=>{e.preventDefault();setErr('');setBusy(true);setTimeout(()=>{setBusy(false);
  if(mode==='recover'){if(!s.accounts.some(a=>a.email===f.email.trim().toLowerCase())){setErr('No account found with that email in this demo.');return} toast('Demo mode: no email sent. Use password demo1234 for demo accounts.');setMode('login');return}
  if(mode==='login'){const acc=s.accounts.find(a=>a.email===f.email.trim().toLowerCase()&&a.password===f.password);if(!acc){setErr('Incorrect email or password. Try a demo account below.');return} const{password,...user}=acc;set(p=>({...p,user}));toast(`Welcome back, ${user.name.split(' ')[0]}`);return}
  if(!f.name.trim()||!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email)||f.password.length<6){setErr('Enter your name, a valid email and a password of 6+ characters.');return}
  if(s.accounts.some(a=>a.email===f.email.trim().toLowerCase())){setErr('An account with this email already exists. Please log in.');return}
  const acc={id:uid(),name:f.name.trim(),email:f.email.trim().toLowerCase(),password:f.password,role:f.role as any,age:f.age?+f.age:undefined,city:f.city||undefined}; const{password,...user}=acc;
  // Real accounts start empty — seeded data belongs only to labelled demo accounts.
  set(p=>({...p,accounts:[...p.accounts,acc],user,medications:[],medLogs:[],health:[],appointments:[],contacts:[],checkins:[],requests:[],sos:[],notifications:[],seeded:false}));toast('Welcome to SAAHAYAA');
 },450)};
 const demo=(role:string)=>{const acc=s.accounts.find(a=>a.role===role)!;const{password,...user}=acc;set(p=>({...p,user}))};
 return <div className="min-h-dvh grid lg:grid-cols-[1.1fr_.9fr]">
  <section className="bg-forest-900 text-ivory p-8 lg:p-16 flex flex-col justify-center relative overflow-hidden">
   <div className="absolute -right-32 -top-32 w-96 h-96 rounded-full border border-ivory/10" aria-hidden/><div className="absolute -right-16 -top-16 w-64 h-64 rounded-full bg-sage-500/15" aria-hidden/>
   <div className="relative rise max-w-xl"><Logo light/>
    <Eyebrow><span className="text-clay-300">Elderly care · Family connection</span></Eyebrow>
    <h1 className="font-display text-[44px] lg:text-[64px] leading-[1.04] mt-4">Care that stays close, even from far away.</h1>
    <p className="text-ivory/70 text-lg leading-relaxed mt-6 max-w-md">Medicines, health, appointments and family — gathered into one calm place, designed first for senior citizens.</p>
    <div className="mt-10 space-y-0 divide-y divide-ivory/10">{[[Pill,'Medicines, gently remembered'],[HeartPulse,'Health, without the hospital feel'],[Users,'Family, always within reach'],[ShieldAlert,'Emergency help, one tap away']].map(([Icon,label]:any)=><p key={label} className="flex items-center gap-4 py-4 text-[17px]"><span className="w-11 h-11 rounded-full bg-ivory/10 grid place-items-center"><Icon size={21}/></span>{label}</p>)}</div>
   </div>
  </section>
  <section className="p-6 lg:p-14 flex items-center justify-center"><div className="w-full max-w-md rise">
   <Eyebrow>{mode==='login'?'Welcome':mode==='register'?'Begin':'Recover'}</Eyebrow>
   <h2 className="font-display text-[36px] leading-tight mt-1">{mode==='login'?'Good to see you':mode==='register'?'Create your account':'Recover password'}</h2>
   <p className="text-forest-900/60 mt-2 leading-relaxed">{backendMode==='supabase'?'Secured by Supabase Auth.':'Demo mode — accounts stay on this device until Supabase is connected.'}</p>
   <form onSubmit={submit} className="space-y-4 mt-7">
    {mode==='register'&&<><Field label="Full name"><input className={inputCls} value={f.name} onChange={e=>up('name',e.target.value)} placeholder="Kamala Devi"/></Field>
     <div><span className="block font-semibold mb-2">I am joining as</span><div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="Role">{[['elder','Senior citizen'],['caregiver','Family / caregiver']].map(([v,label])=><button type="button" key={v} role="radio" aria-checked={f.role===v} onClick={()=>up('role',v)} className={`min-h-[64px] rounded-[20px] border font-bold px-3 transition ${f.role===v?'border-forest-700 bg-sage-100 ring-4 ring-sage-200/50':'border-forest-900/12 bg-ivory'}`}>{label}</button>)}</div></div>
     <div className="grid grid-cols-2 gap-3"><Field label="Age (optional)"><input className={inputCls} inputMode="numeric" value={f.age} onChange={e=>up('age',e.target.value)}/></Field><Field label="City (optional)"><input className={inputCls} value={f.city} onChange={e=>up('city',e.target.value)}/></Field></div></>}
    <Field label="Email"><input className={inputCls} type="email" value={f.email} onChange={e=>up('email',e.target.value)} placeholder="you@example.com" autoComplete="email"/></Field>
    {mode!=='recover'&&<Field label="Password"><input className={inputCls} type="password" value={f.password} onChange={e=>up('password',e.target.value)} autoComplete={mode==='login'?'current-password':'new-password'}/></Field>}
    {err&&<p className="text-red-700 font-semibold bg-red-50 border border-red-100 rounded-2xl px-4 py-3" role="alert">{err}</p>}
    <Btn type="submit" className="w-full !min-h-[62px] text-lg" disabled={busy}>{busy?'Please wait…':mode==='login'?'Log in':mode==='register'?'Create account':'Send recovery email'}<ArrowRight size={20}/></Btn>
   </form>
   <div className="flex justify-between mt-5 font-semibold text-forest-700">{mode!=='register'?<button onClick={()=>setMode('register')}>Create account</button>:<button onClick={()=>setMode('login')}>Log in instead</button>}{mode==='login'&&<button onClick={()=>setMode('recover')}>Forgot password?</button>}</div>
   <div className="mt-9 border-t border-forest-900/10 pt-6"><p className="font-semibold flex items-center gap-2"><Sparkles size={18} className="text-clay-500"/> Try the labelled demo</p>
    <div className="grid grid-cols-2 gap-3 mt-3"><Btn variant="outline" onClick={()=>demo('elder')}>As Kamala, 72</Btn><Btn variant="outline" onClick={()=>demo('caregiver')}>As her daughter</Btn></div>
    <p className="text-sm text-forest-900/50 mt-3">kamala@demo.saahayaa.in / demo1234 · fictional data</p></div>
  </div></section>
 </div>
}

function useNow(){const[now,setNow]=useState(new Date());useEffect(()=>{const t=setInterval(()=>setNow(new Date()),30000);return()=>clearInterval(t)},[]);return now}
function MyDay({go}:{go:any}){
 const {s,set,toast}=useStore();
 const items=useMemo(()=>{
  const meds=s.medications.slice().sort((a,b)=>a.time.localeCompare(b.time)).map(m=>{const log=s.medLogs.find(l=>l.medId===m.id&&l.date===today());return{time:m.time,title:m.name,body:`${m.dosage}${m.notes?` · ${m.notes}`:''}`,done:log?.status==='taken',skipped:log?.status==='skipped',kind:'med',id:m.id}});
  const appts=s.appointments.filter(a=>a.status==='upcoming'&&a.date===today()).map(a=>({time:a.time,title:a.doctor,body:`${a.reason} · ${a.hospital}`,done:false,skipped:false,kind:'appt',id:a.id}));
  const check=s.checkins.find(c=>c.date===today());
  return [...meds,...appts].sort((a,b)=>a.time.localeCompare(b.time)).concat(check?[]:[{time:'10:00',title:'Daily check-in',body:'Tell family how you are feeling',done:false,skipped:false,kind:'checkin',id:'checkin'}]);
 },[s]);
 const mark=(id:string)=>{const m=s.medications.find(x=>x.id===id);if(!m)return;set(p=>({...p,medLogs:[...p.medLogs.filter(l=>!(l.medId===id&&l.date===today())),{id:uid(),medId:id,date:today(),status:'taken'}],medications:p.medications.map(x=>x.id===id?{...x,stock:Math.max(0,x.stock-1)}:x)}));toast(`${m.name} marked taken`)};
 return <section aria-label="My Day"><SectionHead eyebrow="My Day" title="Today, at a glance" action={<button onClick={()=>go('health','meds')} className="font-bold text-forest-700 shrink-0">Medicines →</button>}/>
  {items.length===0?<Card><p className="text-forest-900/65">Nothing scheduled today. Add a medicine or appointment and it will appear here.</p></Card>:
  <ol className="relative ml-3 border-l-2 border-sage-200 space-y-1">{items.map(it=><li key={it.kind+it.id} className="relative pl-8 py-3">
   <span className={`absolute -left-[13px] top-4 w-6 h-6 rounded-full grid place-items-center ring-4 ring-cream ${it.done?'bg-forest-600 text-white':it.skipped?'bg-red-100 text-red-700':'bg-ivory border border-sage-300 text-forest-600'}`}>{it.done?<Check size={14}/>:<Clock size={13}/>}</span>
   <div className="flex flex-wrap items-baseline gap-x-3"><span className="font-bold text-clay-600 tabular-nums">{fmtTime(it.time)}</span><span className={`font-bold text-[18px] ${it.done?'line-through decoration-sage-500 text-forest-900/55':''}`}>{it.title}</span>{it.skipped&&<Badge tone="red">skipped</Badge>}</div>
   <p className="text-forest-900/60 mt-0.5">{it.body}</p>
   {it.kind==='med'&&!it.done&&!it.skipped&&<button onClick={()=>mark(it.id)} className="mt-2 min-h-[48px] px-5 rounded-full bg-forest-700 text-ivory font-bold">Mark taken</button>}
   {it.kind==='checkin'&&<button onClick={()=>document.getElementById('checkin')?.scrollIntoView({behavior:'smooth'})} className="mt-2 min-h-[48px] px-5 rounded-full bg-sage-100 font-bold text-forest-800">Do check-in</button>}
  </li>)}</ol>}
 </section>
}

function ElderHome({go,openSos,openVoice}:any){
 const {s,set,toast}=useStore(); const now=useNow(); const hour=now.getHours();
 const greet=hour<12?'Good morning':hour<17?'Good afternoon':'Good evening';
 const due=s.medications.filter(m=>!s.medLogs.some(l=>l.medId===m.id&&l.date===today())).sort((a,b)=>a.time.localeCompare(b.time));
 const taken=s.medications.length-due.length; const nextAppt=s.appointments.filter(a=>a.status==='upcoming').sort((a,b)=>a.date.localeCompare(b.date))[0];
 const checked=s.checkins.find(c=>c.date===today()); const [feel,setFeel]=useState(''); const [eaten,setEaten]=useState<boolean|null>(null); const [assist,setAssist]=useState<boolean|null>(null);
 const status=!s.medications.length?'Let us set up your day together.':due.length?`${taken} of ${s.medications.length} medicines done. Next is ${due[0].name} at ${fmtTime(due[0].time)}.`:'All medicines done for today. Rest easy.';
 const saveCheckin=()=>{if(!feel||eaten===null||assist===null){toast('Please answer all three questions');return}
  set(p=>({...p,checkins:[...p.checkins.filter(c=>c.date!==today()),{id:uid(),date:today(),feeling:feel,medsTaken:due.length===0,eaten,needsAssistance:assist}],notifications:[{id:uid(),kind:'wellbeing',title:assist?'Help requested in today’s check-in':`Check-in: feeling ${feel.toLowerCase()}`,body:`${s.user?.name} checked in · eaten: ${eaten?'yes':'not yet'}`,createdAt:today(),read:false},...p.notifications]}));toast('Check-in saved. Family wellbeing update recorded.')};
 return <div className="space-y-10 rise">
  <section>
   <div className="flex items-start justify-between gap-4"><div>
    <Eyebrow>{now.toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long'})} · {now.toLocaleTimeString('en-IN',{hour:'numeric',minute:'2-digit'})}</Eyebrow>
    <h1 className="font-display text-[42px] sm:text-[54px] leading-[1.05] mt-2">{greet},<br/>{s.user?.name?.split(' ')[0]}.</h1>
    <p className="text-[19px] leading-relaxed text-forest-900/70 mt-4 max-w-lg">{status}</p></div>
    <span className="hidden sm:grid w-20 h-20 rounded-full bg-sage-100 text-forest-600 place-items-center shrink-0">{hour<17?<Sun size={36}/>:<Moon size={34}/>}</span></div>
   <div className="flex flex-wrap gap-3 mt-7">
    <Btn onClick={openVoice} className="!min-h-[60px] !px-7 text-lg"><Mic/> Talk to SAAHAYAA</Btn>
    <button onClick={openSos} className="min-h-[60px] px-7 rounded-full bg-[#b92823] text-white font-extrabold text-lg flex items-center gap-2 shadow-lift sos-pulse"><ShieldAlert/> Emergency SOS</button>
   </div>
  </section>
  {due[0]&&<section className="bg-forest-800 text-ivory rounded-[28px] p-6 sm:p-7 shadow-lift flex flex-wrap items-center gap-5">
   <span className="w-16 h-16 rounded-full bg-ivory/10 grid place-items-center"><Pill size={30}/></span>
   <div className="flex-1 min-w-[220px]"><Eyebrow><span className="text-clay-300">Next medicine · {fmtTime(due[0].time)}</span></Eyebrow>
    <p className="font-display text-[30px] mt-1">{due[0].name}</p><p className="text-ivory/70">{due[0].dosage}{due[0].notes?` · ${due[0].notes}`:''}</p></div>
   <button onClick={()=>go('health','meds')} className="min-h-[56px] px-6 rounded-full bg-ivory text-forest-900 font-bold">Open medicines</button></section>}
  <MyDay go={go}/>
  <section id="checkin"><SectionHead eyebrow="Wellbeing" title="How is today going?"/>
   {!checked?<Card>
    <p className="font-semibold text-lg mb-3">How are you feeling?</p>
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">{['Great','Good','Okay','Unwell'].map(v=><button key={v} onClick={()=>setFeel(v)} aria-pressed={feel===v} className={`min-h-[58px] rounded-full border font-bold text-[17px] transition ${feel===v?'border-forest-700 bg-sage-100 ring-4 ring-sage-200/50':'border-forest-900/12 bg-white'}`}>{v}</button>)}</div>
    {[['Have you eaten properly?',eaten,setEaten],['Do you need any assistance?',assist,setAssist]].map(([q,val,setter]:any)=><div key={q} className="mt-5"><p className="font-semibold text-lg mb-2.5">{q}</p><div className="grid grid-cols-2 gap-2.5">{[true,false].map(v=><button key={String(v)} onClick={()=>setter(v)} aria-pressed={val===v} className={`min-h-[54px] rounded-full border font-bold ${val===v?'border-forest-700 bg-sage-100 ring-4 ring-sage-200/50':'border-forest-900/12 bg-white'}`}>{v?'Yes':'No'}</button>)}</div></div>)}
    <Btn className="w-full mt-6 !min-h-[60px]" onClick={saveCheckin}>Save check-in</Btn>
    <p className="text-sm text-forest-900/55 mt-3 text-center">Saved on this device in demo mode; family see it when Supabase is connected.</p>
   </Card>:<div className="bg-sage-100/70 rounded-[24px] p-6 flex gap-4"><span className="w-12 h-12 rounded-full bg-forest-600 text-white grid place-items-center shrink-0"><Check/></span><div><p className="font-display text-[24px]">Check-in done — feeling {checked.feeling.toLowerCase()}</p><p className="text-forest-900/65 mt-1">Eaten: {checked.eaten?'yes':'not yet'} · Assistance: {checked.needsAssistance?'requested':'not needed'}</p></div></div>}
  </section>
  <section><SectionHead eyebrow="Coming up" title="Appointments & help"/>
   <div className="divide-y divide-forest-900/[.07] border-y border-forest-900/[.07]">
    <Row icon={CalendarDays} title={nextAppt?`${nextAppt.doctor}`:'No appointments yet'} body={nextAppt?`${nextAppt.reason} · ${fmtDate(nextAppt.date)} at ${fmtTime(nextAppt.time)} · ${nextAppt.hospital}`:'Add your next doctor visit'} onClick={()=>go('home','appointments')}/>
    <Row icon={ClipboardList} title="Assistance" body={`${s.requests.filter(r=>r.status!=='completed'&&r.status!=='cancelled').length} active request(s) — groceries, household, medical visits`} onClick={()=>go('assistance')}/>
    <Row icon={MessageCircleHeart} title="Companion" body="Chat or talk, at your pace" onClick={()=>go('home','companion')}/>
   </div></section>
  <section><SectionHead eyebrow="Family" title="People close to you" action={<button onClick={()=>go('family')} className="font-bold text-forest-700">Manage →</button>}/>
   {s.contacts.length===0?<Card><p className="text-forest-900/65">No family added yet. Add someone you trust from the Family screen.</p></Card>:
   <div className="flex gap-5 overflow-x-auto pb-2">{s.contacts.map(c=><a key={c.id} href={`tel:${c.phone.replace(/\s/g,'')}`} className="flex flex-col items-center gap-2 shrink-0 w-[88px] text-center group">
    <span className="w-[72px] h-[72px] rounded-full bg-forest-700 text-ivory grid place-items-center font-display text-[30px] relative group-hover:scale-105 transition">{c.name[0]}<span className="absolute -bottom-1 -right-1 bg-clay-500 text-white rounded-full p-2 ring-4 ring-cream"><Phone size={13}/></span></span>
    <span className="font-bold leading-tight">{c.name.split(' ')[0]}</span><span className="text-sm text-forest-900/55 -mt-1">{c.relation}</span></a>)}</div>}
  </section>
  <SosHistory/>
 </div>
}
const Row=({icon:Icon,title,body,onClick}:any)=>(<button onClick={onClick} className="w-full flex items-center gap-4 py-5 text-left group"><span className="w-12 h-12 rounded-full bg-sage-100 text-forest-700 grid place-items-center shrink-0"><Icon size={22}/></span><span className="flex-1"><span className="block font-bold text-[18px]">{title}</span><span className="block text-forest-900/60 mt-0.5">{body}</span></span><ChevronRight className="text-forest-900/35 group-hover:translate-x-1 transition"/></button>);

function CaregiverHome({go,openSos}:any){
 const {s}=useStore(); const elder=s.user?.linkedElder||'Kamala Devi'; const first=elder.split(' ')[0];
 const due=s.medications.filter(m=>!s.medLogs.some(l=>l.medId===m.id&&l.date===today()));
 const takenToday=s.medLogs.filter(l=>l.date===today()&&l.status==='taken').length;
 const last=s.checkins.slice().sort((a,b)=>b.date.localeCompare(a.date))[0];
 const pending=s.requests.filter(r=>r.status==='pending'||r.status==='accepted');
 const nextAppt=s.appointments.filter(a=>a.status==='upcoming').sort((a,b)=>a.date.localeCompare(b.date))[0];
 const emergency=s.contacts.filter(c=>c.isEmergency); const unread=s.notifications.filter(n=>!n.read);
 const week=Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-(6-i));const iso=d.toISOString().slice(0,10);const logs=s.medLogs.filter(l=>l.date===iso);return{label:d.toLocaleDateString('en-IN',{weekday:'narrow'}),pct:logs.length?Math.round(logs.filter(l=>l.status==='taken').length/logs.length*100):0}});
 return <div className="space-y-10 rise">
  <section><Eyebrow>Caregiver · {new Date().toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long'})}</Eyebrow>
   <h1 className="font-display text-[42px] sm:text-[54px] leading-[1.05] mt-2">How {first} is<br/>doing today.</h1>
   <p className="text-[19px] text-forest-900/70 leading-relaxed mt-4 max-w-lg">{last?`Last check-in ${fmtDate(last.date)}: feeling ${last.feeling.toLowerCase()}, ${last.eaten?'has eaten':'not eaten yet'}${last.needsAssistance?', and asked for assistance':''}.`:`${first} has not checked in yet.`}</p>
   {last?.needsAssistance&&<p className="mt-4 bg-[#f7e8dc] border border-clay-300/50 text-clay-600 font-semibold rounded-[20px] px-5 py-4">Assistance was requested in the latest check-in — please follow up.</p>}
  </section>
  <section className="grid sm:grid-cols-3 gap-4">
   <Stat label="Medicines today" value={`${takenToday}/${s.medications.length}`} body={due.length?`Still due: ${due.map(m=>m.name).join(', ')}`:'All taken'} onClick={()=>go('health','meds')}/>
   <Stat label="Waiting for help" value={String(pending.length)} body={pending[0]?pending[0].title:'No pending requests'} onClick={()=>go('assistance')}/>
   <Stat label="Next appointment" value={nextAppt?fmtDate(nextAppt.date):'—'} body={nextAppt?`${nextAppt.doctor} · ${fmtTime(nextAppt.time)}`:'None upcoming'} onClick={()=>go('home','appointments')}/>
  </section>
  <section><SectionHead eyebrow="Adherence" title="Medicine rhythm, last 7 days"/>
   <Card><div className="flex items-end gap-2.5 h-32" role="img" aria-label="Seven day medication adherence">{week.map((w,i)=><div key={i} className="flex-1 flex flex-col items-center gap-1.5"><span className="text-xs font-bold">{w.pct}%</span><div className="w-full rounded-t-full bg-sage-500/90" style={{height:`${Math.max(7,w.pct)}%`}}/><span className="text-xs text-forest-900/55">{w.label}</span></div>)}</div></Card></section>
  <section><SectionHead eyebrow="Wellbeing updates" title="What needs your eye" action={<button onClick={()=>go('home','notifications')} className="font-bold text-forest-700">All →</button>}/>
   {unread.length===0?<Card><p className="text-forest-900/65">All quiet. Check-ins, skipped medicines and requests will appear here.</p></Card>:
   <div className="divide-y divide-forest-900/[.07] border-y border-forest-900/[.07]">{unread.slice(0,4).map(n=><div key={n.id} className="py-4 flex gap-4"><span className="w-11 h-11 rounded-full bg-sage-100 grid place-items-center text-forest-700 shrink-0"><Bell size={20}/></span><div><p className="font-bold">{n.title}</p><p className="text-forest-900/60">{n.body}</p></div></div>)}</div>}
  </section>
  <section className="bg-forest-800 text-ivory rounded-[28px] p-6 sm:p-7">
   <Eyebrow><span className="text-clay-300">Emergency readiness</span></Eyebrow>
   <p className="font-display text-[28px] mt-2">{emergency.length?`${emergency.map(c=>c.name.split(' ')[0]).join(' & ')} ${emergency.length>1?'are':'is'} listed for emergencies.`:'No emergency contact listed yet.'}</p>
   <p className="text-ivory/70 mt-2 leading-relaxed">Demo mode records SOS on-device only — it is never shown as delivered without a connected backend. For real emergencies, call 112.</p>
   <div className="flex flex-wrap gap-3 mt-5"><a href="tel:112" className="min-h-[54px] px-6 rounded-full bg-[#b92823] text-white font-bold inline-flex items-center gap-2"><Phone size={19}/> Call 112</a>
   <button onClick={()=>go('family')} className="min-h-[54px] px-6 rounded-full bg-ivory text-forest-900 font-bold">Review permissions</button></div>
  </section>
  <MyDay go={go}/>
  <SosHistory/>
 </div>
}
const Stat=({label,value,body,onClick}:any)=>(<button onClick={onClick} className="text-left bg-ivory border border-forest-900/[.07] shadow-soft rounded-[24px] p-5 hover:-translate-y-0.5 transition"><p className="text-[12px] font-bold uppercase tracking-[.16em] text-clay-600">{label}</p><p className="font-display text-[36px] leading-none mt-2.5">{value}</p><p className="text-forest-900/60 mt-2 leading-snug">{body}</p></button>);

function HealthHub({go}:any){return <div className="space-y-8">
 <div><Eyebrow>Health</Eyebrow><h1 className="font-display text-[40px] leading-tight mt-1">Your health, gently kept.</h1></div>
 <div className="divide-y divide-forest-900/[.07] border-y border-forest-900/[.07]">
  <Row icon={Pill} title="Medications" body="Schedule, history and adherence" onClick={()=>go('health','meds')}/>
  <Row icon={CalendarDays} title="Appointments" body="Doctor visits and reminders" onClick={()=>go('home','appointments')}/>
  <Row icon={Stethoscope} title="Records below" body="Blood pressure, sugar, weight and doctor" onClick={()=>document.getElementById('records')?.scrollIntoView({behavior:'smooth'})}/>
 </div><div id="records"><Health/></div></div>}

function Profile(){
 const {s,set,toast}=useStore(); const u=s.user!; const scale=s.textScale||(s.largeText?2:1);
 return <div className="space-y-8 rise">
  <div><Eyebrow>Profile & settings</Eyebrow><h1 className="font-display text-[40px] leading-tight mt-1">{u.name}</h1>
   <p className="text-forest-900/60 mt-1">{u.email}</p>
   <div className="flex flex-wrap gap-2 mt-3"><Badge tone="green">{u.role==='elder'?'Senior citizen':'Family / caregiver'}</Badge>{u.age&&<Badge>{u.age} years</Badge>}{u.city&&<Badge>{u.city}</Badge>}{!s.seeded&&<Badge tone="orange">your account · starts empty</Badge>}</div></div>
  <section><SectionHead eyebrow="Accessibility" title="Make it comfortable"/>
   <Card className="space-y-6">
    <div><p className="font-bold text-lg flex items-center gap-2"><Type size={20}/> Text size</p>
     <div className="grid grid-cols-3 gap-2.5 mt-3">{[[1,'Standard'],[2,'Large'],[3,'Extra large']].map(([v,label]:any)=><button key={v} aria-pressed={scale===v} onClick={()=>set(p=>({...p,textScale:v,largeText:v>1}))} className={`min-h-[56px] rounded-full border font-bold ${scale===v?'border-forest-700 bg-sage-100 ring-4 ring-sage-200/50':'border-forest-900/12 bg-white'}`} style={{fontSize:15+v*2}}>{label}</button>)}</div></div>
    <label className="flex items-center justify-between gap-4 bg-cream rounded-[20px] px-5 py-4 cursor-pointer"><span><span className="font-bold text-lg flex items-center gap-2"><Contrast size={20}/> Higher contrast</span><span className="block text-forest-900/60 mt-0.5">Stronger text and borders</span></span>
     <input type="checkbox" className="w-7 h-7 accent-[#394628]" checked={!!s.highContrast} onChange={()=>set(p=>({...p,highContrast:!p.highContrast}))}/></label>
    <p className="text-forest-900/60 flex gap-2"><Accessibility size={20} className="shrink-0"/> Large touch targets, voice commands (mic button), reduced-motion support and clear labels are built in.</p>
   </Card></section>
  <section><SectionHead eyebrow="Wellbeing" title="Check-in history"/>
   {s.checkins.length===0?<Card><p className="text-forest-900/65">No check-ins yet. Your first one will appear here.</p></Card>:
   <div className="divide-y divide-forest-900/[.07] border-y border-forest-900/[.07]">{s.checkins.slice().sort((a,b)=>b.date.localeCompare(a.date)).slice(0,7).map(c=><p key={c.id} className="py-3.5 flex flex-wrap justify-between gap-2"><span className="font-bold">{fmtDate(c.date)}</span><span className="text-forest-900/65">{c.feeling} · eaten {c.eaten?'yes':'no'}{c.needsAssistance?' · help requested':''}</span></p>)}</div>}</section>
  <Card><h2 className="font-display text-[24px]">Backend & privacy</h2>
   <p className="text-forest-900/65 mt-2 leading-relaxed">{backendMode==='supabase'?'Supabase connected — auth, database and row-level security apply.':'Local demo — data stays in this browser. Add Supabase keys for real accounts, sync, invites and delivered alerts. SOS is never marked delivered without backend confirmation.'}</p></Card>
  <div className="space-y-3">
   <Btn variant="outline" className="w-full" onClick={()=>{if(confirm('Reset all demo data to the original sample?'))resetDemo()}}>Reset demo data</Btn>
   <Btn variant="danger" className="w-full !min-h-[60px]" onClick={()=>{set(p=>({...p,user:null}));toast('Logged out')}}><LogOut/> Log out</Btn>
  </div>
  <p className="text-center text-sm text-forest-900/45">SAAHAYAA · built by Ignesh Sri Vacchav · demo data is fictional</p>
 </div>
}
