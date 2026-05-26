/**
 * ZUSTAND STORE — src/store/useAppStore.ts
 *
 * Global UI state: sidebar, compose modal, reply context, active account
 */

import { create } from 'zustand'

interface ReplyContext {
  threadId: string
  messageId: string
  to: string
  subject: string
}

interface AppState {
  // Sidebar state
  sidebarCollapsed: boolean
  toggleSidebar: () => void

  // Compose modal
  composeOpen: boolean
  composeReplyTo: ReplyContext | null
  openCompose: () => void
  openReply: (ctx: ReplyContext) => void
  closeCompose: () => void

  // Active mail account (for multi-account support)
  activeAccountId: string | null
  setActiveAccount: (id: string | null) => void
}

export const useAppStore = create<AppState>((set) => ({
  // Sidebar
  sidebarCollapsed: false,
  toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),

  // Compose modal
  composeOpen: false,
  composeReplyTo: null,
  openCompose: () => set({ composeOpen: true, composeReplyTo: null }),
  openReply: (ctx) => set({ composeOpen: true, composeReplyTo: ctx }),
  closeCompose: () => set({ composeOpen: false, composeReplyTo: null }),

  // Active account
  activeAccountId: null,
  setActiveAccount: (id) => set({ activeAccountId: id }),
}))
