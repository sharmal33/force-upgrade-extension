# force-upgrade-extension

A **user custom extension** for App Studio that implements **force-app-upgrade** handling: it
compares the installed app version (via `react-native-device-info`) against a minimum version
supplied by your backend / remote config (compared with `semver`) and tells the app whether to
force an upgrade.

The App Studio custom-extension flow pulls this repo, overlays the generated app on top, keeps
`src/extensions/`, merges `package.json` dependencies, and pushes a review branch.

## Contents

| Path | Purpose |
| --- | --- |
| `src/extensions/AppUpgradeFunctions.ts` | Version check + open-store, calling `react-native-device-info` / `semver`. |
| `src/extensions/index.ts` | `CustomFunctionRegistry` + `executeCustomFunction` the app resolves at runtime. |
| `package.json` | Declares `react-native-device-info` + `semver` (merged into the app). |

## Functions

| Function | Input | Output | Notes |
| --- | --- | --- | --- |
| `AppUpgradeFunctions.checkForceUpgrade` | `{ minVersion, latestVersion?, storeUrl? }` | `{ action, currentVersion, minVersion, latestVersion, storeUrl, message }` | `action` is `'upgrade'` / `'continue'` — the **string routing field**. |
| `AppUpgradeFunctions.openStore` | `{ storeUrl }` | `{ opened }` | Opens the store listing via `Linking`. |

`action` is a string because response-based routing matches string branch cases
(`${$ext.forceUpgrade.checkForceUpgrade.action = 'upgrade'}`) — a boolean would never match `case 'upgrade'`.

`minVersion` / `latestVersion` / `storeUrl` are **inputs** — feed them from your backend or remote
config so the required version can change without an app release. The function only reads the
installed version from the binary.

## Declaring it in the app definition

```ts
const forceUpgrade = app.useExtension({
  name: "forceUpgrade",
  functions: [
    {
      name: "checkForceUpgrade",
      input: { minVersion: "string", latestVersion: "string", storeUrl: "string" },
      output: {
        action: "string", currentVersion: "string", minVersion: "string",
        latestVersion: "string", storeUrl: "string", message: "string",
      },
    },
    { name: "openStore", input: { storeUrl: "string" }, output: { opened: "boolean" } },
  ],
});
```

Trigger `forceUpgrade.checkForceUpgrade` on screen **onLoad**, then branch on
`$ext.forceUpgrade.checkForceUpgrade.action` to route to an "Update required" screen (`'upgrade'`)
or into the app (`'continue'`).

## Native setup

- `react-native-device-info`: `pod install` (iOS). No extra JS config for `getVersion()`.
- `semver` is pure JS — no native setup.
