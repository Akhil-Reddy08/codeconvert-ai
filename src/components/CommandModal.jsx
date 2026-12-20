import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Keyboard, Search, X } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';

export const SHORTCUTS = [
  { keys: ['Ctrl', 'Enter'], desc: 'Convert code (Converter) / Explain code (Explainer)' },
  { keys: ['Ctrl', 'Shift', 'C'], desc: 'Copy first or active converted output code' },
  { keys: ['Ctrl', 'K'], desc: 'Open quick navigation palette' },
  { keys: ['?'], desc: 'Show keyboard shortcuts reference' },
  { keys: ['Esc'], desc: 'Close modal, expanded editor, or palette' },
];

export function CommandPaletteModal({ navItems }) {
  const { commandOpen, setCommandOpen, toggleTheme, setShortcutsOpen } = useApp();
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const actions = useMemo(() => {
    const items = [
      ...navItems.map((n) => ({
        id: `nav-${n.path}`,
        label: n.label,
        hint: n.subtitle,
        icon: n.icon,
        run: () => navigate(n.path),
      })),
      {
        id: 'act-theme',
        label: 'Toggle Dark / Light Theme',
        hint: 'Switch interface and Monaco Editor theme',
        icon: Keyboard,
        run: () => toggleTheme(),
      },
      {
        id: 'act-shortcuts',
        label: 'View Keyboard Shortcuts',
        hint: 'Open shortcut reference dialog',
        icon: Keyboard,
        run: () => setShortcutsOpen(true),
      },
    ];
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (i) => i.label.toLowerCase().includes(q) || (i.hint && i.hint.toLowerCase().includes(q))
    );
  }, [navItems, navigate, query, setShortcutsOpen, toggleTheme]);

  const handleSelect = (item) => {
    setCommandOpen(false);
    setQuery('');
    item.run();
  };

  return (
    <AnimatePresence>
      {commandOpen && (
        <motion.div
          className="modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setCommandOpen(false)}
        >
          <motion.div
            className="modal-panel"
            style={{ maxWidth: 540 }}
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ padding: 14, borderBottom: '1px solid var(--border-subtle)' }}>
              <div className="input-icon-wrap">
                <Search size={16} className="input-icon" />
                <input
                  id="command-palette-search"
                  name="commandSearch"
                  autoFocus
                  className="input"
                  placeholder="Jump to page or action..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && actions[0]) {
                      handleSelect(actions[0]);
                    }
                  }}
                />
              </div>
            </div>
            <div className="modal-body" style={{ padding: 10, maxHeight: 360 }}>
              {actions.length === 0 ? (
                <div className="muted" style={{ padding: 24, textAlign: 'center', fontSize: '0.85rem' }}>
                  No matching pages or actions.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  {actions.map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelect(item)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 12,
                          padding: '10px 12px',
                          borderRadius: 10,
                          border: '1px solid transparent',
                          background: 'transparent',
                          cursor: 'pointer',
                          textAlign: 'left',
                          width: '100%',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.background = 'var(--bg-surface-hover)';
                          e.currentTarget.style.borderColor = 'var(--border-subtle)';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.background = 'transparent';
                          e.currentTarget.style.borderColor = 'transparent';
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                          <Icon size={16} style={{ color: 'var(--accent-blue)', flexShrink: 0 }} />
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontSize: '0.86rem', fontWeight: 600 }}>{item.label}</div>
                            {item.hint && (
                              <div className="muted" style={{ fontSize: '0.74rem' }}>{item.hint}</div>
                            )}
                          </div>
                        </div>
                        <ArrowRight size={14} className="muted" />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function ShortcutsModal() {
  const { shortcutsOpen, setShortcutsOpen } = useApp();
  return (
    <AnimatePresence>
      {shortcutsOpen && (
        <motion.div
          className="modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setShortcutsOpen(false)}
        >
          <motion.div
            className="modal-panel"
            style={{ maxWidth: 500 }}
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                <Keyboard size={18} style={{ color: 'var(--accent-purple)' }} />
                <h3>Keyboard Shortcuts</h3>
              </div>
              <button
                type="button"
                className="btn btn-ghost btn-icon btn-sm"
                aria-label="Close shortcuts dialog"
                onClick={() => setShortcutsOpen(false)}
              >
                <X size={16} />
              </button>
            </div>
            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {SHORTCUTS.map((sc) => (
                <div
                  key={sc.desc}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 14,
                    padding: '10px 12px',
                    borderRadius: 10,
                    background: 'var(--bg-input)',
                    border: '1px solid var(--border-subtle)',
                  }}
                >
                  <span style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>{sc.desc}</span>
                  <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
                    {sc.keys.map((k) => (
                      <span key={k} className="kbd">{k}</span>
                    ))}
                  </div>
                </div>
              ))}
              <p className="muted" style={{ fontSize: '0.75rem', marginTop: 4 }}>
                On macOS, use <span className="kbd">Cmd</span> instead of <span className="kbd">Ctrl</span>.
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
