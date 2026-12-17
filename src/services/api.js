const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ||
  "https://hhp-backend-production-l2iqny.laravel.cloud/api"
).replace(/\/$/, "");

export class ApiError extends Error {
  constructor(message, status, errors = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.errors = errors;
  }
}

async function request(path, { token, ...options } = {}) {
  // For FormData (file uploads) the browser sets the multipart Content-Type.
  const isForm = typeof FormData !== "undefined" && options.body instanceof FormData;
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      Accept: "application/json",
      ...(isForm ? {} : { "Content-Type": "application/json" }),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new ApiError(
      payload.message || "Request failed. Please try again.",
      response.status,
      payload.errors,
    );
  }

  return payload;
}

export const api = {
  establishSession: (token) => request("/auth/session", { method: "POST", token }),
  signUpForHealthcareAccess: (data) => request("/healthcare-access-user", {
    method: "POST",
    body: JSON.stringify(data),
  }),
  // Stop Type 2 Diabetes program signup: { first_name, last_name, email, country }.
  signUpForType2Diabetes: (data) => request("/stop-type2-diabetes-subscribers", {
    method: "POST",
    body: JSON.stringify(data),
  }),
  logout: (token) => request("/auth/logout", { method: "POST", token }),
  contact: (data) => request("/contact", { method: "POST", body: JSON.stringify(data) }),
  subscribeToNewsletter: (data) => request("/newsletter-subscriber", {
    method: "POST",
    body: JSON.stringify(data),
  }),
  applyForInternship: (data) => request("/intern-with-us", {
    method: "POST",
    body: JSON.stringify(data),
  }),
  applyToVolunteer: (data) => request("/volunteer-with-us", {
    method: "POST",
    body: JSON.stringify(data),
  }),

  // Community Voices. Contract: docs/community-voices-api.md
  submitStory: (data) => request("/stories", {
    method: "POST",
    body: JSON.stringify(data),
  }),
  getPublishedStories: (options) => request("/stories", options),

  // My Profile photo: multipart upload with field "photo"; returns { photo_url }.
  uploadProfilePhoto: (token, file) => {
    const body = new FormData();
    body.append("photo", file);
    return request("/profile/photo", { method: "POST", token, body });
  },

  // Admin endpoints. `token` is the signed-in user's Firebase ID token; the
  // backend decides whether that user is an admin (401/403 otherwise).
  admin: {
    listStories: (token) => request("/admin/stories", { token }),
    getStory: (token, id) => request(`/admin/stories/${encodeURIComponent(id)}`, { token }),
    approveStory: (token, id, details) => request(`/admin/stories/${encodeURIComponent(id)}/approve`, {
      method: "POST",
      token,
      body: JSON.stringify(details),
    }),
    rejectStory: (token, id) => request(`/admin/stories/${encodeURIComponent(id)}/reject`, {
      method: "POST",
      token,
    }),
  },
};
