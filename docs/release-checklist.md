# Release checklist

- [ ] Deploy `server/token-proxy.ts`; set `EXPO_PUBLIC_TOKEN_PROXY_URL`; **delete** `EXPO_PUBLIC_PINTEREST_APP_SECRET` from the release environment (risk R1)
- [ ] **Delete** `EXPO_PUBLIC_PINTEREST_DEV_TOKEN` from the release environment (dev button is also gated by `__DEV__`)
- [ ] Privacy policy published at a public URL; set the link in Settings (currently a placeholder)
- [ ] Standard access approved by Pinterest
- [ ] Real app icon and splash (currently Expo defaults)
- [ ] Crash reporting added with no personal data (needs a Sentry or similar project and DSN)
- [ ] All failure drills in `docs/failure-drills.md` pass
- [ ] 48-hour unattended rotation test, including a reboot
- [ ] Release signing key created and backed up; Play App Signing enabled
- [ ] Play listing, screenshots and Data safety form completed
- [ ] Google Play restricts `REQUEST_IGNORE_BATTERY_OPTIMIZATIONS`. Before submitting, either justify it in the Play Console declaration or remove it (and its manifest line) and let `openBatterySettings` fall back to the battery-optimization list
