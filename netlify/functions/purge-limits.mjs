// Runs every hour: deletes rate-limit salts and counters from earlier 12-hour periods,
// so no salted IP hash is kept for more than 24 hours.
import { purgeLimits } from '../lib/store.mjs';

export const config = { schedule: '@hourly' };

export default async () => {
  const n = await purgeLimits();
  console.log(`purge-limits: removed ${n}`);
};
