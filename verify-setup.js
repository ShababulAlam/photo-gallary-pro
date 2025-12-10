/**
 * Setup Verification Script
 * Run with: node verify-setup.js
 *
 * Checks that all required files and dependencies are in place
 */

const fs = require('fs');
const path = require('path');

const REQUIRED_FILES = [
  // Config files
  'package.json',
  'next.config.js',
  'tsconfig.json',
  'tailwind.config.js',
  'postcss.config.js',
  '.eslintrc.json',
  '.gitignore',

  // App structure
  'app/layout.tsx',
  'app/page.tsx',
  'app/globals.css',
  'app/photo/[id]/page.tsx',

  // Components
  'components/PhotoGrid.tsx',
  'components/PhotoCard.tsx',
  'components/SearchBar.tsx',
  'components/Loader.tsx',
  'components/ErrorBoundary.tsx',

  // Lib
  'lib/api.ts',
  'lib/utils.ts',

  // Store
  'store/useGalleryStore.ts',

  // Types
  'types/photo.ts',

  // Documentation
  'README.md',
  'QUICKSTART.md',
  'CACHING_STRATEGY.md',
  'INTERVIEW_GUIDE.md',
  'PROJECT_SUMMARY.md',
  'ARCHITECTURE.md',
];

const REQUIRED_DEPENDENCIES = [
  'next',
  'react',
  'react-dom',
  'zustand',
];

const REQUIRED_DEV_DEPENDENCIES = [
  '@types/node',
  '@types/react',
  '@types/react-dom',
  'typescript',
  'tailwindcss',
  'autoprefixer',
  'postcss',
];

function checkFile(filePath) {
  const fullPath = path.join(__dirname, filePath);
  return fs.existsSync(fullPath);
}

function checkDependencies(packageJson, deps, type) {
  const missing = [];
  const depObj = type === 'dev' ? packageJson.devDependencies : packageJson.dependencies;

  deps.forEach(dep => {
    if (!depObj || !depObj[dep]) {
      missing.push(dep);
    }
  });

  return missing;
}

function main() {
  console.log('🔍 Photo Gallery Pro - Setup Verification\n');
  console.log('='.repeat(60));

  let hasErrors = false;

  // Check files
  console.log('\n📁 Checking required files...\n');
  const missingFiles = [];

  REQUIRED_FILES.forEach(file => {
    const exists = checkFile(file);
    if (exists) {
      console.log(`  ✅ ${file}`);
    } else {
      console.log(`  ❌ ${file} (MISSING)`);
      missingFiles.push(file);
      hasErrors = true;
    }
  });

  // Check package.json
  console.log('\n📦 Checking dependencies...\n');
  let packageJson;
  try {
    packageJson = JSON.parse(fs.readFileSync(path.join(__dirname, 'package.json'), 'utf8'));
  } catch (error) {
    console.log('  ❌ package.json not found or invalid');
    hasErrors = true;
    return;
  }

  const missingDeps = checkDependencies(packageJson, REQUIRED_DEPENDENCIES, 'prod');
  const missingDevDeps = checkDependencies(packageJson, REQUIRED_DEV_DEPENDENCIES, 'dev');

  if (missingDeps.length === 0) {
    console.log('  ✅ All production dependencies present');
  } else {
    console.log(`  ❌ Missing dependencies: ${missingDeps.join(', ')}`);
    hasErrors = true;
  }

  if (missingDevDeps.length === 0) {
    console.log('  ✅ All dev dependencies present');
  } else {
    console.log(`  ❌ Missing dev dependencies: ${missingDevDeps.join(', ')}`);
    hasErrors = true;
  }

  // Check node_modules
  console.log('\n🔧 Checking installation...\n');
  const nodeModulesExists = fs.existsSync(path.join(__dirname, 'node_modules'));

  if (nodeModulesExists) {
    console.log('  ✅ node_modules directory exists');
  } else {
    console.log('  ⚠️  node_modules not found - run "npm install"');
  }

  // Summary
  console.log('\n' + '='.repeat(60));

  if (hasErrors) {
    console.log('\n❌ VERIFICATION FAILED\n');
    console.log('Missing files or dependencies detected.');
    console.log('Please review the errors above and fix them.\n');
    process.exit(1);
  } else {
    console.log('\n✅ VERIFICATION PASSED\n');
    console.log('All required files and dependencies are in place!');

    if (!nodeModulesExists) {
      console.log('\nNext step: Run "npm install" to install dependencies\n');
    } else {
      console.log('\nYou\'re ready to go! Run "npm run dev" to start the dev server\n');
    }
  }
}

main();
