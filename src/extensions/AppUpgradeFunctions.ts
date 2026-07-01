// react-native-device-info + semver are dependencies (see package.json). This user-owned code
// CALLS them; the extension contract is input -> output only (no navigation / app internals).
import { Linking } from 'react-native';
import DeviceInfo from 'react-native-device-info';
import semver from 'semver';

/**
 * AppUpgradeFunctions — force-app-upgrade handling.
 *
 * Matches the `forceUpgrade` extension declaration:
 *   checkForceUpgrade({ minVersion, latestVersion?, storeUrl? })
 *     -> { action, currentVersion, minVersion, latestVersion, storeUrl, message }  // `action` routes
 *   openStore({ storeUrl }) -> { opened }
 *
 * `minVersion`/`latestVersion`/`storeUrl` come from your backend or remote config; the function
 * reads the INSTALLED version from the binary and compares with semver. Registered in ./index.ts.
 */
export class AppUpgradeFunctions {
  /** Compare the installed version against the required minimum; `action` is the string routing field. */
  static checkForceUpgrade = async (input: {
    minVersion?: string;
    latestVersion?: string;
    storeUrl?: string;
  }): Promise<{
    action: string;
    currentVersion: string;
    minVersion: string;
    latestVersion: string;
    storeUrl: string;
    message: string;
  }> => {
    const currentVersion = DeviceInfo.getVersion(); // installed binary version, e.g. "1.4.2"
    const minVersion = input.minVersion ?? '0.0.0';
    const latestVersion = input.latestVersion ?? minVersion;
    const storeUrl = input.storeUrl ?? '';

    const comparable =
      !!semver.valid(currentVersion) && !!semver.valid(minVersion);
    const needsUpgrade = comparable && semver.lt(currentVersion, minVersion);

    return {
      action: needsUpgrade ? 'upgrade' : 'continue',
      currentVersion,
      minVersion,
      latestVersion,
      storeUrl,
      message: needsUpgrade
        ? `Version ${minVersion} or newer is required (you have ${currentVersion}). Please update to continue.`
        : 'You are on a supported version.',
    };
  };

  /** Open the app-store listing so the user can update. */
  static openStore = async (input: {
    storeUrl?: string;
  }): Promise<{ opened: boolean }> => {
    try {
      const url = input.storeUrl ?? '';
      if (!url) return { opened: false };
      await Linking.openURL(url);
      return { opened: true };
    } catch (e) {
      console.warn('[AppUpgradeFunctions] openStore failed', e);
      return { opened: false };
    }
  };
}
