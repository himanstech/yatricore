export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || 'https://yaatricore-backend.onrender.com'
).replace(/\/+$/, '');

export const USER_TOKEN_KEY = 'yc_user_token';
export const REMEMBER_EMAIL_KEY = 'yc_remember_email';

export function getUserToken() {
  if (typeof window === 'undefined') return null;
  try {
    return (
      window.localStorage.getItem(USER_TOKEN_KEY) ||
      window.sessionStorage.getItem(USER_TOKEN_KEY)
    );
  } catch {
    return null;
  }
}

export function setUserToken(token, remember = true) {
  if (typeof window === 'undefined') return;
  try {
    if (token) {
      if (remember) {
        window.localStorage.setItem(USER_TOKEN_KEY, token);
        window.sessionStorage.removeItem(USER_TOKEN_KEY);
      } else {
        window.sessionStorage.setItem(USER_TOKEN_KEY, token);
        window.localStorage.removeItem(USER_TOKEN_KEY);
      }
    } else {
      window.localStorage.removeItem(USER_TOKEN_KEY);
      window.sessionStorage.removeItem(USER_TOKEN_KEY);
    }
  } catch {}
}

export function buildQuery(params = {}) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') qs.set(k, String(v));
  });
  const str = qs.toString();
  return str ? `?${str}` : '';
}

export async function apiRequest(path, options = {}) {
  const { method = 'GET', body, token, isFormData = false, headers = {} } = options;
  const authToken = token !== undefined ? token : getUserToken();

  const reqHeaders = { ...headers };
  if (authToken) reqHeaders.Authorization = `Bearer ${authToken}`;
  if (!isFormData && body !== undefined && !reqHeaders['Content-Type']) {
    reqHeaders['Content-Type'] = 'application/json';
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    method,
    headers: reqHeaders,
    body: body === undefined ? undefined : isFormData ? body : JSON.stringify(body),
  });

  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = null;
  }

  if (!res.ok) {
    const err = new Error(json?.message || json?.error || `Request failed (${res.status})`);
    err.status = res.status;
    err.data = json;
    throw err;
  }

  return json;
}

/* ==========================================================================
   Customer Website API Endpoints
   ========================================================================== */

export const homeApi = {
  getHome: (city) => apiRequest(`/api/home${buildQuery(city ? { city } : {})}`, { token: null }),
  getMeta: () => apiRequest('/api/config/meta', { token: null }),
};

export const authApi = {
  register: (payload) =>
    apiRequest('/api/auth/register', { method: 'POST', body: payload, token: null }),
  login: (email, password) =>
    apiRequest('/api/auth/login', { method: 'POST', body: { email, password }, token: null }),
  me: () => apiRequest('/api/auth/me'),
  updateProfile: (payload, isFormData = false) =>
    apiRequest('/api/auth/profile', { method: 'PUT', body: payload, isFormData }),
  changePassword: (currentPassword, newPassword, confirmPassword) =>
    apiRequest('/api/auth/password', {
      method: 'PUT',
      body: { currentPassword, newPassword, confirmPassword },
    }),
  updateSettings: (payload) => apiRequest('/api/auth/settings', { method: 'PUT', body: payload }),
  forgotPassword: (email) =>
    apiRequest('/api/auth/forgot-password', { method: 'POST', body: { email }, token: null }),
  resetPassword: (email, otp, newPassword) =>
    apiRequest('/api/auth/reset-password', {
      method: 'POST',
      body: { email, otp, newPassword },
      token: null,
    }),
  getRecentSearches: () => apiRequest('/api/auth/recent-searches'),
  addRecentSearch: (term) =>
    apiRequest('/api/auth/recent-searches', { method: 'POST', body: { term } }),
  removeRecentSearch: (term) =>
    apiRequest(`/api/auth/recent-searches/${encodeURIComponent(term)}`, { method: 'DELETE' }),
  clearRecentSearches: () => apiRequest('/api/auth/recent-searches', { method: 'DELETE' }),
  deleteAccount: () => apiRequest('/api/auth/account', { method: 'DELETE' }),
};

export const eventsApi = {
  list: (params = {}) => apiRequest(`/api/events${buildQuery({ limit: 100, ...params })}`),
  get: (id) => apiRequest(`/api/events/${encodeURIComponent(id)}`),
};

export const bookingsApi = {
  calculatePrice: (payload) =>
    apiRequest('/api/bookings/calculate-price', { method: 'POST', body: payload, token: null }),
  create: (payload) => apiRequest('/api/bookings', { method: 'POST', body: payload }),
  my: (tab) => apiRequest(`/api/bookings/my${buildQuery(tab ? { tab } : {})}`),
  getRefundPreview: (bookingId) =>
    apiRequest(`/api/bookings/${encodeURIComponent(bookingId)}/refund-preview`),
  requestCancellation: ({ bookingId, reason, note }) =>
    apiRequest('/api/bookings/cancel-request', {
      method: 'POST',
      body: { bookingId, reason, note },
    }),
  withdrawCancellation: (bookingId) =>
    apiRequest(`/api/bookings/${encodeURIComponent(bookingId)}/cancel-request`, {
      method: 'DELETE',
    }),
};

export const paymentsApi = {
  getConfig: () => apiRequest('/api/payments/config', { token: null }),
  getRefundPolicy: () => apiRequest('/api/payments/refund-policy', { token: null }),
  createOrder: (payload) =>
    apiRequest('/api/payments/create-order', { method: 'POST', body: payload }),
  verifyPayment: (payload) =>
    apiRequest('/api/payments/verify', { method: 'POST', body: payload }),
};

export const blogsApi = {
  list: (params = {}) => apiRequest(`/api/blogs${buildQuery({ limit: 50, ...params })}`),
  get: (idOrSlug) => apiRequest(`/api/blogs/${encodeURIComponent(idOrSlug)}`),
};

export const faqsApi = {
  list: (tab) => apiRequest(`/api/faqs${buildQuery(tab ? { tab } : {})}`),
};

export const testimonialsApi = {
  list: (params = {}) => apiRequest(`/api/testimonials${buildQuery(params)}`),
};

export const leadsApi = {
  submit: (payload) =>
    apiRequest('/api/crm/leads', { method: 'POST', body: payload, token: null }),
};

export const supportApi = {
  create: (payload) => apiRequest('/api/support', { method: 'POST', body: payload }),
  my: () => apiRequest('/api/support/my'),
};

export const newsletterApi = {
  subscribe: (email, city) =>
    apiRequest('/api/newsletter/subscribe', {
      method: 'POST',
      body: { email, city },
      token: null,
    }),
  unsubscribe: (email) =>
    apiRequest('/api/newsletter/unsubscribe', { method: 'POST', body: { email }, token: null }),
};

export const notificationsApi = {
  logAdminEmail: (payload) =>
    apiRequest('/api/notifications/admin-email', { method: 'POST', body: payload, token: null }),
};
