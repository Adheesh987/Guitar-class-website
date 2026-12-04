# Security overview

This site follows Supabase's recommended security model and OWASP web-security guidance. In short: **the database enforces every rule**. The website's JavaScript is not trusted for security.

## What protects student data
| Layer | Protection |
|---|---|
| Passwords | Handled by Supabase Auth (hashed with bcrypt, never stored by us). Minimum 10 characters with letters and digits. Email confirmation required. |
| Sessions | Supabase PKCE login flow, tokens refresh automatically. "Log out of all devices" available. |
| Two-step login | Authenticator-app (TOTP) codes. For the admin, admin rights in the database only work after the code is entered (`aal2`). |
| Row Level Security | On for every table. Students read only their own results, progress and points. Only admins can award points, change settings, approve or pause accounts. |
| Privilege escalation | A database trigger blocks students from changing their own role, approval, pause status or grade, even through the API. Sign-up metadata can never create an admin. |
| Leaderboard | A database function returns only display name, grade and points, never emails or results. |
| Admin data | Student emails only come from an admin-only database function. |
| Input limits | Database checks on every field (lengths, formats, score ranges). Rate limit: 60 saved results per student per 10 minutes. |
| Cross-site scripting | All user text is escaped before display. A strict Content Security Policy allows scripts only from this site (plus Cloudflare Turnstile if enabled). No inline scripts. |
| Clickjacking, sniffing | `X-Frame-Options: DENY`, `frame-ancestors 'none'`, `X-Content-Type-Options: nosniff`, HSTS, strict referrer policy, camera/mic/location blocked. |
| Open redirects | Login "next" links only allow pages on this site. |
| Bots | Optional Cloudflare Turnstile on sign-up, login and password reset. Supabase Auth's built-in rate limits. |
| Account enumeration | Password reset always shows the same message, whether or not the email exists. |
| AI chat | Runs server-side; key kept in Supabase secrets. Logged-in, active students only. Origin check, 15/hour and 50/day limits, 300-character questions, child-safe instructions and Google safety filters. Only the question text is sent. |
| Dependencies | supabase-js and fonts are bundled locally, so no third-party CDNs and nothing to tamper with at load time. |
| Secrets | No secret keys in the repository. `config.js` holds only the public URL and publishable key. |

## Your checklist
- [ ] 2FA on GitHub, Supabase, Cloudflare and the Gmail used for sending.
- [ ] Two-step login on your admin account on the website.
- [ ] Never share or commit the `service_role` / secret key or the Gmail app password.
- [ ] Keep the GitHub repository **private**.
- [ ] Download CSV backups monthly.
- [ ] If a key leaks: Supabase > Project Settings > API Keys > rotate it, then update `config.js`.
- [ ] Review Admin > Students from time to time; pause any account you don't recognise.

## Children's data (Singapore PDPA)
- Collect only what is needed (name or nickname, email, results, points).
- Sign-up asks for parent or guardian permission for under-18s.
- Honour requests to see or delete data: delete the user in Supabase > Authentication > Users. Their profile, results, progress and points are removed automatically (cascade delete).

## Version 2 additions
- New tables (`questions`, `quizzes`, `assignments`, `class_scores`, `videos`, `content`) all have Row Level Security on. Only an admin can create, change or delete them. Logged-in, approved students can read questions, quizzes, videos and lesson content (they need them to play), and only see tasks meant for them. Class scores are only visible to the student they belong to and to the admin.
- Links and picture addresses must start with `https://` (checked in the database and in the browser). Colours are only applied if they are real `#rrggbb` values, so the look-and-feel settings cannot inject code.
- The Content Security Policy now allows pictures from any `https:` address (for question pictures, video thumbnails and a background picture) and embedded videos only from `youtube-nocookie.com`. Scripts are still only allowed from this site and Cloudflare Turnstile.
- Quiz answers are sent to the browser so quizzes work offline-fast. That is fine for practice quizzes; do not use the website for high-stakes secret exams.

## Version 3 additions (December 2026)
- Looper recordings live in a **private** Storage bucket (`recordings`): MP3 only, 10 MB per file, 60 per student. Each student can only upload into, read and delete their own folder; the teacher can read and delete all. Students cannot write the teacher's note.
- Table permissions are now granted explicitly (newer Supabase projects no longer do this automatically). Visitors who are not logged in can only read `settings`. Truncate rights are removed from the public roles. `chat_usage` is server-only.
- Tested on the live database (in a transaction that was rolled back): students could not give themselves points, become admin, change their grade, edit settings or questions, list other students or emails, save results for someone else, fake a score above the maximum, or see, rename or delete another student's results, progress, recordings or audio files. Visitors could not read profiles, results, recordings, the leaderboard or any audio.

## Version 4: invite-only sign-up
- Admin > Invites creates a personal link per student (64-character random code). Each link works once, can be locked to the student's email, expires (3 to 30 days), and can be cancelled.
- Enforced in the database sign-up trigger, so going around the website does not help: no valid invite, no account. Tested live: no invite, wrong email, reused link and cancelled link are all refused; a fake "admin" role in sign-up data is ignored.
- Before any admin exists, the first sign-up is allowed so the teacher can join. Make your account admin straight away.

## Password resets without email
- Admin > Students > 🔑 Reset password makes a one-time link through the `admin-reset` Edge Function. Only a logged-in admin can call it (checked on the server with the caller's own login, including the two-step code rule), and only from the website's own address.
- The link points at the site's reset page and carries a one-time code that is only used when the student taps "Continue", so WhatsApp or email link previews cannot use it up. It expires after one use or about an hour.

## Two-step login required + teacher approval (v5)
- Every account (teacher included) must set up two-step login (authenticator app) before using anything. Enforced in the database: without a two-step session, no data can be read or saved and admin tools refuse.
- New students: invite link > register > two-step set-up > the teacher is emailed (once) with a "Review and Accept" button and sees a red badge on Admin > the student can use the site only after Accept. Decline pauses the account.
- Teacher tools: Admin > Students > 📱 Reset two-step (lost phone) and 🔑 Reset password, both through server functions that check the caller is an admin with a two-step session.
- Approval email needs one of these Supabase Edge Function secrets: RESEND_API_KEY, or GMAIL_USER + GMAIL_APP_PASSWORD. Without them, the red badge in Admin still works.

## Update 4 Dec 2026
- Two-step login is now OPTIONAL (setting require_twostep = false) so students are not blocked. Anyone can still turn it on in My account; once on, it is asked at each new login.
- Sign-up is open from the main link (invite_only = false), but every new account waits for the teacher's Accept (require_approval = true). The approval email goes out as soon as they register (once email secrets are set).
