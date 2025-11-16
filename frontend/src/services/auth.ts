import { API_URL } from './config'; // optional, or hardcode

export const checkLogin = async () => {
  try {
    const response = await fetch(`${API_URL}/api/protected`, {
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
    });

    if (!response.ok) return null; // not logged in

    const data = await response.json();
    return data; // { logged_in_as, status }
  } catch (err) {
    console.error('Login check failed', err);
    return null;
  }
};
