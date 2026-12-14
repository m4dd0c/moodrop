# Pinterest developer: texts to send

## 1. Pinner data access request (error 6410)

Real users other than the app owner get `403 code 6410: your application does not have access to read pinner data`.
Request access at: https://developer.pinterest.com/docs/key-concepts/using-beta-and-restricted-features/#request-access-to-closed-beta-or-restricted-features

> App: Moodrop (app ID 1649942)
> Feature requested: pinner data access (read the authorizing user's own boards and Pins)
>
> Moodrop is a free Android app with no ads that lets a user pick one of their own Pinterest boards and sets a random Pin from it as their phone wallpaper on a schedule. It uses OAuth 2.0 with only `boards:read` and `pins:read`, and reads only the boards and Pins of the user who authorized it (`GET /v5/boards`, `GET /v5/boards/{id}/pins`, `GET /v5/pins/{id}`).
>
> Data handling: tokens, board IDs and Pin IDs are stored on the user's device only (encrypted). The image of the current Pin is downloaded to temporary storage, set as the user's wallpaper, and deleted immediately. No Pinterest data is sent to our servers or third parties, and there are no ads or analytics. Users can disconnect inside the app, which erases everything, or revoke access in Pinterest.
>
> Privacy policy: [URL]. Demo video: [URL].

Note: the earlier "403 code 29" on the token exchange was a redirect-URI mismatch, not an access issue. The registered URI is `moodrop://oauth/` (with trailing slash) and the app now sends exactly that.

## 2. App description (for the upgrade request)

Moodrop is a free Android app with no ads. A user connects their Pinterest account (OAuth 2.0, read-only scopes `boards:read` and `pins:read`), chooses one or more of their **own** boards, and sets how often the phone wallpaper changes (15 minutes to 7 days). At each interval the app picks a random image Pin from the chosen boards and sets it as the user's own wallpaper.

- Only the authorizing user's own boards and Pins are read.
- No Pinterest content is stored beyond the single image being applied: the image is downloaded to temporary storage, set as wallpaper, and the file is deleted immediately. Only Pin IDs are kept (to avoid repeats and show history), plus tokens, board IDs and settings, all on-device and encrypted.
- No Pinterest data is sent to our servers or any third party. No analytics or ads.
- Disconnect wipes all stored data; users can also revoke access in Pinterest.
- Privacy policy: [URL]

## 3. Compliance questions (section 8 of impl.md)
1. Is downloading a Pin image at change time solely to set it as the user's own wallpaper compliant?
2. Is storing Pin IDs for no-repeat logic and history acceptable?
3. Are custom-scheme redirect URIs allowed for mobile apps?
4. Is a paid tier for app features (scheduling, editing) acceptable when the app reads the user's own Pins?

## 4. Demo video script (about 90 seconds)
1. Open Moodrop, show the Welcome screen and the "read-only, your boards only" note.
2. Tap **Connect Pinterest**; show the Pinterest consent screen and the two scopes; approve.
3. Board picker loads real boards with covers; select two.
4. Rhythm screen: choose an interval and Home/Lock/Both; Start.
5. Wallpaper changes; show the home and lock screens.
6. Tap **Change now** and **Skip** on Now showing.
7. Settings → **Disconnect Pinterest**; show it returns to Welcome.
