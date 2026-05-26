/**
 * ============================================================
 * LABELS PAGE — src/pages/LabelsPage.tsx
 * ============================================================
 *
 * Manage custom labels for organizing emails.
 * Uses local state with sensible defaults until a backend is wired.
 * ============================================================
 */

import { useState } from 'react'
import { Tag, Plus, X, Palette } from 'lucide-react'

interface Label {
  id: string
  name: string
  color: string
}

const PRESET_COLORS = [
  '#ef4444', // red
  '#f59e0b', // amber
  '#10b981', // emerald
  '#3b82f6', // blue
  '#8b5cf6', // violet
  '#ec4899', // pink
  '#f97316', // orange
  '#06b6d4', // cyan
]

const DEFAULT_LABELS: Label[] = [
  { id: '1', name: 'Important', color: '#ef4444' },
  { id: '2', name: 'Work', color: '#3b82f6' },
  { id: '3', name: 'Personal', color: '#10b981' },
  { id: '4', name: 'Finance', color: '#f59e0b' },
  { id: '5', name: 'Follow Up', color: '#8b5cf6' },
]

let nextId = 6

export default function LabelsPage() {
  const [labels, setLabels] = useState<Label[]>(DEFAULT_LABELS)
  const [newName, setNewName] = useState('')
  const [selectedColor, setSelectedColor] = useState(PRESET_COLORS[0])
  const [showForm, setShowForm] = useState(false)

  function handleCreate() {
    const trimmed = newName.trim()
    if (!trimmed) return
    setLabels((prev) => [
      ...prev,
      { id: String(nextId++), name: trimmed, color: selectedColor },
    ])
    setNewName('')
    setSelectedColor(PRESET_COLORS[0])
    setShowForm(false)
  }

  function handleDelete(id: string) {
    setLabels((prev) => prev.filter((l) => l.id !== id))
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6 p-6">
      {/* ── Header ── */}
      <div className="animate-fade-in">
        <div className="flex items-center gap-3">
          <Tag className="h-6 w-6 text-text-muted" />
          <h2 className="text-xl font-bold text-text-primary">Labels</h2>
        </div>
        <p className="mt-1 text-sm text-text-secondary">
          Create and manage labels to organize your emails
        </p>
      </div>

      {/* ── Create Label ── */}
      <div className="animate-fade-in" style={{ animationDelay: '100ms' }}>
        {!showForm ? (
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 rounded-lg border border-dashed border-border px-4 py-2.5 text-sm font-medium text-text-secondary transition-colors hover:border-brand-500 hover:text-brand-400"
          >
            <Plus className="h-4 w-4" />
            Create new label
          </button>
        ) : (
          <div className="rounded-xl border border-border bg-surface-50 p-4 space-y-4">
            <div className="flex items-center gap-2 text-sm font-medium text-text-primary">
              <Palette className="h-4 w-4 text-text-muted" />
              New Label
            </div>

            {/* Name input */}
            <input
              autoFocus
              type="text"
              placeholder="Label name"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
              className="w-full rounded-lg border border-border bg-surface-100 px-3 py-2 text-sm text-text-primary placeholder-text-muted outline-none transition-colors focus:border-brand-500"
            />

            {/* Color presets */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-text-muted mr-1">Color:</span>
              {PRESET_COLORS.map((color) => (
                <button
                  key={color}
                  onClick={() => setSelectedColor(color)}
                  className="h-6 w-6 rounded-full border-2 transition-transform hover:scale-110"
                  style={{
                    backgroundColor: color,
                    borderColor:
                      selectedColor === color
                        ? 'var(--color-text-primary)'
                        : 'transparent',
                  }}
                  aria-label={`Select color ${color}`}
                />
              ))}
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 pt-1">
              <button
                onClick={handleCreate}
                disabled={!newName.trim()}
                className="rounded-lg bg-brand-500 px-4 py-1.5 text-xs font-medium text-white transition-colors hover:bg-brand-600 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Create
              </button>
              <button
                onClick={() => {
                  setShowForm(false)
                  setNewName('')
                }}
                className="rounded-lg border border-border px-4 py-1.5 text-xs font-medium text-text-secondary transition-colors hover:bg-surface-200 hover:text-text-primary"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ── Labels List ── */}
      <div className="space-y-1">
        {labels.length === 0 && (
          <p className="py-8 text-center text-sm text-text-muted">
            No labels yet. Create one above to get started.
          </p>
        )}
        {labels.map((label, i) => (
          <div
            key={label.id}
            className="group flex items-center justify-between rounded-lg px-4 py-3 transition-colors hover:bg-surface-50 animate-fade-in"
            style={{ animationDelay: `${(i + 2) * 80}ms` }}
          >
            <div className="flex items-center gap-3">
              {/* Color dot */}
              <span
                className="inline-block h-3 w-3 rounded-full"
                style={{ backgroundColor: label.color }}
              />
              <span className="text-sm font-medium text-text-primary">
                {label.name}
              </span>
            </div>

            <button
              onClick={() => handleDelete(label.id)}
              className="rounded-md p-1 text-text-muted opacity-0 transition-all hover:bg-surface-200 hover:text-danger group-hover:opacity-100"
              aria-label={`Delete ${label.name}`}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
