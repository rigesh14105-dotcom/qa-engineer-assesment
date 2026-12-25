/** Demo login, shown publicly on the practice site. Real credentials would come from CI secrets. */
export const admin = {
  username: process.env.WEB_ADMIN_USER ?? 'admin',
  password: process.env.WEB_ADMIN_PASSWORD ?? 'password',
};
