# Moodrop: MVP Implementation Plan (v1, free)

**App name:** Moodrop
**Package ID:** `io.github.m4dd0c.moodrop` (permanent once published)
**Platform:** Android 8.0+ (API 26+), Android-first
**Stack:** Expo (dev build) + TypeScript, local Kotlin native module, WorkManager
**Backend:** none for v1 (see risk R1)
**Price:** v1 is free, no ads, no billing code. Paywall comes later (section 9).

## 1. What we're building

Moodrop connects to a user's Pinterest account via OAuth, lets them pick one of their existing boards, and automatically sets a random Pin from that board as the phone wallpaper on a schedule (default: every 6 hours).

The discovery loop lives in Pinterest itself: the user saves feed Pins they like into a board, and Moodrop turns that board into a rotating wallpaper.

### In scope (v1)

- Pinterest OAuth 2.0 (read-only scopes)
- Board picker (one or more of the user's own boards)
- Interval setting (default 6h)
- Background wallpaper change on schedule
- "Now showing" home screen with Change now, Skip and Pause
- Home / lock / both target
- Wi-Fi-only option
- Disconnect (wipes tokens and local data)

### Out of scope for v1

- iOS (no public API to set wallpaper programmatically)
- Keyword or search discovery (`/v5/search/partner/pins` is beta and gated)
- Any payments, subscriptions, or ads
- Creating or editing Pins and boards, secret boards, accounts or sync, widgets

## 2. Decisions

| Decision     | Choice                                                                      |
| ------------ | --------------------------------------------------------------------------- |
| RN setup     | Expo with development build and a local Kotlin native module                |
| UI direction | Warm editorial / moodboard                                                  |
| Backend      | None for v1, on-device only                                                 |
| Image source | `BoardProvider` behind an `ImageProvider` interface                         |
| Monetization | v1 free and ad-free. Later: ₹149/month with 7-day free trial (Play Billing) |
| Min Android  | 8.0 (API 26)                                                                |

## 3. Architecture

```
React Native (Expo, TypeScript)              Native Android (Kotlin)
-------------------------------              ------------------------
Screens + state (Zustand)                    Expo module: WallpaperEngine
OAuth (expo-auth-session)         <----->      - saveConfig(tokens, boardIds, interval, flags)
Board picker (REST via fetch)                  - scheduleRotation / cancelRotation
Entitlements (always true in v1)               - changeNow()
Settings, history UI                           - getStatus() (current Pin, next run time)
                                             WorkManager PeriodicWork -> RotationWorker
                                               1. refresh token if expired
                                               2. fetch Pins from selected boards (paged)
                                               3. pick random, skip recent IDs, check size
                                               4. download image to cache
                                               5. WallpaperManager.setBitmap (home/lock/both)
                                               6. update status, delete cache file
```

**Why the worker does the Pinterest calls in Kotlin, not JS:** background JS tasks are unreliable on Android (the app process may not be alive, and OEM battery managers are aggressive). A self-contained Kotlin worker needs no running JS runtime. JS owns the UI and OAuth, then hands tokens and settings to the native store.

**Image provider interface** (so search can be added without rewrites):

```
ImageProvider.getNextImage(config, recentIds) -> { pinId, imageUrl, width, height, sourceLabel }
BoardProvider   // v1
SearchProvider  // later, only if Pinterest grants access
```

**Storage:**

- Tokens: `EncryptedSharedPreferences` (native side). No second copy in JS.
- Settings (board IDs, interval, target, Wi-Fi flag): same native store, mirrored in Zustand.
- Recent Pin IDs (last N, IDs only): native store, to avoid repeats.
- No Pin image library or database. Images are downloaded to cache only to set the wallpaper, then deleted. Confirm this with Pinterest (section 8).

## 4. Pinterest API usage

Scopes: `boards:read`, `pins:read` only.

| Purpose                                 | Call                                                    |
| --------------------------------------- | ------------------------------------------------------- |
| Current user (optional, header display) | `GET /v5/user_account`                                  |
| List boards for the picker              | `GET /v5/boards` (paged)                                |
| Pins in a board                         | `GET /v5/boards/{board_id}/pins` (paged via `bookmark`) |
| Token exchange / refresh                | `POST /v5/oauth/token`                                  |

Verify against the live API reference before coding: image size fields on the Pin `media` object, `page_size` limits, redirect URI rules, refresh-token behavior. Access tokens last about 30 days and refresh tokens about a year.

Only read boards and Pins belonging to the authorizing account. Pinterest says that case needs no extra pinner-data approval.

Image selection rules:

- Pick the largest available size, ideally at least the device screen height
- Skip video Pins and images that are too small
- Landscape images: center-weighted crop to portrait (later: user-set focal point)

## 5. UI / UX: "warm editorial moodboard"

Feel: a printed art book crossed with a moodboard. The user's own Pins are the color. The app chrome stays quiet.

### Design tokens

- Background light `#F6F1EA` (warm paper); dark `#171411`
- Ink `#1F1B16`; muted ink `#6B625A`
- One accent: terracotta, e.g. `#C65D3B`. Do not use Pinterest's brand red or logo styling in a way that implies endorsement
- Headings: serif (Fraunces or Instrument Serif via `@expo-google-fonts`). Body: DM Sans or Inter
- Large corner radius (20-28px), no hard borders, soft shadows, generous whitespace
- Motion: gentle fades and shared-element transitions (Reanimated), subtle haptics
- Follow Pinterest's brand guidelines for any use of their name or logo

### Screens

1. **Welcome / Connect.** Serif headline ("Your saved inspiration, on your lock screen."), three tilted placeholder cards, one primary button: _Connect Pinterest_. Short "What we access" note: read-only, your boards only.
2. **Board picker.** Boards as cards with a 2x2 cover mosaic, name and Pin count. Multi-select with a soft checkmark. Search field if more than ~12 boards. Empty state: "No boards yet. Save a few Pins from your feed to a board first."
3. **Rhythm.** Big serif line, "Change every **6 hours**", chips for 1h / 3h / 6h / 12h / 24h plus custom. Toggles: Home / Lock / Both, Wi-Fi only. Honest note: "Android may shift timing by a few minutes to save battery."
4. **Home: Now showing.** Current wallpaper large in a phone-shaped frame, board name, "Next change in 3h 12m". Actions: **Change now**, **Skip**, **Pause/Resume**. Strip of the last ~8 wallpapers.
5. **Settings.** Boards, interval, target, Wi-Fi, battery-optimization help (OEM-specific), privacy policy link, **Disconnect**.

History thumbnails: store Pin IDs only and refetch thumbnails through the API when the strip is shown. Revisit if it feels slow, after talking to Pinterest.

Tone: calm, slightly poetic, never childish. Errors are plain and actionable ("Pinterest needs you to reconnect. Tap to sign in again.").

## 6. Build phases

Each phase ends with something you can run and test. Do them in order. Phases 0 and 1 run in parallel.

### Phase 0: Setup and Pinterest application (1-2 days of work, then waiting)

Goal: get the approval clock started.

- [ ] Decide on a domain (custom domain recommended) and publish a privacy policy page (public, loads fully, matches app behavior)
- [ ] Create a Pinterest business account and register Moodrop (Trial request)
- [ ] App description: free app, no ads, read-only scopes, user's own boards only, what is and isn't stored
- [ ] Send the compliance question (section 8)
- [ ] Create the repo, Google Play developer account, and app icon draft
- Exit: Trial request submitted

### Phase 1: Native wallpaper engine with a hard-coded image

Goal: prove the hardest native piece first.

- [ ] Expo project (TypeScript), dev build running on a real Android device
- [ ] Local Expo module in Kotlin: `setFromUrl(url, target)` using `WallpaperManager` (home / lock / both)
- [ ] Simple test screen with a button that sets a hard-coded image
- Exit: tapping the button changes the wallpaper correctly, including lock screen

### Phase 2: Scheduling and reliability

Goal: wallpaper changes with the app closed.

- [ ] WorkManager periodic job (interval from config) with constraints (Wi-Fi-only, optional)
- [ ] Config store (EncryptedSharedPreferences), `getStatus()` for last change and next run
- [ ] Rotation through a hard-coded list of image URLs, with no-repeat logic
- [ ] Test across app kill, reboot, Doze; test on at least two OEMs (Xiaomi, Samsung, Oppo if possible)
- Exit: wallpaper changes every N hours unattended for 48 hours

### Phase 3: UI shell with mock data

Goal: the whole experience, clickable, with no Pinterest dependency.

- [ ] Design tokens, fonts, navigation (Welcome, Board picker, Rhythm, Home, Settings)
- [ ] All five screens built against mock boards and Pins
- [ ] Dark mode, empty/error states, first-run flow, battery-optimization onboarding
- [ ] `Entitlements` layer in place (`canUse(feature)` returns `true` for everything)
- Exit: full flow works end to end on mock data and looks the way you want

### Phase 4: Pinterest OAuth and board picker (needs Trial approval)

Goal: real login and real boards.

- [ ] OAuth with `expo-auth-session`, redirect URI handling (verify rules first, see R5)
- [ ] Token exchange and secure storage handed to the native store (see R1)
- [ ] `GET /v5/boards` with paging and cover mosaics; board selection saved to config
- [ ] Error states: user cancels, access denied, expired or revoked token
- Exit: connect, see your real boards, select one

### Phase 5: Real rotation from boards

Goal: the product works.

- [ ] `BoardProvider` in the Kotlin worker: refresh token, page Pins, filter by size and type, random pick with recent-ID exclusion
- [ ] Download, set wallpaper, delete cached file, update status
- [ ] Handle 401 (prompt reconnect), 403 `PINNER_DATA_ACCESS_DENIED` (non-retryable), 429 (back off), empty board, offline
- [ ] Change now, Skip (remember skipped IDs), Pause/Resume wired to the worker
- Exit: connect, choose a board, wallpaper changes from your real Pins on schedule

### Phase 6: Polish, hardening and Standard access

Goal: ready for strangers.

- [ ] Record the demo video: tap Connect, Pinterest consent screen, boards loaded, interval set, wallpaper changes, disconnect
- [ ] Submit the Standard upgrade request
- [ ] Disconnect wipes tokens, IDs and cache; privacy policy matches actual behavior
- [ ] Crash reporting without personal data; unit tests and failure drills (section 10)
- Exit: Standard request submitted, release candidate build stable

### Phase 7: Beta and release (v1, free)

- [ ] Closed testing on Play (friends, then 20-50 testers); fix OEM issues
- [ ] Play listing: honest description, editorial screenshots, data safety form, privacy policy
- [ ] Launch once Standard access is approved (Trial limits apps to a small daily request budget)
- Exit: Moodrop v1 live on Play, free

### Phase 8: v1.x and v2 (only if Pinterest allows)

- [ ] Add `SearchProvider` if `/v5/search/partner/pins` is granted
- [ ] Add paywall (section 9) with Play Billing and the 7-day trial
- [ ] Optional extras: multi-board per screen, schedules, editing tools

## 7. Risks

| #   | Risk                                                                                                           | Mitigation                                                                                                                                                       |
| --- | -------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| R1  | Token exchange needs the app secret. On-device-only means the secret ships inside the APK and can be extracted | Isolate exchange/refresh in one module. Before public release, move just that call to a stateless serverless function that stores nothing. Decide before Phase 6 |
| R2  | Trial/Standard approval is slow or denied                                                                      | Phases 1-3 need no approval. Keep `ImageProvider` abstract so a fallback source can ship if needed                                                               |
| R3  | Storage rule: downloading images may conflict with "don't store API data"                                      | Cache only the current image, delete after setting; IDs only for history; ask Pinterest in writing                                                               |
| R4  | OEM battery managers kill background work                                                                      | Native WorkManager, per-OEM onboarding tips, show "last changed at" so failures are visible                                                                      |
| R5  | Redirect URI rules for a custom scheme                                                                         | Verify in the developer portal early; fallback is an HTTPS redirect page that bounces into the app                                                               |
| R6  | Newer apps (registered after Sept 14, 2026) face stricter pinner-data rules                                    | Only read the authorizing user's own content; handle 403 gracefully                                                                                              |
| R7  | Pinterest brand and content rules                                                                              | Follow their brand guidelines; attribute where required; never imply endorsement                                                                                 |
| R8  | Low-quality Pins make poor wallpapers                                                                          | Size/aspect filters, Skip action, remember skipped IDs                                                                                                           |
| R9  | Paid tier tied to Pinterest content may violate their terms                                                    | Charge for app features, not Pinterest content; get written confirmation before building the paywall                                                             |

## 8. Questions to resolve with Pinterest

1. Is downloading a Pin image at change time solely to set it as the user's own wallpaper compliant?
2. Is storing Pin IDs for no-repeat logic and history acceptable?
3. Are custom-scheme redirect URIs allowed for mobile apps?
4. Is a paid tier for app features (scheduling, editing) acceptable when the app reads the user's own Pins?
5. (Later) Can the partner search endpoint be enabled for this use case, and may it sit inside a paid tier?

## 9. Entitlements and monetization roadmap

**v1:** everything free, no ads, no billing code. Do not show locked or "coming soon" features.

**Built into v1 so the paywall is easy later:**

- `Entitlements.canUse(feature)` returns `true` for everything in v1. All gated features check it
- Features are modular (search provider, multi-board, schedules, editing) so each can be marked free or Plus later
- No trial logic of our own: Play Billing offers handle the 7-day free trial and first-time eligibility

**Permanent free core** (never gated, so v1 users never lose anything): connect, pick a board, set an interval, rotate, change now, skip, pause.

**Later (Moodrop Plus, target ₹149/month with 7-day trial):** put only _new_ features behind it. Candidate bundle: search-based discovery (if approved), time-of-day schedules, per-screen boards, crop and focal point, dim/blur/color tools, history favorites. Subscriptions need ongoing value, so don't make search the only reason to subscribe. Consider adding a yearly price beside the monthly one.

**Before building the paywall:** get a written answer to question 4 (and 5 if search is involved). Pinterest's guidelines forbid selling Pinterest content through monetization services, so charge for app features, not for their content.

## 10. Testing

- Unit tests: random pick with exclusion, image-size filter, interval math, token expiry handling, `Entitlements` default
- Device tests: schedule survives app kill, reboot and Doze; target (home/lock/both); Wi-Fi-only
- Failure drills: expired token, revoked access, empty board, offline, 429
- Manual UX pass on small and large screens, dark mode, and font scaling

## 11. Project structure (suggested)

```
app/                      # expo-router screens
src/
  api/pinterest.ts        # typed REST client
  auth/                   # OAuth helpers
  entitlements/           # canUse(feature), always true in v1
  state/                  # Zustand stores
  ui/                     # tokens, typography, components
modules/wallpaper-engine/ # Expo module (Kotlin: engine, worker, store, providers)
docs/privacy-policy.md
```

## 12. Open items

- Domain for the privacy policy and the app (custom domain recommended)
- Whether to add the serverless token-exchange function (R1) before public release
- Yearly price to offer alongside ₹149/month (later)
