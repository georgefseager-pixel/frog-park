// For the checks: puts a job somewhere. The number picks the place, and one in nine is an ordinary street. PLACE=baths (or street) makes it always that. Bosses never move
import { PLACES } from '../data/places.js';
export const where = (job, n) => { if (!job || ['last', 'beast'].includes(job.kind)) return job; const k = process.env.PLACE || [...Object.keys(PLACES), 'street'][n % 9], P = PLACES[k], D = P && Object.keys(P.in); return P ? { ...job, place: k, district: D[n % D.length] } : job; };
