function getCookie(name: string): string | null {
  const match = document.cookie.match(new RegExp('(^| )' + name + '=([^;]+)'));
  return match ? decodeURIComponent(match[2]) : null;
}

export async function getUserAuth() {
    try {
        let res = await fetch("/api/protected",{
            method: "GET",
            credentials: "include",
        })

        if (res.status === 401) {
          const csrfRefresh = getCookie('csrf_refresh_token')

          let refreshRes = await fetch("/api/refreshCredentials", {
              method: "POST",
              credentials: "include",
              headers: {
                'X-CSRF-TOKEN': csrfRefresh || ''
              }
          })

          if(refreshRes.ok) {
            res = await fetch("/api/protected",{
                method: "GET",
                credentials: "include",
            })
          } else {
            throw new Error("Refreshing access token failed");
          }
          
        }
        const data = await res.json()
        return data

    } catch (err) {
        throw new Error("Error fetching protected route")
    }
}

export async function useLogout() {
    try {
      const csrfRefresh = getCookie('csrf_access_token')

      let res = await fetch("/api/logout", {
          method: "DELETE",
          credentials: "include",
          headers: {
                'X-CSRF-TOKEN': csrfRefresh || ''
              }
      });
      if (!res.ok) {
        throw new Error("Logout Failed")
      }
      const data: { msg?: string } = await res.json();
      return data;
      
    } catch (err) {
          throw new Error("Error fetching logout route")
    }
  }