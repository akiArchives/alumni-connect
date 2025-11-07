
function getCookie(name: string): string | undefined {
  if (typeof document === "undefined") return undefined; // SSR-safe

  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) {
    return parts.pop()?.split(";").shift();
  }
  return undefined;
}

export async function useLogout() {
     const csrfAccess = getCookie('csrf_access_token')
  try {

      let res = await fetch("/api/logout", {
          method: "DELETE",
          credentials: "include",
          headers: {
                'X-CSRF-TOKEN': csrfAccess || ''
              }
      });
      if (!res.ok) {
        console.error("Logout Failed")
      }
      const data = await res.json()
      console.log(data)
      
    } catch (err) {
        console.error("Logout failed:", err);
    }
  }