# Creators.app

Creators.app is a frontend assignment for creator onboarding and call bookings. A creator can sign in, crop a profile photo, customize a website, set weekly hours, respond to paid requests and join a scheduled call.

**Live demo** · https://assignment-virid-nu.vercel.app

**Github Repository Link** · https://github.com/rajshah04/assignment.git

## Quick start for reviewers

1. Open the live demo and choose **Sign In**.
2. Email login: `raj@example.com` / `Raj@1234` (any other email creates a new account).
   Phone login: any 10-digit number, then any 6-digit code (`000000` shows the error state).
3. After login you land on **Bookings**. On first visit choose **Set up bookings**,
   edit the weekly hours, save, then return to Bookings.
4. To see the call states (join window, reminders, live call), use the `?now=` links in
   [Live time and test controls](#live-time-and-test-controls) after logging in.

The backend is intentionally mocked because the assignment focuses on the frontend. Requests take about 700–750 ms. The browser stores the session, website choices, saved availability and bookings locally. Authentication, refunds, notifications and calls are simulated. No real payments, messages or video connections are made.

## Run locally

Use Node.js 22.12 or newer and npm. From the project root, run

```sh
npm install
npm run dev
```

Open the URL printed by Vite, normally [localhost:5173](http://localhost:5173).

| Command | Purpose |
| --- | --- |
| `npm run lint` | Check source with Oxlint |
| `npm run build` | Type-check and generate the production build in `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm test` | Run Playwright against the running development server in a second terminal |

Tests use Google Chrome by default. Set `BASE_URL` to target a different server and `CHROME_CHANNEL` to change the browser channel. Set `RESPONSIVE=1` to capture phone and tablet layouts as well.

For Vercel, use the Vite preset, build with `npm run build` and publish `dist/`. The SPA rewrite sends deep links to `/index.html` so React Router can open the requested page.

## Try the flows

Start at `/` and choose **Sign In**, **Join as a Creator** or **Get Started**. Email uses a password. Mobile uses a six-digit verification code.

| Scenario | Mock input or behavior |
| --- | --- |
| Existing account | `raj@example.com` with password `Raj@1234`. A different password shows the error. |
| New account | Any other valid email. Use at least eight characters with a letter, number and symbol, such as `Creator1!`. |
| Mobile | Enter `9876543210`. The field formats it as `+91 98765 43210`. |
| OTP | `000000` fails. Any other six digits, such as `123456`, succeed. Resend unlocks after 30 seconds. |
| Taken usernames | `raj`, `admin`, `creator`. Pick a suggestion or enter another username. |
| Profile photo | Choose a PNG or JPEG up to 5 MB, adjust the crop and save. A filename containing `fail` or an offline browser triggers upload failure. Reconnect to retry an offline upload, or cancel and select a different file. |
| Website | Choose a color and font. Both **Complete Building the Website** and **Skip to Dashboard** save the choices and open the requested page or `/bookings`. |

### Bookings

**Sign in first** with `raj@example.com` and `Raj@1234`. Bookings, the dashboard, the call lobby and the website preview require a session. Opening a protected link first takes you to email login and returns you to that link, including its query string, after sign-in. New creators finish their profile and website first.

Choose **Log out** from the sidebar account card or mobile menu to return to the landing page. This clears the session, test clock and notification dismissals. Saved hours and booking decisions remain available on the next login. These browser-side checks simulate authentication for the demo.

On first visit, choose **Set up bookings**. Make an edit before saving. For example, copy Monday’s 10 AM–1 PM and 3–6 PM hours to Tuesday through Friday. Reopen Tuesday’s copy control to see matching days disabled. Save and use **Bookings** to return to the list. The travelling example runs from day +12 through +14. In **Add unavailable days**, select days +7 and +8 to see Dev and Kavya as conflicts. Saving keeps these calls booked.

The demo generates six pending requests within saved weekly hours when space allows, six upcoming calls through day +10, and four completed calls under **Past calls**. Priya Sharma and Tara Kapoor share one 30-minute video slot (₹1,500). Accept either to refund the other automatically. Rohan Mehta is a returning fan requesting a 15-minute voice call (₹800). Isha Patel requests a 45-minute video call (₹2,500). Responses expire 48 hours after the request or two hours before the call, whichever comes first. All response countdowns appear in orange.

The list regenerates on load. Local storage holds your availability settings and actions keyed by creator and booking ID. Accepted slots use an offset from today so they roll with the calendar. Use a fresh browser profile to start over.

Choose **View details** on Priya’s request, then **Decline** and confirm the refund. **Undo** restores the request if its slot is still free. On an upcoming row, use **Details** or **⋯ → View details** to open the call panel. **⋯ → Cancel call** asks for confirmation and removes only that booking. Use the arrow keys to move between menu items and Escape to close. **Cancel all upcoming calls** is a separate action. Live calls and pending requests are preserved.

### Live time and test controls

The app uses Asia/Kolkata (IST) regardless of the browser time zone. Kabir’s 30-minute video call starts at the first quarter hour at least 2 hours 15 minutes away. At 11:51 AM the slot is 2:15 PM, with **Starts in 2h 24m**. If the start would be later than 11:30 PM, the call moves to 10 AM tomorrow.

Use `?now=HH:mm` for today or `?now=YYYY-MM-DDTHH:mm` for a specific IST date. The clock advances across navigation and reloads in the same tab. Use `?now=real` to reset it. Add `&call=16:00` to pin Kabir’s call for testing reminder and join states. Changing the override resets simulated notification dismissals and snoozes.

| Path | State |
| --- | --- |
| `/bookings?now=2028-12-31T21:16` | Kabir on January 1, 2029 at 10 AM |
| `/bookings?now=13:45` | 2 hours 15 minutes until the call |
| `/bookings/upcoming?now=13:45` | Upcoming calls and bulk cancellation |
| `/dashboard?now=15:50&call=16:00` | Ten-minute reminder with **Open lobby** and five-minute snooze |
| `/bookings?now=15:52&call=16:00` | Join window open, 8 minutes remaining |
| `/dashboard?now=16:00&call=16:00` | Call started alert, independent of reminder snooze |
| `/bookings?now=16:02&call=16:00` | Live call, 2 minutes late |
| `/bookings?now=16:30&call=16:00` | Kabir’s call has ended |

A dismissed notification stays dismissed for that booking and phase while the same clock is active. Use a fresh browser profile or clear the site’s local and session storage to reset the demo. Home opens the dashboard. The Bookings tabs switch between fan calls and the Brands empty state at `/bookings/brands`. Use the left and right arrow keys to switch tabs. Brands & Work opens the same Brands view. The other placeholder sections and Pricing show a Coming soon page. The lobby is a placeholder.

## Tech stack and structure

React, TypeScript, Vite, React Router, Tailwind CSS, React Hook Form, Zod, react-easy-crop, Fontsource, Playwright and Oxlint.

```text
public/              Static icons and booking avatars
src/
  assets/            Website preview images
  components/ui/     Shared controls, dialogs, panels and toasts
  features/auth/     Login, verification, recovery, profile and cropping
  features/bookings/ Dashboard, requests, calls and availability
  pages/             Landing, website preview and bookings pages
  services/          Mock data, persistence and simulated clock
  theme/             Design tokens and responsive styles
tests/               Browser journeys and visual checks
```


## Notes

- Google and Apple sign-in buttons are visual only and continue as a new mock user.
- Pricing, Brands (beyond the empty state) and the other sidebar sections have no
  designs in the Figma, so they show a "Coming soon" page.
- Dates, counts and usernames are generated from the current date and the logged-in
  user, so they differ from the static examples in the design.