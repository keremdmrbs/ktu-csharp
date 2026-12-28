[![Vercel](https://img.shields.io/badge/vercel-live-black?logo=vercel)](https://ktu-csharp.vercel.app/)

# KTÜ Bilgisayar Programcılığı — C# Lecture Notes Platform

A self-built, license-gated study platform for the "Programming Fundamentals" (C#) course at Karadeniz Technical University — weekly lessons, coding exercises with an in-browser output simulator, quizzes, and exam prep, backed by Firebase and secured through a server-enforced license system.

**Live site:** [ktu-csharp.vercel.app](https://ktu-csharp.vercel.app/)
> **Demo Access:** Try the platform with the public demo key `KTU-DEMO-2027` (unlocks Week 1's first lesson, coding tasks, and quizzes in trial mode).

---

## What it does

- **Week-by-week C# lessons** covering the course syllabus (variables, operators, conditionals, loops, arrays, sorting, etc.), unlocked progressively as the term advances.
- **In-browser code practice** with a lightweight C# output simulator that gives instant feedback on short exercises without needing a real compiler or backend.
- **Weekly quizzes and a full exam-prep set** (coding tasks + a multi-question final test) covering the whole syllabus.
- **Study tools**: a mistake tracker, a "find the bug" exercise mode, and flashcards.
- **Exam schedule** view, synced live from the course calendar.
- **License-key access**: single-use keys for enrolled students and temporary multi-use class codes, each bound to a device.
- **Admin panel** (Firebase Auth-protected) for managing license keys, course content, the exam schedule, announcements, live presence/analytics, and IP rate-limit bans — all updating in real time.

## Architecture

This started as a single static `index.html`, with all content and license checks living entirely in the browser. It has since been re-architected around one rule: **nothing the license gate protects should ever reach a browser that hasn't passed the gate.**

- **Frontend** — vanilla JS (ES modules) + Tailwind, talking to Firebase only for public/admin-authenticated data.
- **License verification & content delivery** — a Vercel serverless function (`api/content.js`) using the Firebase Admin SDK. The valid-key list and the course content live only on the server; a client only ever receives content after its key, stored session or limited exam invitation has been verified server-side.
- **Google progress sync** — `api/progress.js` verifies Firebase ID tokens and stores merged lesson progress, quiz results, study state, and personal notes in `user_progress/{uid}`. Demo and non-Google sessions remain local-only; Firestore rules are unchanged.
- **Firestore Security Rules** — lock content/license collections (`course_content`, `access_keys`, `temp_keys`, `rate_limits`) to the admin UID; only the authenticated admin panel uses these collections directly. Per-user progress is also server-only through the Admin SDK.
- **Abuse protection** — per-IP rate limiting on the license endpoint, escalating to a 24-hour auto-expiring ban (with a manual "unban" control in the admin panel) after repeated failed attempts.
- **Realtime admin sync** — the admin panel still gets Firestore's live listeners for instant updates across keys, content, and presence, since it's authenticated and rule-scoped.

## Exam invitations

In `#admin`, open **Sınav misafir erişimi**. Create a link, set start and end in Türkiye time, then enable sharing. Newly created and rotated links start disabled. Copy the URL from the domain that students will use. Each host has its own admin-only `course_content/exam_invite_<host>` document, so a preview link does not enable production.

Anyone with the link during its active window receives only final preparation tasks and questions. Full licenses take precedence. Expiry is checked on the server and in the page. Open pages recheck every 30 seconds for early closure or rotation. Content already downloaded cannot be recalled. The count estimates distinct browser IDs per link, not verified individuals. Hashed visit records in the document’s `visits` subcollection carry an `expiresAt` date. Automatic deletion requires a Firestore TTL policy if desired.

## Tech stack

`JavaScript (ES modules)` · `Tailwind CSS` · `Firebase (Firestore, Auth, Admin SDK)` · `Vercel (static hosting + serverless functions)`

## Project structure

```
.
├── index.html          # Markup & layout
├── style.css           # Styling
├── script.js           # App logic: UI, state, Firestore client, admin panel
├── api/
│   ├── content.js      # Serverless function: license verification + content delivery
│   └── progress.js     # Serverless function: authenticated per-user progress sync
└── package.json
```

## Development workflow

- Start from the `development` branch and push changes there, not directly to `main`.
- Review the latest Vercel preview deployment and check the GitHub Actions **Node.js tests** result.
- Open or update a pull request from `development` to `main`. The repository owner must approve the release by merging it; do not merge automatically.
- After merging, synchronize `development` with the latest `main` before starting the next change.

## Running locally

```bash
git clone https://github.com/keremdmrbs/ktu-csharp.git
cd ktu-csharp
npm install
```

The serverless function needs these environment variables (set them in your Vercel project settings, never in the repo):

| Variable | Purpose |
|---|---|
| `FIREBASE_SERVICE_ACCOUNT` | JSON service-account credentials for the Firebase Admin SDK |
| `VALID_KEY_HASHES` | Comma-separated SHA-256 hashes of valid single-use license keys |
| `DEMO_KEY_ENABLED` | Set to `true` to enable the demo license; otherwise the demo key is disabled |
| `DEMO_KEY_HASH` | SHA-256 hash of the normalized demo key `KTU-DEMO-2027` |

You'll also need your own Firebase project (Firestore + Auth enabled), the corresponding web config in `script.js`, and Google as an enabled sign-in provider in Firebase Authentication. Add the local and deployed hostnames to Firebase's authorized domains.

## Note on content

Lesson content, quizzes, and exam materials are intentionally not included/readable in this repo's history — they're served exclusively through the license-gated API described above.

---

Built and maintained by [Kerem](https://github.com/keremdmrbs).

<img width="2150" height="1516" alt="pasted-1798302839520-framed" src="https://github.com/user-attachments/assets/adecbfac-8cea-457a-aa27-12aac2ea886b" />
<img width="2150" height="1516" alt="pasted-1798303305751-framed" src="https://github.com/user-attachments/assets/ea79d494-ea50-4292-9a0d-8be89c54ea18" />
<img width="2150" height="1516" alt="pasted-1798303336101-framed" src="https://github.com/user-attachments/assets/eb31fe42-677b-402f-ad53-307923ccccae" />
<img width="2150" height="1516" alt="pasted-1798303370837-framed" src="https://github.com/user-attachments/assets/62180b50-c99a-4b14-ba15-c80439718996" />
