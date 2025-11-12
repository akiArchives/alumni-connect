import { API_URL } from './config'; // optional, or hardcode

export const checkLogin = async () => {
  const response = await fetch(`${API_URL}/api/protected`, {
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include', // <-- sends cookies
  });

  if (!response.ok) return null;

  const data = await response.json();
  return data; // { logged_in_as, status }
};
