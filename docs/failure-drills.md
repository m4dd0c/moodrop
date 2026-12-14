# Failure drills (manual)

Run each on a real device after connecting with a board that has Pins.

| # | Drill | How | Expected |
| --- | --- | --- | --- |
| 1 | Offline | Airplane mode, tap Change now | Plain error ("Couldn't reach Pinterest"), no crash, wallpaper unchanged |
| 2 | Offline in background | Airplane mode through a scheduled run, then restore | Retries up to 3 times, then waits for the next period; recovers when online |
| 3 | Expired token | Wait out expiry (or set a past `accessExpiresAt`) | Silent refresh; if refresh fails, Home shows "Pinterest needs you to reconnect" |
| 4 | Revoked access | Remove Moodrop at pinterest.com → Settings → Apps, tap Change now | "Pinterest needs you to reconnect", routed to Welcome |
| 5 | Empty board | Select a board with no Pins | "Your boards have no usable images yet." |
| 6 | Video-only board | Select "Dance video" | Same as empty |
| 7 | Deleted board | Delete a selected board on Pinterest, tap Change now | Board silently dropped; others keep working; if none left, "Choose your boards again" |
| 8 | Small images only | Board with sub-1000px Pins | Falls back to the best available instead of failing |
| 9 | 429 | Hard to trigger; covered by retry path | Retried with backoff, error recorded |
| 10 | Pause then reboot | Pause, reboot | Stays paused; Resume restarts the schedule |
| 11 | Disconnect | Settings → Disconnect | Tokens, boards, history cleared; schedule cancelled; Welcome shown |

Automated: `npm test` (interval, entitlements) and `cd android && ./gradlew :wallpaper-engine:testDebugUnitTest` (picker, image filter).
