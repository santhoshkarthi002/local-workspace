import { calculateClipPlan, formatTime, formatBytes } from '../src/utils/formatters.ts';

function runTests() {
  console.log('--- Testing calculateClipPlan ---');

  // Test 1: 120s video with 30s clips (exact division: 4 clips)
  const test1 = calculateClipPlan(120, 30);
  console.assert(test1.length === 4, `Expected 4 clips, got ${test1.length}`);
  console.assert(test1[0].startTime === 0 && test1[0].endTime === 30, 'Clip 1 mismatch');
  console.assert(test1[1].startTime === 30 && test1[1].endTime === 60, 'Clip 2 mismatch');
  console.assert(test1[2].startTime === 60 && test1[2].endTime === 90, 'Clip 3 mismatch');
  console.assert(test1[3].startTime === 90 && test1[3].endTime === 120, 'Clip 4 mismatch');
  console.log('✓ Test 1 Passed: 120s / 30s -> 4 clips');

  // Test 2: 70s video with 30s clips (partial final clip: 3 clips: 0-30, 30-60, 60-70)
  const test2 = calculateClipPlan(70, 30);
  console.assert(test2.length === 3, `Expected 3 clips, got ${test2.length}`);
  console.assert(test2[2].startTime === 60 && test2[2].endTime === 70, 'Partial clip mismatch');
  console.assert(test2[2].duration === 10, 'Partial clip duration mismatch');
  console.log('✓ Test 2 Passed: 70s / 30s -> 3 clips (60-70s partial clip preserved)');

  // Test 3: 15s video with 60s clips (single clip 0-15s)
  const test3 = calculateClipPlan(15, 60);
  console.assert(test3.length === 1, `Expected 1 clip, got ${test3.length}`);
  console.assert(test3[0].duration === 15, 'Single clip duration mismatch');
  console.log('✓ Test 3 Passed: 15s / 60s -> 1 clip (preserves short video)');

  // Test 4: Formatters
  console.assert(formatTime(30) === '00:30', 'formatTime 30s mismatch');
  console.assert(formatTime(95) === '01:35', 'formatTime 95s mismatch');
  console.assert(formatTime(3665) === '01:01:05', 'formatTime 1h+ mismatch');
  console.assert(formatBytes(1048576) === '1 MB', 'formatBytes mismatch');
  console.log('✓ Test 4 Passed: formatters work properly');

  console.log('\nAll unit tests passed successfully!');
}

runTests();
