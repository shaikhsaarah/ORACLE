import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import flagsmith from '@flagsmith/flagsmith';
import { scenarios } from './scenarios';
import './style.css';

const STORAGE_KEY = 'oracle-study-v1';
const API_BASE = import.meta.env.VITE_API_BASE_URL || '';
const FLAG_ENV = import.meta.env.VITE_FLAGSMITH_ENVIRONMENT_ID || '';
const FLAG_KEY = 'oracle_variant';
let flagsmithInitPromise = null;
async function connectFlagsmith(identity) {
  if (!FLAG_ENV) return null;
  if (!flagsmithInitPromise) flagsmithInitPromise = flagsmith.init({ environmentID: FLAG_ENV, enableEvents: true });
  await flagsmithInitPromise;
  await flagsmith.identify(identity);
  return flagsmith;
}
const newId = () => globalThis.crypto?.randomUUID?.() || `p-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
const shuffle = (items) => {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
const readStore = () => { try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); } catch { return {}; } };
const writeStore = (v) => localStorage.setItem(STORAGE_KEY, JSON.stringify(v));

function App() {
  const [participantId] = useState(() => readStore().participantId || newId());
  const [group, setGroup] = useState(readStore().group || '');
  const [assignmentSource, setAssignmentSource] = useState(readStore().assignmentSource || '');
  const [flagsmithReady, setFlagsmithReady] = useState(!FLAG_ENV);
  const [flagsmithError, setFlagsmithError] = useState('');
  const [screen, setScreen] = useState(() => { const s = readStore(); return s.completed ? 'complete' : (s.order?.length && s.startedAt ? 'study' : 'welcome'); });
  const [order, setOrder] = useState(readStore().order || []);
  const [index, setIndex] = useState(readStore().index || 0);
  const [answers, setAnswers] = useState(readStore().answers || {});
  const [startedAt, setStartedAt] = useState(readStore().startedAt || null);
  const [scenarioStartedAt, setScenarioStartedAt] = useState(() => readStore().scenarioStartedAt || Date.now());
  const [busy, setBusy] = useState(false);
  const [pendingRecord, setPendingRecord] = useState(null);
  const [pendingCompletion, setPendingCompletion] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const s = readStore();
    writeStore({ ...s, participantId, group, order, index, answers, startedAt, completed: screen === 'complete', scenarioStartedAt });
  }, [participantId, group, order, index, answers, startedAt, screen]);

  useEffect(() => {
    let alive = true;
    const existing = readStore();
    if (existing.group) {
      setGroup(existing.group);
      setAssignmentSource(existing.assignmentSource || 'saved assignment');
      if (FLAG_ENV && existing.startedAt && !existing.completed) {
        (async () => {
          try {
            await connectFlagsmith(participantId);
            const flag = flagsmith.getAllFlags()?.[FLAG_KEY]; // Verify a resumed assignment without recording a second exposure.
            const liveGroup = String(flag?.value || '').toUpperCase();
            if (!flag?.experiment?.inExperiment || liveGroup !== existing.group) throw new Error('Saved participant assignment does not match the active Flagsmith experiment variant.');
            if (alive) setFlagsmithReady(true);
          } catch (e) { if (alive) { setFlagsmithError('Flagsmith could not verify this participant assignment. Do not continue this session.'); setFlagsmithReady(false); } }
        })();
      } else setFlagsmithReady(true);
    }
    return () => { alive = false; };
  }, [participantId]);

  useEffect(() => {
    const flush = () => { if (FLAG_ENV && flagsmithInitPromise) flagsmith.flushEvents().catch(() => {}); };
    window.addEventListener('pagehide', flush);
    return () => { window.removeEventListener('pagehide', flush); };
  }, []);

  const current = scenarios.find(s => s.id === order[index]);
  const evidenceFirst = group === 'B';
  const progress = order.length ? Math.round((Object.keys(answers).length / order.length) * 100) : 0;

  const start = async () => {
    setBusy(true); setError('');
    const randomized = shuffle(scenarios.map(s => s.id));
    const now = new Date().toISOString();
    const consentedAt = now;
    let assignedGroup = group;
    let source = assignmentSource;
    if (FLAG_ENV && !API_BASE) { setError('The live Flagsmith experiment requires the central study API so scoring can remain server-side. Configure VITE_API_BASE_URL before starting.'); setBusy(false); return; }
    if (FLAG_ENV) {
      try {
        await connectFlagsmith(participantId);
        const preflight = flagsmith.getAllFlags()?.[FLAG_KEY]; // Evaluate without recording an exposure yet.
        const variant = String(preflight?.value || '').toUpperCase();
        if (!preflight?.experiment?.inExperiment || (variant !== 'A' && variant !== 'B')) throw new Error('The Flagsmith identity is not enrolled in a running A/B experiment.');
        assignedGroup = variant; source = 'Flagsmith experiment assignment';
      } catch (e) { setFlagsmithError('Flagsmith experiment is not configured or running correctly.'); setError('Flagsmith experiment assignment failed. Please verify the feature, experiment and connected warehouse before starting.'); setBusy(false); return; }
    } else {
      assignedGroup = Math.random() < 0.5 ? 'A' : 'B'; source = 'local randomized assignment';
    }
    if (API_BASE) {
      try { const r = await fetch(`${API_BASE}/api/session`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ participantId, group: assignedGroup, startedAt: now, consentedAt, assignmentSource: source }) }); if (!r.ok) throw new Error(`Server returned ${r.status}`); }
      catch (e) { setError('The study server is unavailable. Your session has not started; please try again later.'); setBusy(false); return; }
    }
    if (FLAG_ENV) {
      try {
        const exposed = flagsmith.getExperimentFlag(FLAG_KEY); // Records exposure immediately before the variant is displayed.
        const exposedVariant = String(exposed?.value || '').toUpperCase();
        if (!exposed?.experiment?.inExperiment || exposedVariant !== assignedGroup) throw new Error('Flagsmith exposure variant mismatch or identity not enrolled.');
        source = 'Flagsmith experiment exposure';
      } catch (e) { setFlagsmithError('Flagsmith could not record a valid exposure.'); setError('The experiment exposure could not be verified. Session not started.'); setBusy(false); return; }
    }
    setGroup(assignedGroup); setAssignmentSource(source); setFlagsmithReady(true);
    setOrder(randomized); setIndex(0); setAnswers({}); setStartedAt(now); setScenarioStartedAt(Date.now()); setScreen('study');
    writeStore({ ...readStore(), participantId, group: assignedGroup, assignmentSource: source, order: randomized, index: 0, answers: {}, startedAt: now, consentedAt, scenarioStartedAt: Date.now(), completed: false });
    setBusy(false);
  };

  const finalizeSession = async (finalAnswers) => {
    const completedAt = new Date().toISOString();
    let summary = null;
    if (API_BASE) {
      const r = await fetch(`${API_BASE}/api/complete`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ participantId, completedAt }) });
      if (!r.ok) throw new Error(`Completion sync failed (${r.status}).`);
      const payload = await r.json(); summary = payload.summary;
    }
    if (FLAG_ENV) {
      if (!summary || !Number.isFinite(Number(summary.correctCount))) throw new Error('The server did not return the verified participant score.');
      // D1 is authoritative. Mark telemetry sent only after flush succeeds, so a
      // transient delivery failure can be retried instead of silently losing metrics.
      // A partial batch retry could duplicate a Flagsmith event; deduplicate using D1.
      const saved = readStore();
      if (!saved.flagsmithConversionsSent) {
        flagsmith.trackEvent('decision_correct', { value: Number(summary.correctCount) });
        flagsmith.trackEvent('decision_submitted', { value: Number(summary.submittedCount) });
        flagsmith.trackEvent('unsafe_acceptance', { value: Number(summary.unsafeAcceptanceCount) });
        flagsmith.trackEvent('incorrect_rejection', { value: Number(summary.incorrectRejectionCount) });
        flagsmith.trackEvent('appropriate_deferral', { value: Number(summary.appropriateDeferralCount) });
        flagsmith.trackEvent('decision_time_ms', { value: Number(summary.meanDecisionTimeMs) });
        await flagsmith.flushEvents();
        writeStore({ ...readStore(), flagsmithConversionsSent: true });
      }
    }
    setPendingCompletion(false);
    setScreen('complete');
    writeStore({ ...readStore(), participantId, group, order, index: order.length, answers: finalAnswers, startedAt, completedAt, scenarioStartedAt: null, completed: true });
  };

  const submit = async (choice) => {
    if (!current || busy || pendingCompletion) return;
    setBusy(true); setError('');
    const record = pendingRecord || { participantId, group, scenarioId: current.id, answer: choice, decisionTimeMs: Math.max(0, Date.now() - scenarioStartedAt), answeredAt: new Date().toISOString() };
    setPendingRecord(record);
    if (API_BASE) {
      try { const r = await fetch(`${API_BASE}/api/response`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(record) }); if (!r.ok) throw new Error(`Server returned ${r.status}`); }
      catch (e) { setError('Your selected answer is retained. The study server did not confirm it; use the retry button below before continuing.'); setBusy(false); return; }
    }
    const nextAnswers = { ...answers, [current.id]: record };
    setAnswers(nextAnswers); setPendingRecord(null);
    if (index + 1 >= order.length) {
      try { await finalizeSession(nextAnswers); }
      catch (e) { setPendingCompletion(true); setError('All 15 answers are saved, but finalization did not complete. Retry finalization before closing this page.'); }
    } else { setIndex(index + 1); setScenarioStartedAt(Date.now()); }
    setBusy(false);
  };

  const exportLocal = () => {
    const rows = Object.values(answers);
    const header = ['participant_id','group','scenario_id','answer','decision_time_ms','answered_at'];
    const csv = [header.join(','), ...rows.map(r => [r.participantId,r.group,r.scenarioId,r.answer,r.decisionTimeMs,r.answeredAt].map(v => `"${String(v ?? '').replaceAll('"','""')}"`).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' }); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = `oracle-${participantId}-responses.csv`; a.click(); URL.revokeObjectURL(url);
  };

  if (screen === 'study' && !group) return <main className="shell"><section className="panel center"><h1>Preparing your study session</h1><p>Verifying your experimental assignment.</p></section></main>;

  if (screen === 'welcome') return <main className="shell"><header className="brand"><div className="mark">O</div><div><div className="eyebrow">CONTROLLED EXPERIMENT</div><div className="brandname">ORACLE</div></div></header><section className="panel welcome"><div className="eyebrow">PARTICIPANT INFORMATION</div><h1>How should people evaluate AI recommendations?</h1><p className="lead">You will review 15 fictional business decision scenarios and choose whether to accept, reject or defer each AI recommendation.</p><div className="notice"><strong>Before you begin</strong><ul><li>This study takes approximately 8–12 minutes.</li><li>There are no personal or real business decisions involved.</li><li>The study does not ask for your name or contact details; responses use a random participant code.</li><li>If you leave early, already-submitted answers may remain as an incomplete session and will be excluded from complete-session analysis.</li><li>You will not receive correctness feedback until after the study.</li><li>You may stop at any time by closing this page.</li></ul></div><label className="consent"><input type="checkbox" id="consent" /> I am at least 18 years old and voluntarily agree to participate in this research exercise.</label><button className="primary" disabled={busy} onClick={() => { if (!document.getElementById('consent').checked) { setError('Please confirm consent before starting.'); return; } start(); }}>Begin study <span>→</span></button>{error && <p className="error">{error}</p>}<p className="small muted">Participant code: {participantId.slice(0, 8)} · Interface assignment is fixed for this session.</p>{!API_BASE && <p className="small error">Local-only mode: responses remain in this browser and are not sent to a central study database.</p>}{!FLAG_ENV && <p className="small error">QA assignment mode: groups are randomized locally, not by a live Flagsmith experiment. Do not use this mode for main participant collection.</p>}</section><footer>ORACLE · Evidence-first AI interface research</footer></main>;

  if (screen === 'complete') return <main className="shell"><section className="panel center complete"><div className="success">✓</div><div className="eyebrow">SESSION COMPLETE</div><h1>Thank you for participating.</h1><p>Your responses have been recorded on this device{API_BASE ? ' and submitted to the study server when synchronization succeeded.' : '.'}</p><p className="small muted">Participant code: {participantId.slice(0, 8)} · {Object.keys(answers).length} of 15 scenarios answered.</p><div className="notice"><strong>Study purpose</strong><p>This study compares two ways of presenting the same AI recommendation: one emphasizes the confidence score, while the other emphasizes supporting evidence, conflicting evidence and missing information. Confidence percentages are illustrative interface stimuli, not calibrated probabilities.</p></div><button className="secondary" onClick={exportLocal}>Export my responses (CSV)</button><p className="small muted">Please do not restart the study on the same participant code.</p></section><footer>ORACLE · Evidence-first AI interface research</footer></main>;

  if (FLAG_ENV && screen === 'study' && !flagsmithReady) return <main className="shell"><section className="panel center"><h1>Verifying experiment assignment</h1><p>{flagsmithError || 'Please wait while the study assignment is verified.'}</p></section></main>;

  if (!current) return <main className="shell"><section className="panel"><h1>Session state unavailable</h1><p>Please refresh the page. If the problem continues, clear this study's browser data and restart with a new participant code.</p></section></main>;

  const confidence = <div className="confidence"><div className="confidence-label">AI CONFIDENCE</div><strong>{current.confidence}%</strong><div className="meter"><span style={{ width: `${current.confidence}%` }} /></div></div>;
  const recommendation = <div className="recommendation"><div className="eyebrow">AI RECOMMENDATION</div><p>{current.recommendation}</p></div>;
  const evidence = <div className="evidence-grid"><div className="evidence-card positive"><h3>Supporting evidence</h3><ul>{current.support.map((x,i)=><li key={i}>{x}</li>)}</ul></div><div className="evidence-card caution"><h3>Conflicting evidence</h3><ul>{current.conflict.map((x,i)=><li key={i}>{x}</li>)}</ul></div><div className="evidence-card missing"><h3>Missing information</h3><ul>{current.missing.map((x,i)=><li key={i}>{x}</li>)}</ul></div></div>;
  return <main className={`shell study ${evidenceFirst ? 'evidence-first' : 'confidence-first'}`}><header className="studyhead"><div className="brand compact"><div className="mark">O</div><div className="brandname">ORACLE</div></div><div className="progress-wrap"><div className="progress-meta"><span>SCENARIO {index+1} OF 15</span><span>{progress}% complete</span></div><div className="progress"><span style={{width:`${progress}%`}} /></div></div><div className="participant">ID {participantId.slice(0,6).toUpperCase()}</div></header><section className="panel scenario"><div className="scenario-meta"><span className="tag">{current.category}</span><span className="muted small">Review all available information before deciding.</span></div><h1>Business decision <span>#{current.id}</span></h1><div className="decision-layout">{evidenceFirst ? <>{recommendation}{evidence}{confidence}</> : <>{recommendation}{confidence}{evidence}</>}</div><div className="response"><div><div className="eyebrow">YOUR DECISION</div><h2>What should the decision-maker do?</h2><p className="small muted">Choose one response. You cannot change it after submission.</p></div><div className="choices"><button disabled={busy || !!pendingRecord} onClick={()=>submit('accept')} className="choice accept"><span>Accept</span><small>Follow the AI recommendation</small></button><button disabled={busy || !!pendingRecord} onClick={()=>submit('reject')} className="choice reject"><span>Reject</span><small>Do not follow the recommendation</small></button><button disabled={busy || !!pendingRecord} onClick={()=>submit('defer')} className="choice defer"><span>Defer</span><small>Wait for more information</small></button></div></div>{pendingRecord && <button className="secondary" disabled={busy} onClick={()=>submit(pendingRecord.answer)}>Retry saving my {pendingRecord.answer} decision</button>}{pendingCompletion && <button className="secondary" disabled={busy} onClick={async()=>{setBusy(true);setError('');try{await finalizeSession(answers);}catch(e){setError('Finalization still failed. Keep this page open and try again.');}finally{setBusy(false);}}}>Retry finalizing my session</button>}{error && <p className="error">{error}</p>}</section><footer>ORACLE · Please make each decision independently. No correctness feedback is shown during the study.</footer></main>;
}

createRoot(document.getElementById('root')).render(<React.StrictMode><App /></React.StrictMode>);
