const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');

const tempDir = path.join(__dirname, 'temp_archive');

console.log('Preparing clean staging environment...');

// Clean previous temp folders if any exist
if (fs.existsSync(tempDir)) {
  fs.rmSync(tempDir, { recursive: true, force: true });
}
fs.mkdirSync(tempDir);

// Helper function to recursively copy files excluding node_modules, build caches, etc.
function copyDir(src, dest, excludeList = []) {
  fs.mkdirSync(dest, { recursive: true });
  const entries = fs.readdirSync(src, { withFileTypes: true });

  for (let entry of entries) {
    if (excludeList.includes(entry.name)) continue;

    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);

    if (entry.isDirectory()) {
      copyDir(srcPath, destPath, excludeList);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

try {
  // 1. Copy client source files (Excluding node_modules and Next.js build cache)
  console.log('Staging frontend client source files...');
  copyDir(
    path.join(__dirname, 'client'),
    path.join(tempDir, 'client'),
    ['node_modules', '.next', '.git', 'out', 'dist']
  );

  // 2. Copy server source files (Excluding node_modules and user uploads)
  console.log('Staging backend server source files...');
  copyDir(
    path.join(__dirname, 'server'),
    path.join(tempDir, 'server'),
    ['node_modules', 'uploads', '.git']
  );

  // 3. Copy root configurations
  console.log('Staging root configuration files...');
  fs.copyFileSync(path.join(__dirname, 'package.json'), path.join(tempDir, 'package.json'));
  fs.copyFileSync(path.join(__dirname, 'README.md'), path.join(tempDir, 'README.md'));

  // 4. Run PowerShell Compression command
  console.log('Compiling ZIP archive...');
  const zipCommand = `powershell.exe -Command "Compress-Archive -Path temp_archive\\* -DestinationPath modern_ecommerce_platform.zip -Force"`;

  exec(zipCommand, (error, stdout, stderr) => {
    // Clean up the temporary folder
    console.log('Cleaning up temporary files...');
    try {
      fs.rmSync(tempDir, { recursive: true, force: true });
    } catch (e) {
      console.error('Warning: Failed to clean staging directory:', e.message);
    }

    if (error) {
      console.error(`Compression Error: ${error.message}`);
      return;
    }
    console.log('\n=========================================================');
    console.log('SUCCESS: ZIP archive created in the workspace root directory:');
    console.log('modern_ecommerce_platform.zip');
    console.log('=========================================================\n');
  });

} catch (err) {
  console.error('Staging preparation failed:', err.message);
}
