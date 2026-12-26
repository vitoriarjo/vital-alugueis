import { writeFileSync } from 'node:fs';
const env = process.env;
let config = null;
if (env.CONTEXT === 'production' && env.VITAL_ANALYTICS_ENABLED === 'true') {
  const token = (env.VITAL_POSTHOG_TOKEN || '').trim();
  const host = (env.VITAL_POSTHOG_HOST || '').trim().replace(/\/$/, '');
  if (!/^phc_[A-Za-z0-9_-]+$/.test(token) || !['https://us.i.posthog.com', 'https://eu.i.posthog.com'].includes(host)) {
    throw new Error('Configure the public PostHog project token and ingestion host in Netlify.');
  }
  config = { token, host };
}
writeFileSync(new URL('../js/analytics-config.js', import.meta.url),
  'window.VITAL_ANALYTICS_CONFIG = ' + JSON.stringify(config) + ';\n');
