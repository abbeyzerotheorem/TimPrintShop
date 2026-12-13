// No-op code signing for local unsigned builds.
// electron-builder resolves this custom signer instead of its internal
// signer, so it never downloads winCodeSign (whose extraction requires
// symlink privilege on Windows). Because that download is avoided via
// signAndEditExecutable: false, the app icon is embedded afterwards by
// after-pack.js using the bundled rcedit binaries in tools/.
async function sign() {
  return true;
}
module.exports = sign;
module.exports.sign = sign;
module.exports.default = sign;
