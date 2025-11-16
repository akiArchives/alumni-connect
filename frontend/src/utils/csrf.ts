/**
 * CSRF Token Utility
 * 
 * Flask-JWT-Extended sets CSRF tokens in cookies when JWT_COOKIE_CSRF_PROTECT is enabled.
 * The cookie names are:
 * - csrf_access_token (for access token)
 * - csrf_refresh_token (for refresh token)
 */

/**
 * Get a cookie value by name
 */
function getCookie(name: string): string | null {
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) {
    return parts.pop()?.split(';').shift() || null;
  }
  return null;
}

/**
 * Get the CSRF access token from cookies
 */
export function getCSRFToken(): string | null {
  return getCookie('csrf_access_token');
}

/**
 * Get the CSRF refresh token from cookies
 */
export function getCSRFRefreshToken(): string | null {
  return getCookie('csrf_refresh_token');
}

/**
 * Add CSRF token to request headers
 * This should be called for all state-changing requests (POST, PUT, PATCH, DELETE)
 */
export function addCSRFHeader(headers: HeadersInit = {}): HeadersInit {
  const csrfToken = getCSRFToken();
  
  if (csrfToken) {
    console.log('[CSRF] Adding CSRF token to request headers');
    return {
      ...headers,
      'X-CSRF-TOKEN': csrfToken,
    };
  }
  
  console.warn('[CSRF] No CSRF token found in cookies');
  return headers;
}

/**
 * Create headers with CSRF token for JSON requests
 */
export function createJSONHeadersWithCSRF(): HeadersInit {
  return addCSRFHeader({
    'Content-Type': 'application/json',
  });
}
