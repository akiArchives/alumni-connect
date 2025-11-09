function getCookie(name: string): string | undefined {
  if (typeof document === "undefined") return undefined; // SSR-safe

  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) {
    return parts.pop()?.split(";").shift();
  }
  return undefined;
}


export async function RefreshToken () {
  const csrfRefresh = getCookie('csrf_refresh_token')
  try {
    let res = await fetch("/api/refresh", {
        method: "POST",
        credentials: "include",
        headers: {
        'X-CSRF-TOKEN': csrfRefresh || ''
              }
    })
    if (res.ok) {
      const data = await res.json()
      console.log(data);
    }
  } catch (err) {
    console.error("Token refresh failed:", err);
  }
};