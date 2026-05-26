# Zmail — ZEEXAI Unified Communication Dashboard

A production-grade internal email CRM + unified communication dashboard built with React, Supabase, and the Gmail API.

> **Status**: Phase 1 Complete (Project Foundation) — Building incrementally toward a full-featured email platform.

---

## What Is This?

Zmail replaces Gmail's web UI for the ZEEXAI team. Instead of switching between Gmail tabs and spreadsheets, everything lives in one dashboard:

- **Connect Gmail/Google Workspace accounts** via OAuth
- **Send, receive, and reply to emails** from the dashboard
- **View conversation threads** grouped by topic
- **Manage contacts** with business categories (Leads, Hot Leads, Vendors, Clients, etc.)
- **Search and filter** across all email and contact data
- **Track activity** with send/sync/failure logs
- **Analytics dashboard** with email stats and engagement metrics

---

## Tech Stack

| Layer | Technology | Why |
|-------|-----------|-----|
| **Frontend** | React 19 + TypeScript | Type-safe, component-based UI |
| **Bundler** | Vite 8 | Fast dev server, instant HMR |
| **Styling** | TailwindCSS v4 | Utility-first CSS, dark theme |
| **UI Components** | shadcn/ui (planned) + Lucide icons | Accessible, composable components |
| **Routing** | React Router v7 | Nested layouts, protected routes |
| **Global State** | Zustand | Lightweight, no boilerplate |
| **Server State** | TanStack Query (React Query) | Cache, auto-refetch, pagination |
| **Backend** | Supabase (Auth, DB, Edge Functions, Storage) | All-in-one BaaS |
| **Database** | PostgreSQL (via Supabase) | Relational, RLS, full-text search |
| **Email API** | Gmail API v1 | Read/send/sync via Edge Functions |
| **Hosting** | Vercel (planned) | Zero-config deploys |

---

## Project Structure

```
c:\anu\Zmail\
├── public/                          # Static assets
├── src/
│   ├── assets/                      # Images, logos, SVGs
│   ├── components/                  # Shared UI components (shadcn/ui lives here)
│   │   └── ui/                      # shadcn/ui generated components
│   ├── config/
│   │   └── supabase.ts              # Supabase client singleton
│   ├── features/                    # Feature-based modules (domain-driven)
│   │   ├── auth/                    # Authentication (login, signup, session)
│   │   │   ├── components/          # LoginForm, SignupForm, etc.
│   │   │   └── hooks/               # useAuth, useSession
│   │   ├── mail/                    # Email system (inbox, threads, compose)
│   │   │   ├── api/                 # Gmail API service functions
│   │   │   ├── components/          # InboxList, ThreadView, ComposeModal
│   │   │   └── hooks/               # useMails, useThreads, useCompose
│   │   ├── contacts/                # CRM contacts and organizations
│   │   │   ├── components/          # ContactCard, CategorySidebar
│   │   │   └── hooks/               # useContacts
│   │   └── dashboard/               # Analytics and dashboard widgets
│   │       └── components/          # AnalyticsCard, ActivityFeed
│   ├── hooks/                       # Global shared hooks
│   ├── layouts/
│   │   ├── AppLayout.tsx            # Main shell: sidebar + topbar + Outlet
│   │   └── AuthLayout.tsx           # Centered auth card with gradient background
│   ├── lib/
│   │   └── utils.ts                 # cn() class merger (Tailwind utility)
│   ├── pages/
│   │   ├── DashboardPage.tsx        # Home — stat cards, quick actions, activity feed
│   │   ├── InboxPage.tsx            # Email inbox — split-panel thread list + detail
│   │   ├── LoginPage.tsx            # Auth — Google OAuth + email/password
│   │   ├── SignupPage.tsx           # Auth — registration with validation
│   │   ├── ContactsPage.tsx         # CRM — contacts with category tabs
│   │   ├── SettingsPage.tsx         # App settings and account management
│   │   └── PlaceholderPages.tsx     # Sent, Starred, Drafts, Labels, Logs
│   ├── store/
│   │   └── useAppStore.ts           # Zustand global state (sidebar, compose, account)
│   ├── types/                       # Global TypeScript types
│   ├── utils/
│   │   └── formatters.ts            # Date, initials, truncation, number formatting
│   ├── App.tsx                      # React Router definitions + TanStack Query provider
│   ├── main.tsx                     # Entry point — renders App into #root
│   ├── index.css                    # Design system (theme, animations, glass effects)
│   └── theme.css                    # shadcn/ui CSS variable mappings
├── supabase/
│   ├── migrations/                  # SQL schema migration files
│   └── functions/                   # Supabase Edge Functions (Gmail proxy)
├── .env.example                     # Environment variable template
├── .env.local                       # Local secrets (gitignored)
├── index.html                       # HTML entry point
├── vite.config.ts                   # Vite config (Tailwind plugin + path alias)
├── tsconfig.json                    # TypeScript project references
├── tsconfig.app.json                # App-level TypeScript config with @/* paths
└── package.json                     # Dependencies and scripts
```

### Architecture Principles

- **Feature-based organization**: Code grouped by domain (`features/mail/`, `features/auth/`), not by type
- **Layouts with Outlet**: Sidebar stays mounted across page navigations — only content swaps
- **Zustand for UI state**: Sidebar collapsed, compose modal open, active account
- **TanStack Query for server state**: Emails, threads, contacts — auto-cached and refetched
- **All Gmail API calls go through Supabase Edge Functions** — tokens never touch the browser
- **RLS on every table** — users only see their own data

---

## Design System

Dark-themed with a premium SaaS aesthetic:

| Token | Value | Usage |
|-------|-------|-------|
| `surface-0` | `#07080a` | Page background |
| `surface-50` | `#0c0d10` | Sidebar background |
| `surface-100` | `#111318` | Card backgrounds |
| `surface-200` | `#1a1d25` | Hover states |
| `brand-500` | `#6366f1` | Primary accent (indigo) |
| `brand-600` | `#4f46e5` | Buttons, active nav |
| `text-primary` | `#f1f3f9` | Main text |
| `text-secondary` | `#8b92a5` | Subdued text |
| `text-muted` | `#5b6178` | Placeholder, disabled |
| `success` | `#10b981` | Positive indicators |
| `danger` | `#ef4444` | Errors, destructive |

**Font**: Inter (Google Fonts)
**Effects**: Glassmorphism (`.glass`), fade-in animations, gradient text

---

## Routes

| Path | Page | Layout |
|------|------|--------|
| `/` | DashboardPage | AppLayout (sidebar + topbar) |
| `/inbox` | InboxPage | AppLayout |
| `/sent` | SentPage | AppLayout |
| `/starred` | StarredPage | AppLayout |
| `/drafts` | DraftsPage | AppLayout |
| `/contacts` | ContactsPage | AppLayout |
| `/labels` | LabelsPage | AppLayout |
| `/logs` | LogsPage | AppLayout |
| `/settings` | SettingsPage | AppLayout |
| `/login` | LoginPage | AuthLayout (centered card) |
| `/signup` | SignupPage | AuthLayout |

---

## Environment Variables

```env
# Supabase (required)
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key

# Google OAuth (configured in Supabase Dashboard, NOT in frontend)
# GOOGLE_CLIENT_ID=601541050836-xxx.apps.googleusercontent.com
# GOOGLE_CLIENT_SECRET=your-secret
```

---

## Database Schema (Planned — Phase 3)

```
mail_accounts    — Connected Gmail/Workspace accounts + OAuth tokens
email_threads    — Grouped conversations (gmail_thread_id, subject, participants)
emails           — Individual messages (from, to, cc, body, attachments)
contacts         — CRM contacts (name, email, company, category, tags)
labels           — Custom user labels with colors
attachments      — File metadata + Supabase Storage paths
drafts           — Auto-saved email drafts
activity_logs    — Audit trail (email_sent, email_read, sync events)
```

All tables use UUID primary keys, RLS policies, and proper indexes.

---

## Build Roadmap

| Phase | Status | What It Delivers |
|-------|--------|------------------|
| **1. Project Foundation** | ✅ Done | App shell, routing, design system, all pages |
| **2. Authentication** | ✅ Done | Supabase Auth, Google OAuth, protected routes, sessions |
| **3. Gmail + Inbox** | ✅ Done | Gmail OAuth, real inbox sync, thread view, account filtering |
| **4. Send & Reply** | ✅ Done | Compose modal, reply from thread, Ctrl+Enter send, Cc/Bcc |
| **5. Sent/Starred/Drafts** | ✅ Done | Real Gmail data on Sent, Starred, Drafts pages |
| **6. Contacts CRM** | ✅ Done | Auto-extracted contacts from email, categories, search |
| **7. Labels & Logs** | ✅ Done | Custom label management, activity timeline from inbox |
| **8. Global Search** | ✅ Done | Search bar queries Gmail API, results in inbox |

---

## Getting Started

```bash
# 1. Install dependencies
cd c:\anu\Zmail
npm install

# 2. Set up environment
# Copy .env.example to .env.local and fill in your Supabase credentials

# 3. Start dev server
npm run dev
# → Opens at http://localhost:5173/

# 4. Build for production
npm run build
```

---

## External Services

### Supabase
- **Dashboard**: https://supabase.com/dashboard
- **Needed**: Project URL + Anon Key (in `.env.local`)
- **Used for**: Auth, PostgreSQL database, Edge Functions, Storage

### Google Cloud Console
- **Dashboard**: https://console.cloud.google.com
- **API enabled**: Gmail API
- **OAuth Client ID**: `601541050836-6qh7fvr2ab6fmek42socb2vgh9go05sc.apps.googleusercontent.com`
- **OAuth type**: Web application → User data
- **Scopes needed**: `gmail.readonly`, `gmail.send`, `gmail.modify`
- **Status**: Testing mode (add test users manually)

---

## Key Decisions & Patterns

1. **Why Zustand over Redux?** — Zero boilerplate, just create a store and use it. Perfect for our scale.
2. **Why TanStack Query for emails?** — Auto-caching, background refetching, pagination built in. Don't reinvent server-state management.
3. **Why Edge Functions for Gmail?** — OAuth tokens must stay on the server. Frontend never sees access/refresh tokens.
4. **Why feature-based folders?** — `features/mail/` keeps all mail-related code together. Easier to navigate than a flat `components/` folder with 50 files.
5. **Why dark theme first?** — Professional SaaS feel. Light theme can be added later via CSS variable toggle.
