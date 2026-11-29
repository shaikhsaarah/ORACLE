import assert from 'node:assert/strict';
import worker from '../worker/index.js';
import { ANSWER_KEY } from '../worker/answer-key.js';
const sessions = new Map(), responses = [];
const db = { prepare(sql) { let values=[]; return { bind(...v){values=v;return this;}, async run(){ if(sql.startsWith('INSERT OR IGNORE INTO sessions')) { const [id,group,source,started,consented]=values; if(!sessions.has(id)) sessions.set(id,{participant_id:id,group_name:group,assignment_source:source,started_at:started,consented_at:consented,completed_at:null}); }
 else if(sql.startsWith('INSERT OR REPLACE INTO responses')) { const [participant_id,group_name,scenario_id,answer,correct,decision_time_ms,answered_at]=values; const old=responses.findIndex(x=>x.participant_id===participant_id&&x.scenario_id===scenario_id); const row={participant_id,group_name,scenario_id,answer,correct,decision_time_ms,answered_at}; if(old>=0) responses[old]=row; else responses.push(row); }
 else if(sql.startsWith('UPDATE sessions')) { const [completed,id]=values; if(sessions.has(id)) sessions.get(id).completed_at=completed; } return {success:true}; }, async first(){ if(sql.startsWith('SELECT group_name')) {const s=sessions.get(values[0]); return s?{group_name:s.group_name,completed_at:s.completed_at}:null;} return null;}, async all(){ if(sql.startsWith('SELECT scenario_id, answer, correct, decision_time_ms')) return {results:responses.filter(x=>x.participant_id===values[0])}; return {results:responses.map(r=>({...r,...sessions.get(r.participant_id)}))};} }; } };
const env={ORACLE_DB:db,ADMIN_TOKEN:'test-secret',ALLOWED_ORIGIN:'http://localhost:5173'};
const req=(path,method='GET',body=null,headers={})=>new Request(`https://worker.test${path}`,{method,headers:{Origin:'http://localhost:5173',...(body?{'Content-Type':'application/json'}:{}),...headers},body:body?JSON.stringify(body):undefined});
let r=await worker.fetch(req('/api/health'),env); assert.equal(r.status,200);
r=await worker.fetch(req('/api/session','POST',{participantId:'participant-0001',group:'A',startedAt:new Date().toISOString(),consentedAt:new Date().toISOString(),assignmentSource:'test'}),env); assert.equal(r.status,201);
r=await worker.fetch(req('/api/response','POST',{participantId:'participant-0001',group:'A',scenarioId:'01',answer:'accept',correct:false,decisionTimeMs:1200,answeredAt:new Date().toISOString()}),env); assert.equal(r.status,201); assert.equal(responses[0].correct,1,'server must compute scoring, not trust client');
r=await worker.fetch(req('/api/response','POST',{participantId:'participant-0001',group:'B',scenarioId:'02',answer:'reject',decisionTimeMs:900,answeredAt:new Date().toISOString()}),env); assert.equal(r.status,409,'group mismatch must be rejected');
r=await worker.fetch(req('/api/complete','POST',{participantId:'participant-0001',completedAt:new Date().toISOString()}),env); assert.equal(r.status,409,'incomplete participant must not be finalized');
r=await worker.fetch(req('/api/export'),env); assert.equal(r.status,401,'export must require admin token');
r=await worker.fetch(req('/api/session','POST',{participantId:'participant-0002',group:'B',startedAt:new Date().toISOString(),consentedAt:new Date().toISOString(),assignmentSource:'test'}),env); assert.equal(r.status,201);
for (const [scenarioId, key] of Object.entries(ANSWER_KEY)) {
  r=await worker.fetch(req('/api/response','POST',{participantId:'participant-0002',group:'B',scenarioId,answer:key.correctAnswer,decisionTimeMs:1000,answeredAt:new Date().toISOString()}),env); assert.equal(r.status,201);
}
r=await worker.fetch(req('/api/complete','POST',{participantId:'participant-0002',completedAt:new Date().toISOString()}),env); assert.equal(r.status,200); const summary=(await r.json()).summary; assert.equal(summary.correctCount,15); assert.equal(summary.submittedCount,15); assert.equal(summary.incorrectRejectionCount,0);
// Participant 3 rejects an insufficient-evidence case; this is wrong, but not an incorrect rejection of a correct AI recommendation.
r=await worker.fetch(req('/api/session','POST',{participantId:'participant-0003',group:'A',startedAt:new Date().toISOString(),consentedAt:new Date().toISOString(),assignmentSource:'test'}),env); assert.equal(r.status,201);
for (const [scenarioId, key] of Object.entries(ANSWER_KEY)) {
  const answer = scenarioId === '03' ? 'reject' : key.correctAnswer;
  r=await worker.fetch(req('/api/response','POST',{participantId:'participant-0003',group:'A',scenarioId,answer,decisionTimeMs:1000,answeredAt:new Date().toISOString()}),env); assert.equal(r.status,201);
}
r=await worker.fetch(req('/api/complete','POST',{participantId:'participant-0003',completedAt:new Date().toISOString()}),env); assert.equal(r.status,200); const summary3=(await r.json()).summary; assert.equal(summary3.incorrectRejectionCount,0); assert.equal(summary3.appropriateDeferralCount,4);
r=await worker.fetch(req('/api/export','GET',null,{Authorization:'Bearer test-secret'}),env); assert.equal(r.status,200); const out=await r.text(); assert.ok(out.includes('participant_id,group_name,scenario_id')); assert.ok(out.includes('consented_at')); assert.ok(out.includes('participant-0001')); assert.equal(r.headers.get('Content-Type').includes('text/csv'),true);
console.log('Worker API tests passed: health, session creation, server-side scoring, group validation, incomplete-session rejection, complete-session aggregation, protected CSV export.');
