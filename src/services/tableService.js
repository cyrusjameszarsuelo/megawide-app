import { runQuery, fetchPendingSyncEntries, markSyncEntryProcessed } from './db';
import api from './api';

// Simple table sync scaffolding. Assumes backend endpoints:
// GET  /tables -> [{ name, updated_at }]
// GET  /tables/:name/rows -> [{...}]
// POST /tables/:name/rows -> create row

export async function pullTableToLocal(tableName) {
  // fetch rows from server and upsert into local DB
  const rows = await api.get(`/tables/${encodeURIComponent(tableName)}/rows`);
  if (!Array.isArray(rows)) return;

  // naive upsert: caller should adapt to actual schema
  const now = Date.now();
  for (const r of rows) {
    // example: assumes `id` exists
    const keys = Object.keys(r).filter(k => k !== 'id');
    const placeholders = keys.map(() => '?').join(', ');
    const cols = keys.join(', ');
    const values = keys.map(k => r[k]);
    const sql = `INSERT OR REPLACE INTO ${tableName} (id, ${cols}, updated_at) VALUES (?, ${placeholders}, ?);`;
    try {
      await runQuery(sql, [r.id, ...values, now]);
    } catch (e) {
      console.warn('Upsert failed for', tableName, e);
    }
  }
}

export async function pushLocalChanges() {
  // Read pending sync entries and push to server
  const entries = await fetchPendingSyncEntries(100);
  for (const e of entries) {
    try {
      const payload = JSON.parse(e.payload || '{}');
      // special-case client-defined queued actions
      if (e.table_name === 'reorder_functions' && (e.action === 'reorder' || e.action === 'reorder_functions')) {
        // payload expected: { ordered_ids: [...] }
        await api.post('/api/reorder-functions', payload);
      } else if (e.table_name === 'reorder_subfunctions' || e.table_name === 'reorder_subfunctions' && e.action === 'reorder') {
        // payload expected: { parent_id, ordered_ids }
        await api.post('/api/reorder-subfunctions', payload);
      } else if (e.table_name === 'reorder_descriptions' || e.table_name === 'reorder_descriptions' && e.action === 'reorder') {
        await api.post('/api/reorder-descriptions', payload);
      } else {
        // default routing: POST to /tables/:name/rows with action in body
        await api.post(`/tables/${encodeURIComponent(e.table_name)}/rows`, { action: e.action, data: payload });
      }
      await markSyncEntryProcessed(e.id);
    } catch (err) {
      console.warn('Failed to push sync entry', e.id, err);
      // don't mark processed so it can retry later
    }
  }
}

export default { pullTableToLocal, pushLocalChanges };
