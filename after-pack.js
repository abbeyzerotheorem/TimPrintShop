// electron-builder skips editing the executable icon when
// signAndEditExecutable is false (the default here, because enabling it
// makes electron-builder download winCodeSign, whose archive extraction
// fails without symlink privilege on Windows). Embed the Tim Print Shop
// icon ourselves with the bundled rcedit binaries instead.
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

async function afterPack(context) {
  const platformName = context.electronPlatformName || (context.packager && context.packager.platform && (context.packager.platform.nodeName || context.packager.platform.name));
  if (platformName !== 'win32' && platformName !== 'windows') {
    return;
  }
  const appOutDir = context.appOutDir;
  const entries = fs.readdirSync(appOutDir).filter((f) => f.toLowerCase().endsWith('.exe'));
  if (!entries.length) {
    return;
  }
  let productName = '';
  try {
    productName = (context.packager.appInfo && (context.packager.appInfo.productFilename || context.packager.appInfo.productName)) || '';
  } catch { /* fall back to any exe below */ }
  const exeName = entries.find((f) => f.toLowerCase() === (productName + '.exe').toLowerCase()) || entries.sort()[0];
  const exePath = path.join(appOutDir, exeName);
  // context.arch: 0 = ia32, 1 = x64 (app-builder-lib Arch enum)
  const rceditName = context.arch === 0 ? 'rcedit-ia32.exe' : 'rcedit-x64.exe';
  const rceditPath = path.join(__dirname, 'tools', rceditName);
  const iconPath = path.join(__dirname, 'icon.ico');
  console.log(`afterPack: setting icon ${iconPath} on ${exePath} using ${rceditName}`);
  execFileSync(rceditPath, [exePath, '--set-icon', iconPath], { stdio: 'inherit' });
}

module.exports = afterPack;
module.exports.default = afterPack;
