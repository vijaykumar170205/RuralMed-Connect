import localforage from 'localforage';
import api from './api';

const offlineStore = localforage.createInstance({
  name: 'RuralMed_OfflineDB',
  storeName: 'queued_requests',
  description: 'IndexedDB cache for offline medicine requests and drafts',
});

export const saveOfflineRequest = async (requestData) => {
  const requestId = 'OFFLINE-' + Date.now();
  const queueItem = {
    id: requestId,
    data: requestData,
    queuedAt: new Date().toISOString(),
    status: 'Queued locally – Not yet submitted',
  };

  await offlineStore.setItem(requestId, queueItem);
  return queueItem;
};

export const getQueuedRequests = async () => {
  const items = [];
  await offlineStore.iterate((value) => {
    items.push(value);
  });
  return items.sort((a, b) => new Date(b.queuedAt) - new Date(a.queuedAt));
};

export const syncOfflineRequests = async (onSyncedItem) => {
  const queued = await getQueuedRequests();
  if (queued.length === 0) return { syncedCount: 0, failedCount: 0 };

  let synced = 0;
  let failed = 0;

  for (const item of queued) {
    try {
      const res = await api.post('/medicine-requests', item.data);
      if (res.data.success) {
        await offlineStore.removeItem(item.id);
        synced++;
        if (onSyncedItem) onSyncedItem(item, res.data.data);
      }
    } catch (err) {
      console.warn(`Failed to sync offline request ${item.id}:`, err.message);
      failed++;
    }
  }

  return { syncedCount: synced, failedCount: failed };
};
