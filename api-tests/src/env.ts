export const env = {
  get baseUrl() {
    return process.env.API_BASE_URL ?? 'https://restful-booker.herokuapp.com';
  },
  get username() {
    return process.env.API_USERNAME ?? 'admin';
  },
  get password() {
    return process.env.API_PASSWORD ?? 'password123';
  },
  /** True only for a copy we run ourselves. Security probes must never run against the public site. */
  get isLocal() {
    return ['localhost', '127.0.0.1'].includes(new URL(this.baseUrl).hostname);
  },
};
