# Adheesh Guitar Academy

A secure guitar-teaching website: lessons from Debut to Grade 8, 28 types of games, songs, Rockschool and Trinity exam songs and practice videos, a tuner, theory, a studio, tests with marks, saved results, class points and class scores, a leaderboard, tasks you give to students, a quiz builder and question bank, a chat helper and an admin area where you can change almost everything without touching code.

**You do not need your own server.** Three free services do the work:

| Service | What it does | Cost |
|---|---|---|
| **Supabase** | Log in, sign up, email, database, security rules, the optional AI chat function | Free plan |
| **Cloudflare Pages** | Hosts the website (HTTPS, fast worldwide) | Free plan |
| **GitHub** | Stores the code; Cloudflare redeploys automatically when you change it | Free |

Optional: **Gmail** or **Resend** to send emails (required, see step 4), **Google AI Studio** for the AI chat helper, **Cloudflare Turnstile** to block bots.

Nothing here needs a Claude subscription. Once it is set up it runs on its own.

---

## Folder guide

```
public/                 The website (this folder is what gets hosted)
  index.html            Home page
  login.html, signup.html, forgot.html, reset.html
  app.html              Lessons, songs, studio, tests (the teaching hub)
  account.html          Student: points, results, progress, password, two-step login
  leaderboard.html      Class leaderboard
  admin.html            Admin: students, results, settings, chatbot answers
  points.html           Admin: give points after each lesson
  js/config.js          <- placeholders only; real Supabase details come from GitHub secrets
  js/faq-data.js        Built-in chatbot answers (edit to add your own)
  hub/                  Lesson content and tools
  _headers              Security headers for Cloudflare
supabase/schema.sql     Database tables and security rules (run once)
supabase/functions/chat/index.ts   Optional AI chat function
.github/workflows/keep-awake.yml   Stops the free database from sleeping
```

---

## Step by step (about 45 minutes)

### 1. Create free accounts
- GitHub: https://github.com/signup
- Supabase: https://supabase.com (sign in with GitHub)
- Cloudflare: https://dash.cloudflare.com/sign-up

Turn on two-step login (2FA) for all three accounts. They protect everything else.

### 2. Create the Supabase project
1. Supabase > **New project**. Name: `adheesh-guitar-academy`. Region: **Southeast Asia (Singapore)**.
2. Create a strong database password and keep it in a password manager.
3. Wait for the project to start (about 2 minutes).

### 3. Create the database and security rules
1. Supabase > **SQL Editor** > **New query**.
2. Open `supabase/schema.sql`, copy everything, paste it, press **Run**. You should see "Success".

**Already ran it before?** Run the whole file again after every update. It is safe to re-run: it keeps your students, results and points, and adds anything new (for example the question bank, quizzes, tasks, class scores, videos and look-and-feel tables).

**Looper recordings (December 2026 update):** re-running the file also creates the private `recordings` storage bucket (MP3 only, 10 MB per file, 60 recordings per student). Students only see their own recordings; you see everyone's on Admin → 🎵 Recordings and can leave a note.

This creates the tables and switches on Row Level Security, so each student can only see their own data and only you can give points or change settings.

### 4. Set up email (required for students to sign up)
Supabase's built-in email only sends to members of your Supabase team, so students would never get their confirmation emails. Connect a free sender:

**Option A: Gmail (no domain needed).**
1. Use a Gmail account for the academy, e.g. `adheeshguitaracademy@gmail.com`. Turn on 2-Step Verification on it.
2. Google Account > Security > **App passwords** > create one called "Supabase". Copy the 16 letters.
3. Supabase > **Authentication** > **Emails** > **SMTP Settings** > enable **Custom SMTP**:
   - Sender email: your Gmail address. Sender name: `Adheesh Guitar Academy`
   - Host `smtp.gmail.com`, Port `465`, Username: your Gmail address, Password: the app password.

**Option B: your own domain (more professional).** Buy a domain (about $10 a year, e.g. through Cloudflare), then use Resend (free 100 emails a day) and follow Resend's "Supabase SMTP" guide.

Then edit the email wording: **Authentication > Emails > Templates** (for example, change "Confirm your signup" to "Welcome to Adheesh Guitar Academy").

### 5. Auth security settings
Supabase > **Authentication**:
- **Sign In / Providers > Email**: Email enabled, **Confirm email ON**, **Secure email change ON**, minimum password length **10**, password requirements **letters and digits**.
- **Multi-Factor**: TOTP (authenticator app) enabled. It is on by default.
- Leave the other providers off unless you need them.

### 6. Put your Supabase details in the website
1. Supabase > **Project Settings > API Keys**. Copy the **Project URL** and the **Publishable key** (or the legacy **anon public** key).
2. Do NOT paste them into `public/js/config.js`. Instead, on GitHub go to **Settings > Secrets and variables > Actions > New repository secret** and add `SUPABASE_URL` (the Project URL) and `SUPABASE_ANON_KEY` (the publishable key). The publish workflow fills them in when the site is built, so they never sit in the code. (For testing on your own computer you can type them into config.js, but do not commit that.)
3. **Never** paste the `service_role` or `secret` key anywhere in the website.

The publishable/anon key is meant to be public. The security rules from step 3 are what protect the data.

### 7. Put the code on GitHub
Easiest way, no programming tools needed:
1. GitHub > **New repository** > name `adheesh-guitar-academy` > **Private** > Create.
2. On the new repo page click **uploading an existing file**, drag in **everything inside this folder** (including the hidden `.github` folder, `public`, `supabase`, `README.md`) and press **Commit changes**.

(If you use Git: `git init`, `git add .`, `git commit -m "First version"`, then push.)

### 8. Publish with Cloudflare Pages
1. Cloudflare > **Workers & Pages** > **Create** > **Pages** > **Connect to Git** > choose the repository.
2. Build settings: Framework preset **None**, Build command **(leave empty)**, Build output directory **`public`**.
3. **Save and Deploy**. You get an address like `https://adheesh-guitar-academy.pages.dev`.

Every time you change a file on GitHub, Cloudflare updates the site within a minute.

### Option: GitHub Pages instead of Cloudflare
1. Repo **Settings > Pages > Build and deployment > Source: GitHub Actions** (not "Deploy from a branch").
2. Open the **Actions** tab > "Publish website to GitHub Pages" > **Run workflow** (it also runs on every push).
3. Your address: `https://adheesh987.github.io/Guitar-class-website/`. Use it in Supabase URL Configuration (Site URL, plus `login.html`, `reset.html`, `account.html` after it as Redirect URLs).
GitHub Pages cannot send the `_headers` security headers, so each page carries its own security policy and a frame guard instead. On a free GitHub plan the repo must stay public for Pages.

### 9. Tell Supabase your website address
Supabase > **Authentication > URL Configuration**:
- **Site URL**: `https://adheesh-guitar-academy.pages.dev` (your address)
- **Redirect URLs**: add
  - `https://adheesh-guitar-academy.pages.dev/login.html`
  - `https://adheesh-guitar-academy.pages.dev/reset.html`
  - `https://adheesh-guitar-academy.pages.dev/account.html`

### 10. Make yourself the admin
1. Open your website, **Sign up** with your own email, and confirm it from your inbox.
2. Supabase > **SQL Editor**, run (with your email):
   ```sql
   update public.profiles set role = 'admin'
   where id = (select id from auth.users where email = 'YOUR-EMAIL@example.com');
   ```
3. Log out and in again. You now see **Class points** and **Admin** in the menu.
4. Go to **My account > Password and security > Set up two-step login**. Do this for the admin account. Once it is on, admin powers only work after the 6-digit code.

### 11. Keep the free database awake
Free Supabase projects pause after a week with no activity (for example in school holidays). The included GitHub Action prevents that:
1. GitHub repo > **Settings > Secrets and variables > Actions > New repository secret**:
   - `SUPABASE_URL` = your Project URL
   - `SUPABASE_ANON_KEY` = the publishable/anon key
2. **Actions** tab > enable workflows > **Keep Supabase awake** > **Run workflow** once to test.

You're live. Share the link with your students.

---

## Optional extras

### A. Block sign-up bots (Cloudflare Turnstile, free)
1. Cloudflare > **Turnstile** > **Add widget**, domain = your site address, mode **Managed**.
2. Put the **Site key** in `public/js/config.js` (`TURNSTILE_SITE_KEY`).
3. Supabase > **Authentication > Attack Protection** > enable **CAPTCHA protection** > provider **Turnstile** > paste the **Secret key**.

### B. AI chat helper (free Gemini)
The chat helper always works with its built-in answers and the answers you add in **Admin > Chatbot answers**. The AI is only used for questions those can't answer.
1. Get a free API key at https://aistudio.google.com (Get API key). Note the exact model name shown there (for example a "Flash" model).
2. Supabase > **Edge Functions** > **Deploy a new function** > **Via Editor**. Name it `chat`. Paste all of `supabase/functions/chat/index.ts`. Deploy. Keep "Verify JWT" on.
3. Supabase > **Edge Functions > Secrets**, add:
   - `GEMINI_API_KEY` = your key
   - `ALLOWED_ORIGINS` = `https://adheesh-guitar-academy.pages.dev`
   - `GEMINI_MODEL` = the model id from AI Studio (optional, default `gemini-flash-latest`)
4. Website > **Admin > Settings** > tick **Let the chatbot use the free AI** > Save.

Limits built in: 15 AI questions per student per hour, 50 per day. Only the question text is sent to Google, never names or emails. On Google's free tier, prompts may be used to improve Google's products, so the privacy page tells students not to type personal details. If the AI is down or off, the chat falls back to the built-in answers.

### C. Your own domain
Buy one (e.g. `adheeshguitar.com`), then Cloudflare Pages > your project > **Custom domains**. Update the Supabase URL settings (step 9) and `ALLOWED_ORIGINS`.

---

## Using the admin area
Everything below is done in the website. You do not need to edit code or ask Claude.

- **Admin > Overview**: students, new sign-ups waiting, results this week.
- **Admin > Students**: change grade, approve, pause (ban) or make someone admin; **View** shows a student's results and points; download a CSV.
- **Admin > Tasks**: give a **quiz, game, video, lesson package or practice task** to the whole class, one grade, or chosen students, with an optional due date. Students see it in **My tasks** at the top of the Learn page. **Who did it** shows each student's status and score.
- **Admin > Quiz builder**: build a quiz by ticking built-in questions (grouped by grade and lesson), your own questions, or "auto questions" that are freshly made every time (note names, rhythm, chords, keys and more). Preview it, then give it as a task. You can also give a quiz-style game (Balloon Pop, Guitar Quest, Rock Star Ladder, True or False, Quick Fire) that uses your quiz's questions.
- **Admin > Question bank**: write your own questions (with an optional picture link), attach them to a lesson so they appear in that lesson's quiz and games, hide built-in questions, or press **Change** to make your own version of a built-in one. **Import many** lets you paste lots of questions from a spreadsheet.
- **Admin > Videos**: add YouTube links to Practice videos (by board, guitar type and grade), inside a lesson, or on an exam song's video button.
- **Admin > Lessons**: write a note at the top of any lesson package and choose which game it uses.
- **Admin > Look and feel**: website name and tagline, colours (with quick styles), light/dark/automatic lighting, a background picture, text size, and whether rhythm names are US (quarter note), UK (crotchet) or both.
- **Admin > Results**: every quiz, test, game and task result. Filter, **Edit** a score, delete, download CSV.
- **Admin > Settings**: require approval for new sign-ups, show or hide the leaderboard, announcement banner, home page welcome text, point categories, AI on or off.
- **Admin > Chatbot answers**: add your own Q&A (fees, lesson times, concert dates...).
- **Points and scores > Points**: pick the lesson date and category, then tap +1, +2, +5, +10 or -1 for each student, or type custom points and a comment and press **Save all**. **Undo** removes an award. Points feed the leaderboard.
- **Points and scores > Class scores**: enter marks for in-class work (for example a performance out of 20) for the whole class at once, with comments. Tick **Also give leaderboard points** to turn the score into points out of 10. Edit, delete or download as CSV. Students see their own class scores in **My account**.

Sign-ups are open (anyone with the link can join). To control who joins, tick **New sign-ups need my approval** in Admin > Settings. New accounts then wait until you approve them in Admin > Students.

## Backups
The Supabase free plan has no automatic backups. Once a month, download the CSVs from Admin > Students, Admin > Results and Points and scores > Class scores. For a full backup, Supabase > Database > Backups explains the options (or upgrade to Pro for daily backups).

## Changing the content
- Built-in chatbot answers: `public/js/faq-data.js`
- Lessons: `public/hub/lessons-*.js`; songs: `public/hub/songs.js`
- Colours: use **Admin > Look and feel** (no code needed). Fonts and detailed styles: `public/css/hub.css` and `public/css/site.css`
- Games: `public/hub/games.js`; practice videos built in: `public/hub/videos.js`

Edit on GitHub (pencil icon) > Commit, and Cloudflare redeploys.

## Testing on your own computer
From the `public` folder run `python3 -m http.server 8000`, open http://localhost:8000, and add `http://localhost:8000/*` to the Supabase Redirect URLs while testing.

## Homework uploads (videos and audio)
Students send homework from **Homework** in the menu; you watch and mark it in **Admin → 📤 Homework** (marks also go into Class scores and XP).
- Files go to the private Storage bucket `homework`, inside each student's own folder. Allowed: MP4, MOV, WEBM, M4V, 3GP, MKV, MP3, WAV, M4A, AAC, OGG, FLAC.
- **Free Supabase plan:** 50 MB per file and 1 GB storage in total. Bigger videos: the page offers to make a smaller copy in the browser (Chrome, Edge, Firefox, Android) or to share a Google Drive / unlisted YouTube / OneDrive link instead.
- **To allow files up to several GB:** upgrade the Supabase project to Pro, then in Storage → Settings raise the global file size limit and run
  `update storage.buckets set file_size_limit = 5368709120 where id = 'homework';` (5 GB), and change `LIMIT` at the top of `public/js/homework.js`.
- Delete marked homework now and then (Admin → Homework → Delete) to keep space free.
