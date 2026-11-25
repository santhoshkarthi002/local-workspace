import { FFmpeg } from '@ffmpeg/ffmpeg';
import { toBlobURL } from '@ffmpeg/util';
import fs from 'fs';
import path from 'path';

async function testFFmpegNode() {
  console.log('Testing FFmpeg in Node with sample video...');
  const ffmpeg = new FFmpeg();

  ffmpeg.on('log', ({ message }) => {
    console.log('[WASM FFmpeg]:', message);
  });

  const corePath = path.resolve('node_modules/@ffmpeg/core/dist/esm');
  const coreURL = path.join(corePath, 'ffmpeg-core.js');
  const wasmURL = path.join(corePath, 'ffmpeg-core.wasm');

  // In Node, FFmpeg load needs file URL or Blob
  console.log('FFmpeg files exist:', fs.existsSync(coreURL), fs.existsSync(wasmURL));
}

testFFmpegNode();
