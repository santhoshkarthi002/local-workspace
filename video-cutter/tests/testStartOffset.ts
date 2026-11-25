import assert from 'node:assert';
import { calculateClipPlan } from '../src/utils/formatters.ts';

const videoDuration = 3 * 3600 + 65; // 03:01:05 = 10,865 seconds

// 1. Start after 1 hour (3600s), 30s clips, limit 5 clips
const after1Hour = calculateClipPlan(videoDuration, 30, 3600, undefined, 5);
console.log('--- Clips starting after 1 hour ---');
after1Hour.forEach((c) => console.log(`Clip ${c.index}: ${c.formattedRange}`));
assert.strictEqual(after1Hour[0].startTime, 3600);
assert.strictEqual(after1Hour[0].formattedRange, '01:00:00 – 01:00:30');
assert.strictEqual(after1Hour[0].index, 121); // Starts at 121, not 1!
assert.strictEqual(after1Hour[4].index, 125);
assert.strictEqual(after1Hour.length, 5);

// 2. Start after 2 hours (7200s), 30s clips, for 15 minutes (7200 to 8100)
const after2Hours = calculateClipPlan(videoDuration, 30, 7200, 8100);
console.log('--- Clips starting after 2 hours for 15 mins ---');
after2Hours.forEach((c) => console.log(`Clip ${c.index}: ${c.formattedRange}`));
assert.strictEqual(after2Hours[0].startTime, 7200);
assert.strictEqual(after2Hours[0].formattedRange, '02:00:00 – 02:00:30');
assert.strictEqual(after2Hours[0].index, 241); // Starts at 241 for hour 2!
assert.strictEqual(after2Hours[29].index, 270);
assert.strictEqual(after2Hours[after2Hours.length - 1].endTime, 8100);
assert.strictEqual(after2Hours.length, 30); // 15 mins / 30s = 30 clips

// 3. Custom start part number override
const customNumbered = calculateClipPlan(videoDuration, 30, 3600, 3900, undefined, 500);
assert.strictEqual(customNumbered[0].index, 500);
assert.strictEqual(customNumbered[1].index, 501);

console.log('All start offset and continuous numbering tests passed successfully!');
