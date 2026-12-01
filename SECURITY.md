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
