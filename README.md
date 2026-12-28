# ☀️ Sunny AI

<p align="center">
  <strong>A little warmth, whenever you need someone to talk to.</strong>
  <br />
  A personal AI companion built around supportive conversations, continuity, and user-controlled memory.
</p>

<p align="center">
  <a href="https://sunny-ai-1.onrender.com">Live app</a> ·
  <a href="https://github.com/sannidhitirandas/SUNNY-AI">Source code</a>
</p>

---

## About Sunny

Sunny is a supportive AI companion designed to make everyday conversations feel a little more personal. Choose the kind of conversation you need, talk naturally, and shape the experience around your preferences.

The project includes a responsive React application, an Express API, Supabase authentication and cloud persistence, and an Android app built with Capacitor.

> You don't have to start over every time you come back.

## Features

- **Choose your conversation style** — listening, humour, encouragement, or an open-ended conversation.
- **AI-powered chat** — conversational context, recent chat history, typing and retry states, and streamed text responses where supported.
- **Image conversations** — attach an image and ask Sunny about it using the configured vision provider.
- **Document attachments** — share supported documents and spreadsheets for text extraction and discussion.
- **Memory controls** — manage saved memories and configure memory-related preferences.
- **Personalisation** — onboarding preferences, themes, chat wallpapers, and audio settings.
- **Reminders** — optional local check-ins, configurable reminder times, daily limits, and quiet hours on supported Android devices.
- **Privacy and safety** — account-scoped cloud data, privacy controls, grounding support, and safety resources.
- **Android support** — Capacitor integration for native file picking, keyboard behaviour, deep links, and local notifications.

## Preview

The interface uses a cosy dark-purple foundation with warm sunshine-yellow accents.

| UI role | Colour |
| --- | --- |
| Main background | `#100B22` |
| Secondary background | `#17102C` |
| Card surface | `#21163A` |
| Elevated surface | `#302149` |
| Input surface | `#1B1430` |
| Sunny yellow accent | `#FFD84D` |

## How the AI request flow works

Provider credentials are kept on the server and are not bundled into the web or Android client.

### Text conversations

1. The client sends a message to `POST /api/chat`.
2. The Express server uses Groq with `openai/gpt-oss-20b` as the primary text model.
3. A configured Groq alternative can be used where the server's fallback flow requires it.
4. The API returns a friendly retry response when a provider is temporarily unavailable or rate-limited.

### Image conversations

Image understanding uses a separate vision flow:

1. Sunny attempts the configured Gemini vision model (`GEMINI_MODEL`; default: `gemini-3.8-flash`).
2. If that route is unavailable, the server can use the OpenRouter vision fallback.
3. The fallback model is configurable in the server implementation; the current documented fallback is `nvidia/nemotron-3.5-super-vl:free`.

Provider model availability, free-tier limits, latency, and pricing can change. A free model does not guarantee uninterrupted or unlimited service.

### Documents

Supported text-based files are extracted on the server and included as context for the text conversation flow. Image attachments are sent through the vision flow.

## Tech stack

| Area | Technologies |
| --- | --- |
| Frontend | React 19, TypeScript, Vite |
| Styling | Tailwind CSS 4 |
| Backend | Node.js, Express 5 |
| Authentication & cloud data | Supabase Auth, PostgreSQL, Row Level Security |
| AI providers | Groq, Google Gemini, OpenRouter vision fallback |
| Android | Capacitor 8 |
| File processing | pdf-parse, Mammoth, SheetJS |
| Tests | Node.js test runner, tsx |

## Project structure

```text
SUNNY-AI/
├── android/                  # Native Android project
├── public/                   # Static assets and app resources
├── server/
│   └── fileAttachments.ts    # Attachment validation and extraction
├── src/
│   ├── components/           # Reusable UI and feature components
│   ├── context/               # Application state and providers
│   ├── lib/                   # API helpers and shared utilities
│   ├── screens/               # App screens and flows
│   ├── services/              # Auth, chat, memory, audio, and storage
│   ├── types/                 # Shared TypeScript types
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── supabase/
│   └── migrations/            # Ordered database migrations
├── tests/                     # Automated tests
├── server.ts                  # Express API and app server
├── capacitor.config.ts        # Capacitor configuration
├── package.json
└── README.md
```

## Run locally

### Prerequisites

- Node.js (current supported LTS recommended)
- npm
- A Supabase project
- API credentials for the AI providers you want to enable

### 1. Clone the repository

```bash
git clone https://github.com/sannidhitirandas/SUNNY-AI.git
cd SUNNY-AI
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Copy `.env.example` to `.env.local` and add your own values:

```env
# Server-side AI provider credentials
GROQ_API_KEY=your-groq-api-key
GEMINI_API_KEY=your-gemini-api-key

# Client-safe Supabase configuration
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your-supabase-publishable-key

# Optional server-side configuration
OPENROUTER_API_KEY=your-openrouter-api-key
GROQ_MODEL=openai/gpt-oss-120b
GEMINI_MODEL=gemini-3.8-flash
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
PORT=3000
```

Only add the variables for integrations you configure. Keep real credentials in local environment files or your hosting provider's secret settings. Never expose server keys with a `VITE_` prefix or commit them to Git.

### 4. Apply Supabase migrations

Run the SQL files in `supabase/migrations/` in numeric order using the Supabase SQL Editor. For an existing database, apply only migrations that have not already been run.

The Android authentication callback scheme is `sunnyai://auth/callback`. Configure the allowed redirect URLs in Supabase Authentication to match your development and deployed app URLs.

### 5. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

The development command starts the Express server with Vite middleware.

## Useful commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run lint` | Run the TypeScript check |
| `npm test` | Run automated tests |
| `npm run build` | Create a production build |
| `npm start` | Start the Express server |

## Android build

The Android project uses Capacitor. After configuring the environment and installing dependencies:

```bash
npm run build
npx cap sync android
npx cap open android
```

Build and test through Android Studio on an emulator or physical device. Pay particular attention to file picking, keyboard behaviour, deep links, and notification permissions.

| Setting | Value |
| --- | --- |
| App name | Sunny |
| Application ID | `com.sannidhitirandas.sunny` |
| Web assets | `dist` |

## Deployment

Sunny is configured to run as a Node.js web service. For a Render-style deployment, use:

**Build command**

```bash
npm install && npm run build
```

**Start command**

```bash
npm start
```

Set the required environment variables in the hosting dashboard. The server uses the platform-provided `PORT` and serves the production frontend from `dist/`.

The health endpoint is:

```http
GET /api/health
```

It reports server and provider configuration status; it does not guarantee that external AI providers are currently available.

## Attachments

The server accepts up to **3 files per message**, with a maximum of **50 MB per file** and **50 MB combined** after decoding.

| File category | Supported formats |
| --- | --- |
| Documents | PDF, DOCX, TXT, Markdown |
| Data & spreadsheets | CSV, JSON, XLS, XLSX |
| Images | PNG, JPG/JPEG, WebP |

Extracted document text is limited to 30,000 characters per file and 80,000 characters combined. Files are validated and processed on the server. Do not upload sensitive content unless you are comfortable sharing it with the AI provider configured for the app.

## Privacy & security notes

- Supabase Row Level Security (RLS) is used to protect user-scoped cloud data. Keep policies enabled and test account isolation.
- The Supabase publishable key is intended for client use; the service-role key must remain server-only.
- Keep Groq, Gemini, and OpenRouter API keys on the server.
- Never commit `.env.local`, credentials, or secret files.
- Uploaded file content is treated as untrusted input and should never be treated as executable instructions.
- The current API rate limiter is in-memory and per server process; it is basic abuse protection, not a distributed quota system.
- Review provider privacy terms and availability before enabling a provider in production.

## Before a public release

A successful build does not by itself establish production readiness. Before releasing, test:

- Sign-up, sign-in, password reset, OAuth, and session restoration.
- User-data isolation across separate accounts.
- Memory and preference controls, including deletion.
- Image and document uploads, invalid files, size limits, and provider failures.
- Android deep links, file picker, keyboard, back navigation, and notification permissions.
- `npm run lint`, `npm test`, and `npm run build` on the release commit.
- A signed Android App Bundle on a testing track.
- Privacy policy, terms, support contact, and user-data request handling.

## License

See [LICENSE](LICENSE) for license information.
