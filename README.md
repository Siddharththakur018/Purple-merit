# Creators.app: Login and Bookings

Frontend assignment for PurpleMerit. It builds the creator login flow and the Bookings dashboard from the provided Figma design.

**Live demo:** <https://purple-merit-peach.vercel.app>

## Demo access

| Field    | Value                                  |
| -------- | -------------------------------------- |
| Email    | `demo@creators.app`                    |
| Password | `Creator123!`                          |
| OTP      | `123456` (works with any phone number) |

Open the live demo, click **Sign In**, and log in with the details above. You land on the Bookings dashboard.

## What to try

### Login and signup

- Sign in with email and password, or switch to **Use Mobile Number** and verify with the OTP.
- Enter a wrong OTP to see the error state ("That code didn't match. Try again.").
- Use **Forgot password?** to see the reset link and "Check your inbox" screens.
- **To create a new account**, use any unused email (for example `newuser123@gmail.com`) and a password with 8+ characters including a letter, a number and a symbol.
- **Complete your profile**: upload any PNG or JPG under 5 MB, crop it, click **Save Photo**, then **Continue**. Try the username `aanya` to see the "already taken" state with suggestions.
- On **Here's your website**, preview the site, change the colour and font, then continue or skip to the dashboard.

### Bookings dashboard

- Accept or decline fan requests. Declining opens a modal with reasons and a message, then shows a toast with **Undo**.
- **View details** opens the request side panel.
- **Manage availability & Pricing** opens the availability page. There you can add hours, copy hours to other days, add unavailable days (with a warning if booked calls fall on them), and save. If you leave or switch tabs with unsaved changes, a confirmation modal appears.

### Upcoming call timeline

Kabir Singh's demo call is scheduled **12 minutes after your first login**, so you can see each state in order:

1. **More than 10 minutes before:** "Next call" card with "Opens at" time.
2. **10 minutes before:** **Join call** becomes active, and a "Your call with Kabir is coming up" popup appears on any dashboard page.
3. **Call time:** live state with **Join now** and a "Kabir is waiting" popup.

The schedule is saved in your browser, so it stays the same across logins. After the call ends, the next upcoming call takes its place.

## Notes

- There is no backend. Accounts, sessions, bookings and availability are mock data saved in the browser's `localStorage`, so each browser has its own data.
- SMS codes, reset emails and calls are simulated.
- Dates and times are generated relative to today, so they differ from the fixed dates in the Figma.

## Tech stack

- Next.js (App Router)
- TypeScript
- Tailwind CSS
- Deployed on Vercel

## Run locally

Requires **Node.js 18 or newer**.

```bash
npm install
npm run dev
```

Then open <http://localhost:3000>.

To create a production build:

```bash
npm run build
npm start
```
