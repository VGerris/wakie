/**
 * Config plugin: clamp pod deployment targets below MIN_TARGET up to MIN_TARGET.
 *
 * Xcode 27 refuses to build targets with IPHONEOS_DEPLOYMENT_TARGET < 15.0.
 * Some podspecs (e.g. @react-native-async-storage/async-storage 2.2.0, floor
 * 13.4) leak that old floor into their resource-bundle subtargets. Injects a
 * loop into the Podfile's post_install hook so `pod install` fixes them, and
 * the fix survives `expo prebuild --clean`.
 */
const { withPodfile } = require('expo/config-plugins');

const MARKER = '[withPodDeploymentTargetClamp]';
const MIN_TARGET = 15.0;

// Pure transform, exported for testing.
function applyClamp(contents) {
  if (typeof contents !== 'string' || contents.includes(MARKER)) {
    return contents;
  }
  // Anchor on the react_native_post_install(...) call and insert the loop
  // just before the end of the post_install block it sits in.
  const anchor =
    /(react_native_post_install\([\s\S]*?\n\s*\))(\n\s*end)/;
  if (!anchor.test(contents)) {
    console.warn(
      `[withPodDeploymentTargetClamp] Could not find post_install anchor; ` +
        `skipping. Podfile may need the clamp manually.`
    );
    return contents;
  }
  const clamp = `
    # ${MARKER} Xcode 27 requires deployment targets >= ${MIN_TARGET};
    # some podspecs leak an older floor into resource-bundle subtargets.
    installer.pods_project.targets.each do |target|
      target.build_configurations.each do |config|
        dt = config.build_settings['IPHONEOS_DEPLOYMENT_TARGET']
        if dt && dt.to_f < ${MIN_TARGET}
          config.build_settings['IPHONEOS_DEPLOYMENT_TARGET'] = '${MIN_TARGET.toFixed(1)}'
        end
      end
    end
`;
  return contents.replace(anchor, `$1${clamp}$2`);
}

module.exports = function withPodDeploymentTargetClamp(config) {
  return withPodfile(config, (cfg) => {
    cfg.modResults = applyClamp(cfg.modResults);
    return cfg;
  });
};

module.exports.applyClamp = applyClamp;
