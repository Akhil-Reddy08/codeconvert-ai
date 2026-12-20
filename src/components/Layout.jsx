import React, { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeftRight,
  BookOpen,
  Code2,
  Columns2,
  History,
  Info,
  Keyboard,
  LayoutDashboard,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo.jsx';
import { CommandPaletteModal, ShortcutsModal } from './CommandModal.jsx';
import { ToastStack } from './ToastStack.jsx';
import { useApp } from '../context/AppContext.jsx';

export const NAV_ITEMS = [
  { path: '/', label: 'Dashboard', subtitle: 'Platform overview & activity', icon: LayoutDashboard, group: 'Workspace' },
  { path: '/convert', label: 'Code Converter', subtitle: 'Multi-language AI translation studio', icon: ArrowLeftRight, group: 'Workspace' },
  { path: '/compare', label: 'Compare Languages', subtitle: 'Side-by-side code comparison', icon: Columns2, group: 'Workspace' },
  { path: '/explain', label: 'Code Explainer', subtitle: 'AI & line-by-line code analysis', icon: Sparkles, group: 'Workspace' },
  { path: '/learn', label: 'Learn Programming', subtitle: 'Cross-language syntax atlas', icon: BookOpen, group: 'Library' },
  { path: '/examples', label: 'Example Programs', subtitle: '8 verified classics × 13 languages', icon: Code2, group: 'Library' },
  { path: '/history', label: 'Conversion History', subtitle: 'Search & reopen past runs', icon: History, group: 'Library' },
  { path: '/settings', label: 'Settings', subtitle: 'Editor, theme & API diagnostics', icon: Settings, group: 'System' },
  { path: '/about', label: 'About', subtitle: 'Architecture, privacy & deployment', icon: Info, group: 'System' },
];

export function Layout({ children }) {
  const {
    settings,
    toggleTheme,
    health,
    setCommandOpen,
    setShortcutsOpen,
    history,
  } = useApp();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  const currentNav = NAV_ITEMS.find((n) => n.path === location.pathname) || NAV_ITEMS[0];

  // Close mobile drawer and reset scroll position on route change
  useEffect(() => {
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [location.pathname]);

  // Global keyboard shortcuts (Ctrl+K, ?, Escape)
  useEffect(() => {
    const onKeyDown = (e) => {
      const target = e.target;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable ||
          target.closest?.('.monaco-editor'));

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((open) => !open);
        return;
      }

      if (e.key === '?' && !isTyping && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        setShortcutsOpen(true);
        return;
      }

      if (e.key === 'Escape') {
        setCommandOpen(false);
        setShortcutsOpen(false);
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [setCommandOpen, setShortcutsOpen]);

  const groups = ['Workspace', 'Library', 'System'];
  const statusKind = !health.online && !health.loading ? 'offline' : health.aiConfigured ? 'ai' : 'demo';
  const statusLabel = health.loading
    ? 'Checking API...'
    : !health.online
      ? 'API Offline'
      : health.aiConfigured
        ? `${health.providerLabel || 'AI'} Connected`
        : 'Local Demo Mode';

  return (
    <div className="app-shell">
      {/* Ambient futuristic background */}
      <div className="ambient-bg" aria-hidden="true">
        <div className="ambient-grid" />
        <div className="ambient-orb ambient-orb-1" />
        <div className="ambient-orb ambient-orb-2" />
        <div className="ambient-orb ambient-orb-3" />
      </div>

      {/* Mobile backdrop */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            className="mobile-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMobileOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside className={`sidebar ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}>
        <div className="sidebar-brand">
          <NavLink to="/" className="brand-link" title="CODECONVERT AI Dashboard">
            <BrandLogo size={34} />
            {!collapsed && (
              <div className="brand-text">
                <span className="brand-title">CODECONVERT AI</span>
                <span className="brand-sub">Universal Translator</span>
              </div>
            )}
          </NavLink>
          <button
            type="button"
            className="btn btn-ghost btn-icon btn-sm topbar-hide-mobile"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            onClick={() => setCollapsed((c) => !c)}
          >
            {collapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-icon btn-sm mobile-menu-btn"
            aria-label="Close navigation menu"
            onClick={() => setMobileOpen(false)}
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Main navigation">
          {groups.map((group) => (
            <React.Fragment key={group}>
              {!collapsed && <div className="nav-group-label">{group}</div>}
              {NAV_ITEMS.filter((n) => n.group === group).map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.path === '/'}
                    title={collapsed ? item.label : undefined}
                    className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                  >
                    <Icon size={18} style={{ flexShrink: 0 }} />
                    {!collapsed && (
                      <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {item.label}
                      </span>
                    )}
                    {!collapsed && item.path === '/history' && history.length > 0 && (
                      <span
                        className="badge badge-accent"
                        style={{
                          padding: '1px 7px',
                          fontSize: '0.67rem',
                        }}
                      >
                        {history.length}
                      </span>
                    )}
                  </NavLink>
                );
              })}
            </React.Fragment>
          ))}
        </nav>

        <div className="sidebar-footer">
          <NavLink to="/settings" className="engine-card" title="Inspect backend API status in Settings">
            <div className="engine-card-row" style={{ justifyContent: collapsed ? 'center' : 'flex-start' }}>
              <span className={`status-dot ${statusKind}`} />
              {!collapsed && <span>{statusLabel}</span>}
            </div>
            {!collapsed && (
              <span className="engine-card-sub">
                {health.aiConfigured
                  ? `Model: ${health.model || 'configured'}`
                  : health.online
                    ? 'Demo mode active — 8 curated examples'
                    : 'Start via npm run dev or Vercel'}
              </span>
            )}
          </NavLink>
        </div>
      </aside>

      {/* Main Column */}
      <div className={`main-column ${collapsed ? 'sidebar-collapsed' : ''}`}>
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="btn btn-secondary btn-icon mobile-menu-btn"
              aria-label="Open navigation menu"
              onClick={() => setMobileOpen(true)}
            >
              <Menu size={18} />
            </button>
            <div className="topbar-title-wrap">
              <div className="topbar-title">{currentNav.label}</div>
              <div className="topbar-sub">{currentNav.subtitle}</div>
            </div>
          </div>

          <div className="topbar-right">
            <NavLink
              to="/settings"
              className={`badge topbar-hide-mobile ${
                statusKind === 'ai' ? 'badge-accent' : statusKind === 'offline' ? 'badge-error' : 'badge-warning'
              }`}
              title="Click to inspect engine configuration"
            >
              <span className={`status-dot ${statusKind}`} />
              {statusLabel}
            </NavLink>

            <button
              type="button"
              className="btn btn-secondary btn-sm topbar-hide-mobile"
              onClick={() => setCommandOpen(true)}
              title="Open Quick Jump (Ctrl+K)"
            >
              <Search size={14} />
              <span>Jump</span>
              <span className="kbd">Ctrl K</span>
            </button>

            <button
              type="button"
              className="btn btn-ghost btn-icon"
              onClick={() => setShortcutsOpen(true)}
              aria-label="Keyboard shortcuts"
              title="Keyboard shortcuts (?)"
            >
              <Keyboard size={18} />
            </button>

            <button
              type="button"
              className="btn btn-secondary btn-icon"
              onClick={toggleTheme}
              aria-label={`Switch to ${settings.theme === 'dark' ? 'light' : 'dark'} theme`}
              title={`Switch to ${settings.theme === 'dark' ? 'light' : 'dark'} theme`}
            >
              {settings.theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
            </button>
          </div>
        </header>

        <main className="page-container">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      <CommandPaletteModal navItems={NAV_ITEMS} />
      <ShortcutsModal />
      <ToastStack />
    </div>
  );
}
