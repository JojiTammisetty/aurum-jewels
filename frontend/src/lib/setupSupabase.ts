import { authFetch } from '../context/AuthContext';

export const setupStorage = async () => {
  try {
    const res = await authFetch('/api/admin/setup-storage', { method: 'POST' });
    const data = await res.json();
    if (!data.success) {
      console.error('Storage setup failed:', data.message);
      return false;
    }
    return true;
  } catch (err) {
    console.error('Storage setup error:', err);
    return false;
  }
};
