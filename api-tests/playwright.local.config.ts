// Same suite against Restful-Booker in Docker (docker compose -f perf/docker-compose.yml up -d).
process.env.API_BASE_URL ??= 'http://localhost:3001';
export { default } from './playwright.config';
