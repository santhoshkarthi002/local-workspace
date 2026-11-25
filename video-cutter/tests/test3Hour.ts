import { calculateClipPlan, formatTime } from '../src/utils/formatters.ts';

function test3HourVideo() {
  const threeHours = 3 * 3600; // 10,800 seconds
  console.log('Testing 3 hours =', threeHours, 'seconds -> formatted:', formatTime(threeHours));

  // 1. Full 3 hours with 30s clips
  const fullPlan = calculateClipPlan(threeHours, 30);
  console.assert(fullPlan.length === 360, `Expected 360 clips, got ${fullPlan.length}`);
  console.log(`✓ 3 hours / 30s produced ${fullPlan.length} clips`);
  console.log('  First clip:', fullPlan[0].formattedRange);
  console.log('  Last clip:', fullPlan[fullPlan.length - 1].formattedRange);

  // 2. Custom range: from 1 hour to 1h 10m
  const rangePlan = calculateClipPlan(threeHours, 30, 3600, 4200);
  console.assert(rangePlan.length === 20, `Expected 20 clips, got ${rangePlan.length}`);
  console.log(`✓ Custom range 01:00:00 - 01:10:00 produced ${rangePlan.length} clips:`, rangePlan[0].formattedRange, 'to', rangePlan[rangePlan.length - 1].formattedRange);

  // 3. Max clips limit: 5 clips
  const limitPlan = calculateClipPlan(threeHours, 30, 0, threeHours, 5);
  console.assert(limitPlan.length === 5, `Expected 5 clips, got ${limitPlan.length}`);
  console.log(`✓ Limit to 5 clips produced ${limitPlan.length} clips`);
}

test3HourVideo();
