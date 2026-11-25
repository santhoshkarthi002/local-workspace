import JSZip from 'jszip';

async function testZipStructure() {
  console.log('--- Testing JSZip folder hierarchy ---');
  const zip = new JSZip();

  const mockClips = [
    { originalVideoName: 'Vacation Trip.mp4', name: 'Vacation_Trip_Part-01.mp4', content: 'clip1' },
    { originalVideoName: 'Vacation Trip.mp4', name: 'Vacation_Trip_Part-02.mp4', content: 'clip2' },
    { originalVideoName: 'Gym Workout.mov', name: 'Gym_Workout_Part-01.mp4', content: 'clip3' },
  ];

  const sanitizeName = (name: string) => {
    return name.replace(/\.[^/.]+$/, '').trim().replace(/[/\\?%*:|"<>]/g, '_');
  };

  for (const clip of mockClips) {
    const folderName = sanitizeName(clip.originalVideoName);
    const folder = zip.folder(folderName) || zip;
    folder.file(clip.name, clip.content);
  }

  const generatedZip = await zip.generateAsync({ type: 'nodebuffer' });
  console.assert(generatedZip.length > 0, 'Zip buffer is empty');

  // Load zip back to verify internal directory structure
  const loadedZip = await JSZip.loadAsync(generatedZip);
  const files = Object.keys(loadedZip.files);
  console.log('Generated Zip Files:', files);

  console.assert(files.includes('Vacation Trip/Vacation_Trip_Part-01.mp4'), 'Missing clip 1 in folder');
  console.assert(files.includes('Vacation Trip/Vacation_Trip_Part-02.mp4'), 'Missing clip 2 in folder');
  console.assert(files.includes('Gym Workout/Gym_Workout_Part-01.mp4'), 'Missing clip 3 in folder');

  console.log('✓ JSZip subfolder structure verified successfully!');
}

testZipStructure();
