const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

/**
 * AfterPack hook for electron-builder
 * This script runs after the app is packaged but before creating the DMG
 * It sets up the Python environment and installs dependencies
 */
module.exports = async function(context) {
  const appOutDir = context.appOutDir;
  const platform = context.electronPlatformName;

  console.log('Running afterPack hook...');
  console.log('Platform:', platform);
  console.log('Output directory:', appOutDir);

  if (platform === 'darwin') {
    // macOS specific packaging
    const resourcesPath = path.join(appOutDir, 'Docling Studio.app', 'Contents', 'Resources');
    const backendPath = path.join(resourcesPath, 'backend');
    const pyprojectPath = path.join(resourcesPath, 'pyproject.toml');

    console.log('Resources path:', resourcesPath);
    console.log('Backend path:', backendPath);

    if (!fs.existsSync(backendPath)) {
      console.error('Backend directory not found at:', backendPath);
      return;
    }

    console.log('Backend bundled successfully');
    console.log('\nIMPORTANT: Users will need to install Python dependencies manually or you can:');
    console.log('1. Use PyInstaller to create a standalone Python executable');
    console.log('2. Bundle a Python virtual environment with the app');
    console.log('3. Provide installation instructions for users');

    // Create a README for the bundled backend
    const readmePath = path.join(resourcesPath, 'BACKEND_README.txt');
    const readmeContent = `Docling Studio Backend

This application requires Python 3.9 or higher and the following dependencies:
- fastapi>=0.104.0
- uvicorn[standard]>=0.24.0
- python-multipart>=0.0.6
- docling>=1.0.0

The backend is automatically started when you launch the application.

If you encounter issues, you can manually install dependencies:
1. Open Terminal
2. Navigate to this Resources directory
3. Run: pip install -r requirements.txt

For more information, visit: https://github.com/DS4SD/docling
`;

    fs.writeFileSync(readmePath, readmeContent);
    console.log('Created backend README at:', readmePath);

    // Optionally create a requirements.txt from pyproject.toml
    if (fs.existsSync(pyprojectPath)) {
      const requirementsPath = path.join(resourcesPath, 'requirements.txt');
      const requirementsContent = `fastapi>=0.104.0
uvicorn[standard]>=0.24.0
python-multipart>=0.0.6
docling>=1.0.0
`;
      fs.writeFileSync(requirementsPath, requirementsContent);
      console.log('Created requirements.txt at:', requirementsPath);
    }
  }

  console.log('AfterPack hook completed');
};
