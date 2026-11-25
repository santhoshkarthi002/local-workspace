// Test argument formatting and options
function testArgs() {
  const ssStr = '30.000';
  const durStr = '30.000';
  const inputName = 'in.mp4';
  const outputName = 'out.mp4';

  // Option 1: Clean stream copy without -movflags +faststart and without -avoid_negative_ts
  const streamCopyArgs = [
    '-ss', ssStr,
    '-i', inputName,
    '-t', durStr,
    '-c', 'copy',
    outputName
  ];
  console.log('Stream Copy Args:', streamCopyArgs.join(' '));

  // Option 2: Ultrafast Re-encode
  const reencodeArgs = [
    '-ss', ssStr,
    '-i', inputName,
    '-t', durStr,
    '-c:v', 'libx264',
    '-preset', 'ultrafast',
    '-crf', '24',
    '-c:a', 'aac',
    '-b:a', '128k',
    outputName
  ];
  console.log('Re-encode Args:', reencodeArgs.join(' '));

  console.assert(!streamCopyArgs.includes('-to'), 'Must not have -to');
  console.assert(!reencodeArgs.includes('-to'), 'Must not have -to');
  console.log('✓ Verified argument shapes');
}

testArgs();
