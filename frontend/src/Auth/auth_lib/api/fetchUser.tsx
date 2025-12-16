export async function fetchUser(
  refreshTokenFn: () => Promise<void>,
  retries = 0,
  maxRetries = 1
) {
  try {
    const res = await fetch("/api/protected", {
      method: "GET",
      credentials: "include",
    });
    const data = await res.json();

    if (!res.ok) {
      if (res.status === 401 && retries < maxRetries) {
        await refreshTokenFn();
        return fetchUser(refreshTokenFn, retries + 1, maxRetries);
      }
      throw data;
    }
    return {
      name: data.logged_in_as,
      status: data.status,
      is_admin: data.is_admin || false,
      first_name: data.first_name,
      last_name: data.last_name,
      email: data.email,
      id_num: data.id_num,
      year_grad: data.year_grad,
      program_code: data.program_code,
      date_created: data.date_created,
    };
  } catch (err) {
    console.error("Error fetching user:", err);
    return null;
  }
}
