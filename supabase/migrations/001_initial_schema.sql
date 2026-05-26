-- ============================================================
-- MIGRATION 001: Initial Schema for Zmail
-- ============================================================
--
-- RUN THIS: Go to Supabase Dashboard → SQL Editor → paste and run
--
-- TABLES CREATED:
-- 1. mail_accounts  — Connected Gmail accounts + OAuth tokens
-- 2. email_threads  — Grouped conversations
-- 3. emails         — Individual messages
-- 4. contacts       — Business contacts / CRM
-- 5. labels         — Custom user labels
-- 6. attachments    — File metadata
-- 7. activity_logs  — Audit trail
--
-- SECURITY: Every table has Row Level Security (RLS) enabled.
-- Users can only see their own data.
-- ============================================================

-- ──────────────────────────────────────────
-- 1. MAIL ACCOUNTS
-- Stores connected Gmail/Workspace accounts
-- and their OAuth tokens for API access.
-- ──────────────────────────────────────────
CREATE TABLE IF NOT EXISTS mail_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  email TEXT NOT NULL,
  display_name TEXT,
  provider TEXT DEFAULT 'google',
  access_token TEXT,
  refresh_token TEXT,
  token_expires_at TIMESTAMPTZ,
  is_default BOOLEAN DEFAULT false,
  last_sync_at TIMESTAMPTZ,
  sync_status TEXT DEFAULT 'never',  -- 'never', 'syncing', 'synced', 'error'
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, email)
);

-- ──────────────────────────────────────────
-- 2. EMAIL THREADS
-- Groups emails into conversations.
-- Gmail already groups by thread_id.
-- ──────────────────────────────────────────
CREATE TABLE IF NOT EXISTS email_threads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  gmail_thread_id TEXT NOT NULL,
  mail_account_id UUID REFERENCES mail_accounts(id) ON DELETE CASCADE NOT NULL,
  subject TEXT,
  snippet TEXT,
  last_message_at TIMESTAMPTZ,
  is_read BOOLEAN DEFAULT false,
  is_starred BOOLEAN DEFAULT false,
  is_archived BOOLEAN DEFAULT false,
  label_ids TEXT[] DEFAULT '{}',
  participant_emails TEXT[] DEFAULT '{}',
  message_count INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(mail_account_id, gmail_thread_id)
);

-- ──────────────────────────────────────────
-- 3. EMAILS
-- Individual email messages within threads.
-- ──────────────────────────────────────────
CREATE TABLE IF NOT EXISTS emails (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  gmail_message_id TEXT NOT NULL,
  thread_id UUID REFERENCES email_threads(id) ON DELETE CASCADE NOT NULL,
  mail_account_id UUID REFERENCES mail_accounts(id) ON DELETE CASCADE NOT NULL,
  from_email TEXT NOT NULL,
  from_name TEXT,
  to_emails TEXT[] DEFAULT '{}',
  cc_emails TEXT[] DEFAULT '{}',
  bcc_emails TEXT[] DEFAULT '{}',
  subject TEXT,
  body_text TEXT,
  body_html TEXT,
  snippet TEXT,
  is_read BOOLEAN DEFAULT false,
  is_starred BOOLEAN DEFAULT false,
  is_draft BOOLEAN DEFAULT false,
  is_sent BOOLEAN DEFAULT false,
  has_attachments BOOLEAN DEFAULT false,
  label_ids TEXT[] DEFAULT '{}',
  gmail_date TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(mail_account_id, gmail_message_id)
);

-- ──────────────────────────────────────────
-- 4. CONTACTS
-- Business contacts extracted from emails
-- or manually created.
-- ──────────────────────────────────────────
CREATE TABLE IF NOT EXISTS contacts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  email TEXT NOT NULL,
  name TEXT,
  company TEXT,
  category TEXT DEFAULT 'general',
  tags TEXT[] DEFAULT '{}',
  notes TEXT,
  last_contacted_at TIMESTAMPTZ,
  email_count INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, email)
);

-- ──────────────────────────────────────────
-- 5. LABELS
-- Custom user-created labels for organizing.
-- ──────────────────────────────────────────
CREATE TABLE IF NOT EXISTS labels (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  color TEXT DEFAULT '#6366f1',
  icon TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ──────────────────────────────────────────
-- 6. ATTACHMENTS
-- File metadata for email attachments.
-- ──────────────────────────────────────────
CREATE TABLE IF NOT EXISTS attachments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email_id UUID REFERENCES emails(id) ON DELETE CASCADE NOT NULL,
  filename TEXT NOT NULL,
  mime_type TEXT,
  size_bytes BIGINT DEFAULT 0,
  gmail_attachment_id TEXT,
  storage_path TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ──────────────────────────────────────────
-- 7. ACTIVITY LOGS
-- Tracks all user actions for audit trail.
-- ──────────────────────────────────────────
CREATE TABLE IF NOT EXISTS activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  action TEXT NOT NULL,
  entity_type TEXT,
  entity_id UUID,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now()
);


-- ============================================================
-- INDEXES (for fast queries)
-- ============================================================

CREATE INDEX IF NOT EXISTS idx_mail_accounts_user ON mail_accounts(user_id);
CREATE INDEX IF NOT EXISTS idx_threads_account ON email_threads(mail_account_id);
CREATE INDEX IF NOT EXISTS idx_threads_last_msg ON email_threads(last_message_at DESC);
CREATE INDEX IF NOT EXISTS idx_threads_read ON email_threads(is_read);
CREATE INDEX IF NOT EXISTS idx_emails_thread ON emails(thread_id);
CREATE INDEX IF NOT EXISTS idx_emails_account ON emails(mail_account_id);
CREATE INDEX IF NOT EXISTS idx_emails_date ON emails(gmail_date DESC);
CREATE INDEX IF NOT EXISTS idx_emails_from ON emails(from_email);
CREATE INDEX IF NOT EXISTS idx_contacts_user ON contacts(user_id);
CREATE INDEX IF NOT EXISTS idx_contacts_category ON contacts(category);
CREATE INDEX IF NOT EXISTS idx_activity_user ON activity_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_activity_created ON activity_logs(created_at DESC);


-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================
-- Every user can only access their own data.
-- This is the CORE security layer in Supabase.

ALTER TABLE mail_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE email_threads ENABLE ROW LEVEL SECURITY;
ALTER TABLE emails ENABLE ROW LEVEL SECURITY;
ALTER TABLE contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE labels ENABLE ROW LEVEL SECURITY;
ALTER TABLE attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;

-- Mail Accounts: users see only their own accounts
CREATE POLICY "Users manage own mail accounts"
  ON mail_accounts FOR ALL
  USING (auth.uid() = user_id);

-- Threads: users see threads from their own mail accounts
CREATE POLICY "Users see own threads"
  ON email_threads FOR ALL
  USING (mail_account_id IN (
    SELECT id FROM mail_accounts WHERE user_id = auth.uid()
  ));

-- Emails: users see emails from their own mail accounts
CREATE POLICY "Users see own emails"
  ON emails FOR ALL
  USING (mail_account_id IN (
    SELECT id FROM mail_accounts WHERE user_id = auth.uid()
  ));

-- Contacts: users manage their own contacts
CREATE POLICY "Users manage own contacts"
  ON contacts FOR ALL
  USING (auth.uid() = user_id);

-- Labels: users manage their own labels
CREATE POLICY "Users manage own labels"
  ON labels FOR ALL
  USING (auth.uid() = user_id);

-- Attachments: users see attachments from their own emails
CREATE POLICY "Users see own attachments"
  ON attachments FOR ALL
  USING (email_id IN (
    SELECT e.id FROM emails e
    JOIN mail_accounts ma ON e.mail_account_id = ma.id
    WHERE ma.user_id = auth.uid()
  ));

-- Activity Logs: users see their own logs
CREATE POLICY "Users see own logs"
  ON activity_logs FOR ALL
  USING (auth.uid() = user_id);


-- ============================================================
-- HELPER FUNCTION: Get email stats for dashboard
-- ============================================================
CREATE OR REPLACE FUNCTION get_email_stats(p_user_id UUID)
RETURNS JSON
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT json_build_object(
    'total_emails', (
      SELECT count(*) FROM emails e
      JOIN mail_accounts ma ON e.mail_account_id = ma.id
      WHERE ma.user_id = p_user_id
    ),
    'unread', (
      SELECT count(*) FROM email_threads et
      JOIN mail_accounts ma ON et.mail_account_id = ma.id
      WHERE ma.user_id = p_user_id AND NOT et.is_read
    ),
    'sent_today', (
      SELECT count(*) FROM activity_logs
      WHERE user_id = p_user_id
        AND action = 'email_sent'
        AND created_at > CURRENT_DATE
    ),
    'total_contacts', (
      SELECT count(*) FROM contacts WHERE user_id = p_user_id
    ),
    'accounts_connected', (
      SELECT count(*) FROM mail_accounts WHERE user_id = p_user_id
    )
  );
$$;
