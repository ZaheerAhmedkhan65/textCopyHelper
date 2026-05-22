// scripts/package.js
const fs = require('fs');
const path = require('path');
const archiver = require('archiver'); // You'll need to install this

// Create dist directory if it doesn't exist
const distDir = path.resolve(__dirname, '../dist');
const outputDir = path.resolve(__dirname, '../packages');
const manifestPath = path.join(distDir, 'manifest.json');

if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
}

// Read version from manifest
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
const version = manifest.version;
const outputZipPath = path.join(outputDir, `${version}.zip`);

// Create zip file
const output = fs.createWriteStream(outputZipPath);
const archive = archiver('zip', {
    zlib: { level: 9 } // Maximum compression
});

output.on('close', () => {
    console.log(`✅ Extension packaged: ${outputZipPath} (${archive.pointer()} bytes)`);
});

archive.on('error', (err) => {
    throw err;
});

archive.pipe(output);
archive.directory(distDir, false);
archive.finalize();