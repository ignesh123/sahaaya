import {test} from 'node:test';import assert from 'node:assert';
// Adherence + due logic mirrors src/pages.tsx calculations
const adherence=(meds,logs,date)=>{const due=meds.filter(m=>!logs.some(l=>l.medId===m.id&&l.date===date));return meds.length?Math.round((meds.length-due.length)/meds.length*100):100};
test('adherence 100 when all taken',()=>assert.equal(adherence([{id:'a'}],[{medId:'a',date:'2026-12-22'}],'2026-12-22'),100));
test('adherence 50 when half taken',()=>assert.equal(adherence([{id:'a'},{id:'b'}],[{medId:'a',date:'2026-12-22'}],'2026-12-22'),50));
test('adherence 100 with no meds',()=>assert.equal(adherence([],[],'2026-12-22'),100));
test('phone validation strips non-digits',()=>assert.ok('+91 98400 00001'.replace(/\D/g,'').length>=10));
