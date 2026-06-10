import api from './api';

export async function getUserProfile(email) {
  const encoded = encodeURIComponent(String(email || '').trim());
  if (!encoded) throw new Error('Email is required');
  const res = await api.get(`/api/user-profile/${encoded}`);
  // api.get already returns parsed JSON; normalize common response wrappers
  if (res && typeof res === 'object') {
    if (res.data != null) return res.data;
    if (res.user != null) return res.user;
    if (res.profile != null) return res.profile;
  }
  return res;
}

export default { getUserProfile };
