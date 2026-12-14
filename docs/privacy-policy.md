# Privacy Policy

**Effective date:** December 5, 2026 · **Last updated:** December 14, 2026

Your inspiration stays yours. Moodrop is designed with privacy in mind, keeping user preferences and wallpaper management on your Android device wherever possible while remaining completely transparent about how Pinterest OAuth and image fetching work.

## Architecture Summary

Overview of how Moodrop v1 handles each category of information.

| Information | Handling in v1 | Purpose |
| --- | --- | --- |
| Pinterest access token | Encrypted on-device storage | Used solely to authorize read requests to Pinterest APIs on your behalf. |
| Pinterest refresh token | Encrypted on-device storage | Used to renew an expired access token via the stateless OAuth helper. |
| Board IDs | Local device storage | Identifies the Pinterest boards you chose for wallpaper rotation. |
| Pin IDs (recent, skipped, current, and your last few wallpapers) | Local device storage | Avoids repeating wallpapers, remembers Pins you skipped, and shows your recent wallpapers. IDs only, never images. |
| Downloaded wallpaper image | Temporary file, deleted immediately after it is applied | Downloaded only so Android can set it as your wallpaper. Moodrop keeps no copy. |
| Board covers and wallpaper thumbnails shown in the app | Loaded from Pinterest on demand; may sit in Android's standard temporary image cache | Displayed inside the app so you can recognise your boards and recent wallpapers. Cleared with the app's storage. |
| Wallpaper and app preferences | Local device storage | Rotation interval, home/lock screen selection, Wi-Fi preference, paused state, and haptic feedback setting. |
| Moodrop user account | Not required for v1 | No Moodrop registration, email login, or profile is created. |
| Analytics | None in v1 | No third-party analytics SDKs, ad trackers, or telemetry. |
| Remote user database | None in v1 | No central server stores your boards, Pins, or wallpaper history. |

## 1. Introduction

This Privacy Policy explains how **Moodrop** ("we", "our", or "the app") collects, accesses, processes, stores, and protects information when you use the Moodrop Android application or visit our marketing website.

Moodrop is an independent Android application that turns Pins from your authorized Pinterest boards into automatically rotating phone wallpapers. We built Moodrop with a local-first architecture: we do not require a separate Moodrop account in v1, we do not operate a user content database, and we do not sell or share personal data.

## 2. Information Accessed

When you connect your Pinterest account, Moodrop accesses only the minimum Pinterest information needed to display your boards and apply Pin artwork as wallpapers:

- **Pinterest boards:** Board identifiers, names, Pin counts, and cover images so you can choose which boards to rotate. Board names and covers are shown in the app and are not saved on your device.
- **Pinterest Pins and media URLs:** Pin identifiers, image sizes, media type, and image asset URLs within the boards you select. Moodrop uses these while choosing and applying a wallpaper. Image URLs are not saved; only Pin IDs are kept (see Section 8).
- **OAuth tokens:** Access and refresh tokens issued by Pinterest upon your authorization.
- **Local preferences:** Your chosen board IDs, Pin IDs, rotation interval, wallpaper target (home screen, lock screen, or both), and network and feedback preferences.

Moodrop does not access your Pinterest password, direct messages, payment details, or unrelated personal files on your Android device. Our public marketing website is purely informational and does not include analytics scripts, tracking cookies, or user accounts.

## 3. Pinterest Account Authorization

Moodrop accesses your Pinterest boards and Pins strictly with your explicit authorization. During setup, you are directed to Pinterest's official authorization screen, where you review the requested permissions and decide whether to grant access. Moodrop requests two read-only permissions (scopes): `boards:read` and `pins:read`. Without your consent, Moodrop cannot read your boards or fetch any Pinterest imagery.

Moodrop reads only the boards and Pins that belong to the Pinterest account you authorize.

## 4. Pinterest API Usage

Moodrop uses the official Pinterest API to list your boards and retrieve Pins from the boards you select for wallpaper rotation. Moodrop uses this access strictly in read-only fashion for your personal wallpaper display. It does not create, edit, delete, or republish Pins or boards on your behalf, and it does not aggregate Pinterest content into a public gallery or external service.

Moodrop is an independent application and is not affiliated with, endorsed by, or sponsored by Pinterest. Moodrop's use of Pinterest data is governed by the permissions you grant and Pinterest's API and Developer Terms. "Pinterest" is a trademark of Pinterest, Inc.

## 5. OAuth Authentication

To protect Pinterest's OAuth credentials, the Pinterest Client Secret is never embedded inside the Moodrop Android APK. Instead, when you sign in with Pinterest or when the app refreshes an expired session (including when it does so in the background to change your wallpaper), Moodrop transmits the temporary OAuth authorization code (or refresh token during refresh) to a stateless serverless OAuth exchange function operated for Moodrop.

This stateless serverless function performs the token exchange or refresh request directly with Pinterest's OAuth endpoint over HTTPS and immediately returns the resulting tokens to your Android device. It does **not** log, archive, or persist your OAuth tokens, Pinterest boards, or Pin content in a database.

## 6. Access Token and Refresh Token Storage

Once returned to the Moodrop app, your Pinterest access token and refresh token are stored locally on your Android device using encrypted on-device storage backed by the Android Keystore system. Tokens are stored solely so Moodrop can refresh your wallpaper on schedule without prompting you to sign in each time.

## 7. Image Downloading and Caching

When Moodrop applies a wallpaper, the app downloads the selected Pin image directly from Pinterest to a temporary file inside Moodrop's private application storage, hands it to Android's WallpaperManager, and **deletes the file immediately afterwards**. Moodrop does not keep a library or archive of Pinterest images, and nothing is uploaded to any Moodrop server. The wallpaper itself remains on your phone because Android stores your current wallpaper at the system level, independent of Moodrop.

Small preview images shown inside the app (board covers, your recent wallpapers, and the current wallpaper preview) are loaded from Pinterest on demand. Android's standard image cache may hold these temporarily on your device; they are cleared when you clear Moodrop's storage or uninstall the app.

## 8. Local Device Storage

The following operational state is stored locally on your Android device:

- Selected Pinterest board IDs
- Pin IDs only: recently shown Pins (to keep rotation fresh), Pins you skipped, the current Pin, and your last few wallpapers (to show your history)
- Wallpaper and app preferences (refresh interval, target screen, Wi-Fi setting, paused state, haptic feedback)
- The time of the last wallpaper change and the last status or error message, so the app can show you what happened
- Encrypted Pinterest access and refresh tokens

Moodrop v1 does not create a Moodrop user account, does not ship behavioral analytics or crash-tracking SDKs that profile users, and does not replicate your local preferences to a remote backend.

## 9. Android Permissions

Moodrop requests only the permissions it needs:

- **Internet:** to talk to Pinterest and download images.
- **Set wallpaper:** to apply the image as your home and/or lock screen wallpaper.
- **Ignore battery optimizations (optional, you choose):** used only if you tap "Allow background activity". Android then shows its own confirmation dialog. This lets scheduled wallpaper changes run on time. You can turn it off in Android settings at any time.

Moodrop does not request access to your contacts, location, camera, microphone, photos, or files.

## 10. Data Retention and Deletion

Because Moodrop stores your tokens, preferences, and state on your device rather than in a remote Moodrop user database, you retain direct control over retention:

- **Wallpaper images:** The downloaded file is deleted immediately after your wallpaper is set. Any temporary preview thumbnails are cleared when you clear the app's storage.
- **Tokens and preferences:** Kept until you disconnect, clear the app's storage, or uninstall. Pinterest refresh tokens also expire on Pinterest's own schedule.
- **Deleting local data:** You can delete all locally stored tokens, board IDs, Pin IDs, preferences, and cached images at any time by disconnecting your account in Moodrop, clearing Moodrop's app storage in Android Settings, or uninstalling the application. Disconnecting in the app also cancels all scheduled wallpaper changes.
- **Revoking Pinterest access:** Disconnecting in the app removes the tokens from your phone. To also revoke Moodrop's permission on Pinterest's side, follow Step 2 in Section 15.
- **Stateless OAuth helper:** No user tokens or Pinterest content are retained after an OAuth exchange or refresh request completes.

## 11. Third-Party Services

Moodrop interacts with the following external services:

- **Pinterest:** Used for OAuth authentication, reading your authorized boards and Pins, and downloading Pin images and previews. Your use of Pinterest remains subject to Pinterest's own Privacy Policy and Terms of Service.
- **Stateless serverless OAuth hosting (Cloudflare Workers):** Used strictly during OAuth code exchange and token refresh to protect application credentials over HTTPS without storing user tokens. Like any hosting provider, it may process standard network information (such as IP address) to deliver requests; Moodrop does not store it.
- **Vercel:** Hosts this static marketing website and legal documentation pages.

## 12. Data Security

We apply practical technical safeguards to protect your authorization credentials and device data:

- All communication with Pinterest APIs and the OAuth exchange endpoint occurs over encrypted HTTPS (TLS).
- Access and refresh tokens are encrypted at rest on your Android device.
- The Pinterest Client Secret is kept server-side inside the stateless OAuth exchange function and never bundled into the Android application.

## 13. Children's Privacy

Moodrop is not directed at children under 13, and we do not knowingly collect personal information from children.

## 14. User Rights

Depending on your jurisdiction, you may have rights to access, correct, restrict, or delete personal information. Because Moodrop v1 does not maintain user accounts or a remote database of your boards or Pins, you can exercise deletion directly on your device (by disconnecting Pinterest, clearing app data, or uninstalling) and revoke Pinterest permissions directly through Pinterest. If you have any privacy request or question, for example regarding support emails you sent us, contact us at [behindthebars.dhh@gmail.com](mailto:behindthebars.dhh@gmail.com?subject=Privacy%20%26%20Data%20Request).

## 15. Account Disconnection

You can disconnect your Pinterest account from Moodrop at any time:

1. **In Moodrop:** Open Moodrop settings and select the option to disconnect your Pinterest account, which removes stored OAuth tokens, board selections, and local rotation state, and cancels scheduled wallpaper changes.
2. **In Pinterest:** Visit your Pinterest *Settings → Security and logins → Connected apps* (or Apps/Permissions settings) and revoke access for Moodrop.
3. **On Android:** To ensure all local files and cached images are erased, clear app data via Android *Settings → Apps → Moodrop → Storage* or uninstall Moodrop.

## 16. Policy Updates

We may update this Privacy Policy from time to time to reflect improvements in Moodrop, architectural changes (such as future optional features), or legal and platform requirements. When we make changes, we will update the "Last updated" date at the top of this page. Continued use of Moodrop after an update indicates acceptance of the revised policy.

## 17. Contact Information

If you have questions about this Privacy Policy, Pinterest OAuth handling, or data deletion, please reach out to us:

**Moodrop Support**
- Email: [behindthebars.dhh@gmail.com](mailto:behindthebars.dhh@gmail.com)
- Contact & Support page: [/contact](/contact)
