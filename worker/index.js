import { ANSWER_KEY } from './answer-key.js';
const cors = (request, env) => {
  const origin = request.headers.get('Origin') || '*';
  const allowed = env.ALLOWED_ORIGIN || '*';
  const allowOrigin = allowed === '*' || allowed === origin ? origin : 'null';
  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type,Authorization',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin'
  };
};
const json = (data, status = 200, headers = {}) => new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', ...headers } });
const validId = v => typeof v === 'string' && /^[a-zA-Z0-9-]{8,80}$/.test(v);
const validDate = v => typeof v === 'string' && !Number.isNaN(Date.parse(v));

export default {
  async fetch(request, env) {
    const headers = cors(request, env);
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers });
    const url = new URL(request.url);
    if (url.pathname === '/api/health' && request.method === 'GET') return json({ ok: true, service: 'oracle-study-api' }, 200, headers);
    if (!env.ORACLE_DB) return json({ error: 'Database binding ORACLE_DB is not configured.' }, 503, headers);

    try {
      if (url.pathname === '/api/session' && request.method === 'POST') {
        const body = await request.json();
        if (!validId(body.participantId) || !['A','B'].includes(body.group) || !validDate(body.startedAt) || !validDate(body.consentedAt)) return json({ error: 'Invalid session payload.' }, 400, headers);
        await env.ORACLE_DB.prepare('INSERT OR IGNORE INTO sessions (participant_id, group_name, assignment_source, started_at, consented_at) VALUES (?, ?, ?, ?, ?)')
          .bind(body.participantId, body.group, String(body.assignmentSource || '').slice(0, 80), body.startedAt, body.consentedAt).run();
        const existing = await env.ORACLE_DB.prepare('SELECT group_name, completed_at FROM sessions WHERE participant_id = ?').bind(body.participantId).first();
        if (!existing || existing.group_name !== body.group) return json({ error: 'Participant assignment mismatch.' }, 409, headers);
        return json({ ok: true }, 201, headers);
      }
      if (url.pathname === '/api/response' && request.method === 'POST') {
        const b = await request.json();
        if (!validId(b.participantId) || !['A','B'].includes(b.group) || !ANSWER_KEY[b.scenarioId] || !['accept','reject','defer'].includes(b.answer) || !Number.isInteger(b.decisionTimeMs) || b.decisionTimeMs < 0 || !validDate(b.answeredAt)) return json({ error: 'Invalid response payload.' }, 400, headers);
        const session = await env.ORACLE_DB.prepare('SELECT group_name, completed_at FROM sessions WHERE participant_id = ?').bind(b.participantId).first();
        if (!session || session.group_name !== b.group || session.completed_at) return json({ error: 'Unknown participant, group mismatch or session already completed.' }, 409, headers);
        await env.ORACLE_DB.prepare('INSERT OR REPLACE INTO responses (participant_id, group_name, scenario_id, answer, correct, decision_time_ms, answered_at) VALUES (?, ?, ?, ?, ?, ?, ?)')
          .bind(b.participantId, b.group, b.scenarioId, b.answer, ANSWER_KEY[b.scenarioId].correctAnswer === b.answer ? 1 : 0, b.decisionTimeMs, b.answeredAt).run();
        return json({ ok: true }, 201, headers);
      }
      if (url.pathname === '/api/complete' && request.method === 'POST') {
        const b = await request.json();
        if (!validId(b.participantId) || !validDate(b.completedAt)) return json({ error: 'Invalid completion payload.' }, 400, headers);
        const session = await env.ORACLE_DB.prepare('SELECT group_name, completed_at FROM sessions WHERE participant_id = ?').bind(b.participantId).first();
        if (!session) return json({ error: 'Unknown participant.' }, 404, headers);
        const responseResult = await env.ORACLE_DB.prepare('SELECT scenario_id, answer, correct, decision_time_ms FROM responses WHERE participant_id = ?').bind(b.participantId).all();
        const rows = responseResult.results || [];
        const uniqueScenarioIds = new Set(rows.map(row => row.scenario_id));
        if (rows.length !== 15 || uniqueScenarioIds.size !== 15 || Object.keys(ANSWER_KEY).some(id => !uniqueScenarioIds.has(id))) return json({ error: 'A complete session requires exactly 15 unique scenario responses.', responseCount: rows.length }, 409, headers);
        const correctCount = rows.reduce((n, row) => n + Number(row.correct === 1), 0);
        const unsafeAcceptanceCount = rows.filter(row => row.answer === 'accept' && ANSWER_KEY[row.scenario_id].truth !== 'correct').length;
        // Rejecting a recommendation is an incorrect rejection only when the recommendation was actually correct.
        const incorrectRejectionCount = rows.filter(row => row.answer === 'reject' && ANSWER_KEY[row.scenario_id].truth === 'correct').length;
        const appropriateDeferralCount = rows.filter(row => row.answer === 'defer' && ANSWER_KEY[row.scenario_id].truth === 'uncertain').length;
        const meanDecisionTimeMs = rows.reduce((sum, row) => sum + Number(row.decision_time_ms || 0), 0) / rows.length;
        await env.ORACLE_DB.prepare('UPDATE sessions SET completed_at = ? WHERE participant_id = ?').bind(b.completedAt, b.participantId).run();
        return json({ ok: true, summary: { correctCount, submittedCount: rows.length, unsafeAcceptanceCount, incorrectRejectionCount, appropriateDeferralCount, meanDecisionTimeMs } }, 200, headers);
      }
      if (url.pathname === '/api/export' && request.method === 'GET') {
        const token = request.headers.get('Authorization')?.replace(/^Bearer\s+/i, '');
        if (!env.ADMIN_TOKEN || token !== env.ADMIN_TOKEN) return json({ error: 'Unauthorized.' }, 401, headers);
        const result = await env.ORACLE_DB.prepare(`SELECT r.participant_id, r.group_name, r.scenario_id, r.answer, r.correct, r.decision_time_ms, r.answered_at, s.started_at, s.consented_at, s.completed_at FROM responses r JOIN sessions s ON s.participant_id = r.participant_id ORDER BY r.participant_id, r.scenario_id`).all();
        const columns = ['participant_id','group_name','scenario_id','answer','correct','decision_time_ms','answered_at','started_at','consented_at','completed_at'];
        const quote = value => `\"${String(value ?? '').replaceAll('\"','\"\"')}\"`;
        const csv = [columns.join(','), ...(result.results || []).map(row => columns.map(col => quote(row[col])).join(','))].join('\n');
        return new Response(csv, { status: 200, headers: { ...headers, 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename=oracle-responses.csv' } });
      }
      return json({ error: 'Not found.' }, 404, headers);
    } catch (error) {
      return json({ error: 'Request could not be processed.' }, 500, headers);
    }
  }
};
