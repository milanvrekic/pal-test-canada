// Reminders are local notifications only (scheduleNotificationAsync; no push token, no server push).
// expo-notifications still adds the Push Notifications entitlement (aps-environment), and the App Store
// profile in Codemagic ("PAL Test App Store") is for an App ID without Push Notifications, so signing the
// archive fails (xcodebuild exit 65). Local notifications don't need the entitlement, so drop it.
//
// Must come BEFORE "expo-notifications" in app.json's plugins: Expo runs mods of the same kind in reverse
// order, so listing it first makes it run after expo-notifications has added the entitlement.
// If server push is ever added, remove this plugin, turn on Push Notifications for ca.paltest.app and
// re-save the profile in Codemagic.
const { withEntitlementsPlist } = require('expo/config-plugins');

module.exports = function withNoPushEntitlement(config) {
  return withEntitlementsPlist(config, (cfg) => {
    delete cfg.modResults['aps-environment'];
    return cfg;
  });
};
