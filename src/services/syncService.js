import NetInfo from '@react-native-community/netinfo';
import tableService from './tableService';

let unsubscribe = null;
let intervalId = null;
let isRunning = false;

const SYNC_INTERVAL_MS = 60 * 1000; // 60s

async function runOnce() {
  try {
    // push local queued changes first
    await tableService.pushLocalChanges();
    // fetch table list from server if available
    let tables = [];
    try {
      const res = await (await import('./api')).default.get('/tables');
      if (Array.isArray(res)) tables = res.map(t => t.name || t);
    } catch (e) {
      // ignore: backend may not expose /tables
    }

    // fallback: sync specific tables if no server list
    if (!tables.length) tables = ['users', 'timesheets'];

    for (const t of tables) {
      try {
        await tableService.pullTableToLocal(t);
      } catch (e) {
        console.warn('Failed pulling table', t, e);
      }
    }
  } catch (e) {
    console.warn('Sync runOnce failed', e);
  }
}

function start() {
  if (isRunning) return;
  isRunning = true;

  // run when network becomes available
  unsubscribe = NetInfo.addEventListener(state => {
    if (state.isConnected) {
      runOnce();
    }
  });

  // also run periodically while online
  intervalId = setInterval(async () => {
    const state = await NetInfo.fetch();
    if (state.isConnected) {
      await runOnce();
    }
  }, SYNC_INTERVAL_MS);
}

function stop() {
  if (!isRunning) return;
  isRunning = false;
  if (unsubscribe) unsubscribe();
  unsubscribe = null;
  if (intervalId) {
    clearInterval(intervalId);
    intervalId = null;
  }
}

export default { start, stop, runOnce };
