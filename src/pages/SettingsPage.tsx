/**
 * ============================================================
 * SETTINGS PAGE — src/pages/SettingsPage.tsx
 * ============================================================
 *
 * Placeholder settings page. Will contain:
 * - Connect Gmail accounts
 * - Profile settings
 * - Notification preferences
 * - Theme toggle (dark/light)
 * ============================================================
 */

import { Settings, Mail, User, Bell, Palette } from 'lucide-react'

const SETTING_SECTIONS = [
  {
    icon: Mail,
    title: 'Email Accounts',
    description: 'Connect and manage your Gmail or Google Workspace accounts',
    action: 'Connect Gmail',
    color: 'text-brand-400',
  },
  {
    icon: User,
    title: 'Profile',
    description: 'Update your name, avatar, and personal details',
    action: 'Edit Profile',
    color: 'text-emerald-400',
  },
  {
    icon: Bell,
    title: 'Notifications',
    description: 'Configure email alerts and desktop notifications',
    action: 'Configure',
    color: 'text-amber-400',
  },
  {
    icon: Palette,
    title: 'Appearance',
    description: 'Customize theme, colors, and display preferences',
    action: 'Customize',
    color: 'text-pink-400',
  },
]

export default function SettingsPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 p-6">
      <div className="animate-fade-in">
        <div className="flex items-center gap-3">
          <Settings className="h-6 w-6 text-text-muted" />
          <h2 className="text-xl font-bold text-text-primary">Settings</h2>
        </div>
        <p className="mt-1 text-sm text-text-secondary">
          Manage your account, connected services, and preferences
        </p>
      </div>

      <div className="space-y-3">
        {SETTING_SECTIONS.map((section, i) => (
          <div
            key={section.title}
            className="glass glass-hover flex items-center justify-between rounded-xl p-5 transition-all duration-300 animate-fade-in"
            style={{ animationDelay: `${i * 100}ms` }}
          >
            <div className="flex items-center gap-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-surface-200">
                <section.icon className={`h-5 w-5 ${section.color}`} />
              </div>
              <div>
                <p className="text-sm font-medium text-text-primary">{section.title}</p>
                <p className="text-xs text-text-muted">{section.description}</p>
              </div>
            </div>
            <button className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-text-secondary transition-colors hover:bg-surface-200 hover:text-text-primary">
              {section.action}
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
