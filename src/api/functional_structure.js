import api from '../services/api';

export async function getFunctionalStructure() {
  return api.get('/api/function-positions/nested');
}

export async function getFunctionById(id) {
  if (id == null) throw new Error('id required');
  return api.get(`/api/functions/${id}`);
}

export async function getSubfunctionById(id) {
  if (id == null) throw new Error('id required');
  return api.get(`/api/subfunctions/${id}`);
}

export async function getDescription(id) {
  if (id == null) throw new Error('id required');
  return api.get(`/api/description/${id}`);
}

export async function manageFunction(payload) {
  // payload follows the web contract: { functionId, function, subfunctions: [...] }
  return api.post('/api/manage-function', payload);
}

export async function deleteFunction(payload) {
  // payload: { type: 'function'|'subfunction', id }
  return api.post('/api/delete-function', payload);
}

export async function reorderFunctions(ordered_ids) {
  return api.post('/api/reorder-functions', { ordered_ids });
}

export async function reorderSubfunctions(parent_id, ordered_ids) {
  return api.post('/api/reorder-subfunctions', { parent_id, ordered_ids });
}

export async function reorderDescriptions(parent_id, ordered_ids) {
  return api.post('/api/reorder-descriptions', { parent_id, ordered_ids });
}

export async function manageDescription(payload) {
  return api.post('/api/manage-description', payload);
}

export default {
  getFunctionalStructure,
  getFunctionById,
  getSubfunctionById,
  manageFunction,
  deleteFunction,
  reorderFunctions,
  reorderSubfunctions,
  reorderDescriptions,
  manageDescription,
};
