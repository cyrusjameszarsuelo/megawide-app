import { openDatabase as namedOpenDatabase } from 'expo-sqlite';
import * as SQLiteNS from 'expo-sqlite';
import AsyncStorage from '@react-native-async-storage/async-storage';

let dbInstance = null;
let dbInstancePromise = null;

function openDB() {
  // Prefer synchronous openDatabase variants when available
  const openSync = SQLiteNS.openDatabaseSync || SQLiteNS.openDatabase || namedOpenDatabase;
  if (openSync) {
    if (!dbInstance) dbInstance = openSync('megawide.db');
    // if (dbInstance && typeof dbInstance === 'object') {
    //   try { console.log('expo-sqlite: opened DB (sync) keys=', Object.keys(dbInstance)); } catch (e) {}
    // }

    // If the sync-opened DB doesn't expose a transaction API, but an async opener exists,
    // attempt to open the async DB in background and use it when ready.
    const openAsync = SQLiteNS.openDatabaseAsync;
    if ((!dbInstance.transaction || typeof dbInstance.transaction !== 'function') && openAsync && !dbInstancePromise) {
      try {
        dbInstancePromise = openAsync('megawide.db').then((db) => {
          dbInstance = db;
          // try { console.log('expo-sqlite: upgraded DB (async) keys=', Object.keys(db || {})); } catch (e) {}
          return db;
        }).catch((e) => {
          // console.warn('expo-sqlite openDatabaseAsync failed during upgrade', e);
          dbInstancePromise = null;
          return null;
        });
      } catch (e) {
        // console.warn('expo-sqlite openDatabaseAsync threw during upgrade', e);
        dbInstancePromise = null;
      }
    }

    return dbInstance;
  }

  // Fallback to async opener if provided (openDatabaseAsync)
  const openAsync = SQLiteNS.openDatabaseAsync;
  if (openAsync) {
    if (!dbInstancePromise) {
      try {
        dbInstancePromise = openAsync('megawide.db').then((db) => {
          dbInstance = db;
          // try { console.log('expo-sqlite: opened DB (async) keys=', Object.keys(db || {})); } catch (e) {}
          return db;
        }).catch((e) => {
          console.warn('expo-sqlite openDatabaseAsync failed', e);
          dbInstancePromise = null;
          return null;
        });
      } catch (e) {
        console.warn('expo-sqlite openDatabaseAsync threw', e);
        dbInstancePromise = null;
      }
    }
    return dbInstance || null;
  }

  // console.warn('expo-sqlite openDatabase is not available. Ensure expo-sqlite is installed and you are running in a native environment.');
  // try {
  //   console.log('expo-sqlite module load diagnostic:', { namedOpenDatabase, keys: Object.keys(SQLiteNS || {}) });
  // } catch (e) {
  //   // ignore
  // }
  return null;
}

function executeSqlAsync(sql, params = []) {
  return (async () => {
    let db = openDB();
    if (!db && dbInstancePromise) {
      db = await dbInstancePromise;
    }
    if (!db) throw new Error('Database not available (openDatabase returned null)');

    // If the DB instance doesn't support WebSQL-style transactions, try modern APIs
    if (!db.transaction) {
      // check nativeDatabase wrapper if present
      const native = db.nativeDatabase || db._native || null;
      // if (native) {
      //   try { console.log('expo-sqlite: using nativeDatabase keys=', Object.keys(native)); } catch (e) {}
      // }

      // Try executeSqlAsync on db or native
      const execAsync = (typeof db.executeSqlAsync === 'function') ? db.executeSqlAsync.bind(db) : (native && typeof native.executeSqlAsync === 'function') ? native.executeSqlAsync.bind(native) : null;
      if (execAsync) {
        try {
          const res = await execAsync(sql, params);
          return res;
        } catch (e) {
          console.warn('expo-sqlite: executeSqlAsync failed', e);
          throw e;
        }
      }

      // Try exec on native then db
      const execFn = (native && typeof native.exec === 'function') ? native.exec.bind(native) : (typeof db.exec === 'function' ? db.exec.bind(db) : null);
      if (execFn) {
        try {
          const payload = [{ sql, args: params }];
          const results = await execFn(payload);
          return (results && results[0]) || results;
        } catch (e) {
          console.warn('expo-sqlite: exec fallback failed', e);
          throw e;
        }
      }

      // Try run on native
      const runFn = (native && typeof native.run === 'function') ? native.run.bind(native) : null;
      if (runFn) {
        try {
          const res = await runFn(sql, params);
          return res;
        } catch (e) {
          console.warn('expo-sqlite: run fallback failed', e);
          throw e;
        }
      }

      // No compatible API found
      throw new Error('Database instance does not support transaction or exec APIs');
    }

    return new Promise((resolve, reject) => {
      db.transaction(tx => {
        tx.executeSql(
          sql,
          params,
          (_tx, result) => resolve(result),
          (_tx, error) => {
            reject(error);
            return false;
          }
        );
      }, err => reject(err));
    });
  })();
}

export async function initDB() {
  try {
    openDB();
    // Create tables individually
    await executeSqlAsync(`CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY NOT NULL,
      name TEXT,
      email TEXT,
      updated_at INTEGER
    );`);

    await executeSqlAsync(`CREATE TABLE IF NOT EXISTS timesheets (
      id INTEGER PRIMARY KEY NOT NULL,
      user_id INTEGER,
      date TEXT,
      hours REAL,
      status TEXT,
      updated_at INTEGER
    );`);

    await executeSqlAsync(`CREATE TABLE IF NOT EXISTS sync_queue (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      table_name TEXT,
      action TEXT,
      payload TEXT,
      created_at INTEGER,
      processed INTEGER DEFAULT 0
    );`);

    // simple key-value cache for JSON resources (for offline reads)
    await executeSqlAsync(`CREATE TABLE IF NOT EXISTS cached_resources (
      key TEXT PRIMARY KEY NOT NULL,
      payload TEXT,
      updated_at INTEGER
    );`);
  } catch (err) {
    // console.warn('Failed to init DB', err);
  }
}

export async function runQuery(sql, params = []) {
  try {
    const res = await executeSqlAsync(sql, params);
    // For SELECT queries, return rows array
    if (res && res.rows) return res.rows._array;
    return res;
  } catch (err) {
    // If DB instance doesn't support required APIs, provide a minimal AsyncStorage
    // fallback for our `cached_resources` table so offline reads/writes still work.
    const msg = (err && err.message) || '';
    if (msg.includes('does not support') || msg.includes('Database not available')) {
      const normalized = sql.trim().toUpperCase();
      try {
        // SELECT payload, updated_at FROM cached_resources WHERE key = ?
        if (normalized.startsWith('SELECT') && normalized.includes('FROM CACHED_RESOURCES')) {
          const key = (params && params[0]) || null;
          if (!key) return [];
          const raw = await AsyncStorage.getItem(`cached_resources:${key}`);
          if (!raw) return [];
          return [{ payload: raw, updated_at: null }];
        }

        // INSERT OR REPLACE INTO cached_resources (key, payload, updated_at) VALUES (?, ?, ?);
        if (normalized.startsWith('INSERT') && normalized.includes('INTO CACHED_RESOURCES')) {
          const key = params && params[0];
          const payload = params && params[1];
          const updated = params && params[2];
          if (key) {
            await AsyncStorage.setItem(`cached_resources:${key}`, payload || '');
            return { rows: { _array: [] } };
          }
          return { rows: { _array: [] } };
        }

        // For CREATE TABLE or other queries, just noop when sqlite unavailable
        if (normalized.startsWith('CREATE') || normalized.startsWith('PRAGMA') || normalized.startsWith('DROP')) {
          return { rows: { _array: [] } };
        }
      } catch (asErr) {
        console.warn('AsyncStorage fallback failed', asErr);
        throw err;
      }
    }
    throw err;
  }
}

export async function addSyncQueueEntry(tableName, action, payload) {
  const now = Date.now();
  try {
    // Prefer runQuery which has AsyncStorage fallback for environments without full sqlite API
    await runQuery(`INSERT INTO sync_queue (table_name, action, payload, created_at, processed) VALUES (?, ?, ?, ?, 0);`, [tableName, action, JSON.stringify(payload), now]);
  } catch (err) {
    // As a last resort, fall back to AsyncStorage-backed queue
    try {
      const key = 'sync_queue_fallback';
      const raw = await AsyncStorage.getItem(key);
      const list = raw ? JSON.parse(raw) : [];
      list.push({ id: `fallback_${now}_${Math.floor(Math.random()*10000)}`, table_name: tableName, action, payload, created_at: now, processed: 0 });
      await AsyncStorage.setItem(key, JSON.stringify(list));
    } catch (asErr) {
      // give up
      console.warn('addSyncQueueEntry fallback failed', err, asErr);
      throw err;
    }
  }
}

export async function fetchPendingSyncEntries(limit = 50) {
  const rows = await runQuery(`SELECT * FROM sync_queue WHERE processed = 0 ORDER BY created_at ASC LIMIT ?;`, [limit]);
  return rows || [];
}

export async function markSyncEntryProcessed(id) {
  await executeSqlAsync(`UPDATE sync_queue SET processed = 1 WHERE id = ?;`, [id]);
}

export function getDB() {
  return openDB();
}

export default {
  initDB,
  runQuery,
  getDB,
  addSyncQueueEntry,
  fetchPendingSyncEntries,
  markSyncEntryProcessed,
};
