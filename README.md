# Creators.app

Creators.app is a frontend assignment for creator onboarding and call bookings. A creator can sign in, crop a profile photo, customize a website, set weekly hours, respond to paid requests and join a scheduled call.

**Live demo** · [Deployment link placeholder](https://your-deployment.vercel.app)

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
| Website | Choose a color and font. Both **Complete Building the Website** and **Skip to Dashboard** save the choices and open `/bookings`. |

### Bookings

On first visit, choose **Set up bookings**. Make an edit before saving. For example, copy Monday’s 10 AM–1 PM and 3–6 PM hours to Tuesday through Friday. Reopen Tuesday’s copy control to see matching days disabled. Select October 20–22, 2026 to see two existing calls that remain booked. Save and use **Bookings** to return to the list.

| Pending request | Date and time in IST | Call | Amount |
| --- | --- | --- | --- |
| Priya Sharma | 3 days after Kabir’s call, 4 PM | 30-minute video | ₹1,500 |
| Rohan Mehta | 4 days after Kabir’s call, 11 AM | 15-minute voice | ₹800 |

Choose **View details** on Priya’s request, then **Decline** and confirm the refund. **Undo** restores the request if its slot is still free. On an upcoming row, use **Details** or **⋯ → View details** to open the call panel. **⋯ → Cancel call** asks for confirmation and removes only that booking. Use the arrow keys to move between menu items and Escape to close. **Cancel all upcoming calls** is a separate action. Live calls and pending requests are preserved.

### Live time and test controls

The app uses the current time in Asia/Kolkata (IST), regardless of the browser’s time zone. On first setup, Kabir Singh’s 30-minute video call starts at 4 PM today. If the call is in progress it appears live. From 4:30 PM onward a new demo starts with tomorrow’s 4 PM slot. Ananya Rao and Meera Iyer are scheduled two and five days after Kabir. Saved slots keep their dates across reloads.

At 11:51 AM IST, a 4 PM call today shows **Starts in 4h 9m**. Joining opens at 3:50 PM. For testing, append `?now=HH:mm` to set the clock on Kabir’s seeded date. The test clock keeps running across links and reloads in the current tab. Use `/dashboard?now=real` to clear it, or start a fresh browser session for real time. Changing the override resets simulated snoozes and dismissals without changing real alerts or undoing cancellations. The reminder and live banners also work before availability setup on `/dashboard` and `/bookings`.

| Path | State |
| --- | --- |
| `/bookings?now=13:45` | 2 hours 15 minutes until the call |
| `/bookings/upcoming?now=13:45` | Upcoming calls and bulk cancellation |
| `/dashboard?now=15:50` | Ten-minute reminder with **Open lobby** and five-minute snooze |
| `/bookings?now=15:52` | Join window open, 8 minutes remaining |
| `/dashboard?now=16:00` | Call started alert, independent of reminder snooze |
| `/bookings?now=16:02` | Live call, 2 minutes late |
| `/bookings?now=16:30` | Kabir’s call has ended |

A dismissed notification stays dismissed for that booking and phase while the same clock is active. Use a fresh browser profile or clear the site’s local and session storage to reset the demo. Home opens the dashboard. The other sidebar sections, Pricing and history show a Coming soon page. The lobby is a placeholder.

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
