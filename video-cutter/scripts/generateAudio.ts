import fs from 'fs';
import path from 'path';

function createWavBuffer(samples: Float32Array, sampleRate: number = 44100): Buffer {
  const numChannels = 2;
  const bytesPerSample = 2; // 16-bit PCM
  const blockAlign = numChannels * bytesPerSample;
  const byteRate = sampleRate * blockAlign;
  const dataSize = samples.length * bytesPerSample;
  const buffer = Buffer.alloc(44 + dataSize);

  // RIFF header
  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write('WAVE', 8);

  // fmt subchunk
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16); // Subchunk1Size (16 for PCM)
  buffer.writeUInt16LE(1, 20); // AudioFormat (1 for PCM)
  buffer.writeUInt16LE(numChannels, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(byteRate, 28);
  buffer.writeUInt16LE(blockAlign, 32);
  buffer.writeUInt16LE(16, 34); // BitsPerSample

  // data subchunk
  buffer.write('data', 36);
  buffer.writeUInt32LE(dataSize, 40);

  let offset = 44;
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    const intSample = s < 0 ? s * 0x8000 : s * 0x7FFF;
    buffer.writeInt16LE(Math.round(intSample), offset);
    offset += 2;
  }

  return buffer;
}

// 1. Lo-Fi Chill: Warm chords + soft beat (15s loop)
function generateLoFi(): Buffer {
  const sampleRate = 44100;
  const duration = 15;
  const totalSamples = sampleRate * duration * 2; // stereo
  const samples = new Float32Array(totalSamples);

  // Chord progression: Cmaj7 (261.6, 329.6, 392.0, 493.8) -> Am7 (220, 261.6, 329.6, 392.0) -> Dm7 -> G7
  const chords = [
    [261.63, 329.63, 392.00, 493.88], // Cmaj7
    [220.00, 261.63, 329.63, 392.00], // Am7
    [146.83, 174.61, 220.00, 261.63], // Dm7
    [196.00, 246.94, 293.66, 349.23], // G7
  ];
  const chordLen = duration / chords.length;

  for (let i = 0; i < sampleRate * duration; i++) {
    const t = i / sampleRate;
    const chordIdx = Math.min(chords.length - 1, Math.floor(t / chordLen));
    const chord = chords[chordIdx];
    const beatT = (t % 0.5) / 0.5; // 120 bpm eighths

    // Warm Rhodes piano tone (fundamental + slight harmonics with soft decay)
    let piano = 0;
    const chordProgress = (t % chordLen) / chordLen;
    const pianoEnv = Math.exp(-chordProgress * 2.5);
    for (const freq of chord) {
      piano += Math.sin(2 * Math.PI * freq * t) * 0.12;
      piano += Math.sin(2 * Math.PI * freq * 2 * t) * 0.04;
    }
    piano *= pianoEnv;

    // Soft lo-fi kick & snare
    let drum = 0;
    const barTime = t % 2.0; // 2 sec per bar
    if (barTime < 0.15) {
      // Kick at 0
      drum += Math.sin(2 * Math.PI * 65 * (1 - barTime * 4) * barTime) * Math.exp(-barTime * 18) * 0.35;
    }
    if (barTime > 1.0 && barTime < 1.15) {
      // Snare at 1.0s
      const snareT = barTime - 1.0;
      drum += (Math.random() * 2 - 1) * Math.exp(-snareT * 22) * 0.15;
    }

    // Gentle vinyl crackle
    const vinyl = (Math.random() < 0.003 ? (Math.random() * 2 - 1) * 0.04 : 0);

    const mono = (piano + drum + vinyl) * 0.8;
    // Stereo spread
    samples[i * 2] = mono * 0.95 + piano * 0.05;
    samples[i * 2 + 1] = mono * 0.95 - piano * 0.05;
  }

  return createWavBuffer(samples, sampleRate);
}

// 2. Upbeat Groove: Funky bass & synth bounce (12s loop)
function generateUpbeat(): Buffer {
  const sampleRate = 44100;
  const duration = 12;
  const totalSamples = sampleRate * duration * 2;
  const samples = new Float32Array(totalSamples);

  const bassNotes = [110.0, 110.0, 130.81, 146.83, 110.0, 164.81, 146.83, 123.47]; // Funky bass
  const noteDuration = 0.375; // 160 bpm groove

  for (let i = 0; i < sampleRate * duration; i++) {
    const t = i / sampleRate;
    const noteIdx = Math.floor(t / noteDuration) % bassNotes.length;
    const noteT = t % noteDuration;
    const freq = bassNotes[noteIdx];

    // Punchy bass synth (square + saw wave with filter sweep)
    const bassEnv = Math.exp(-noteT * 7.0);
    const bass = (Math.sin(2 * Math.PI * freq * t) * 0.3 + ((noteT * freq) % 1 - 0.5) * 0.15) * bassEnv;

    // Upbeat high hat and kick
    let beat = 0;
    const beatTime = t % 0.5; // Every beat
    if (beatTime < 0.1) {
      beat += Math.sin(2 * Math.PI * 80 * Math.exp(-beatTime * 30) * beatTime) * 0.35; // Kick
    }
    const hatTime = t % 0.25;
    if (hatTime < 0.04) {
      beat += (Math.random() * 2 - 1) * 0.12 * Math.exp(-hatTime * 80); // Hihat
    }

    // Melodic arpeggio chord
    const arpFreq = freq * 3;
    const arp = Math.sin(2 * Math.PI * arpFreq * t) * 0.08 * Math.exp(-(t % 0.125) * 15);

    const left = bass * 0.5 + beat * 0.5 + arp * 0.7;
    const right = bass * 0.5 + beat * 0.5 + arp * 0.3;

    samples[i * 2] = Math.max(-1, Math.min(1, left * 0.85));
    samples[i * 2 + 1] = Math.max(-1, Math.min(1, right * 0.85));
  }

  return createWavBuffer(samples, sampleRate);
}

// 3. Cinematic Ambient: Atmospheric swell & inspirational vibe (15s loop)
function generateCinematic(): Buffer {
  const sampleRate = 44100;
  const duration = 15;
  const totalSamples = sampleRate * duration * 2;
  const samples = new Float32Array(totalSamples);

  // Atmospheric frequencies in D minor
  const freqs = [146.83, 220.00, 261.63, 293.66, 349.23, 440.00];

  for (let i = 0; i < sampleRate * duration; i++) {
    const t = i / sampleRate;
    let pad = 0;

    for (let f = 0; f < freqs.length; f++) {
      const lfo = Math.sin(2 * Math.PI * 0.2 * t + f) * 0.5 + 0.5;
      pad += Math.sin(2 * Math.PI * freqs[f] * t) * (0.06 * lfo);
      // Subtle shimmer
      pad += Math.sin(2 * Math.PI * (freqs[f] * 2 + 1) * t) * 0.02 * lfo;
    }

    // Rhythmic pulse
    const pulse = Math.pow(Math.sin(2 * Math.PI * 1.0 * t), 4) * 0.08;
    const subBass = Math.sin(2 * Math.PI * 55 * t) * 0.18;

    const sound = (pad + pulse + subBass) * 0.9;
    samples[i * 2] = sound + pad * 0.05;
    samples[i * 2 + 1] = sound - pad * 0.05;
  }

  return createWavBuffer(samples, sampleRate);
}

const outDir = path.resolve('c:/workspace/local/local-workspace/video-cutter/public/audio');
fs.writeFileSync(path.join(outDir, 'lofi-chill.wav'), generateLoFi());
fs.writeFileSync(path.join(outDir, 'upbeat-groove.wav'), generateUpbeat());
fs.writeFileSync(path.join(outDir, 'cinematic-ambient.wav'), generateCinematic());

console.log('Successfully created audio presets in public/audio/');
