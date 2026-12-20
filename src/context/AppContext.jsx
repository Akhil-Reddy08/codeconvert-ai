import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { DEFAULT_TARGET_LANGUAGES, isSupportedLanguage } from '../../shared/languages.js';
import { EXAMPLE_PROGRAMS } from '../../shared/examples.js';
import { fetchApiHealth } from '../services/api.js';

const SETTINGS_KEY = 'codeconvert_settings_v1';
const HISTORY_KEY = 'codeconvert_history_v1';

const DEFAULT_SETTINGS = {
  theme: 'dark',
  fontSize: 14,
  wordWrap: 'on',
  minimap: false,
  tabSize: 4,
  lineNumbers: 'on',
  defaultOutputView: 'grid',
  defaultTargets: DEFAULT_TARGET_LANGUAGES,
  autoDetectDefault: true,
  preserveComments: true,
  includeIdioms: true,
};

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore quota or private-mode errors
  }
}

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [settings, setSettings] = useState(() => {
    const saved = readStorage(SETTINGS_KEY, {});
    const targets = Array.isArray(saved.defaultTargets)
      ? saved.defaultTargets.filter((id) => isSupportedLanguage(id))
      : DEFAULT_TARGET_LANGUAGES;
    return {
      ...DEFAULT_SETTINGS,
      ...saved,
      defaultTargets: targets.length > 0 ? targets : DEFAULT_TARGET_LANGUAGES,
      fontSize: Math.min(24, Math.max(11, Number(saved.fontSize) || DEFAULT_SETTINGS.fontSize)),
    };
  });

  const [history, setHistory] = useState(() => {
    const saved = readStorage(HISTORY_KEY, []);
    return Array.isArray(saved) ? saved : [];
  });

  const [health, setHealth] = useState({
    loading: true,
    online: false,
    mode: 'demo',
    aiConfigured: false,
    provider: null,
    providerLabel: null,
    model: null,
    configIssue: null,
    error: null,
  });

  const [toasts, setToasts] = useState([]);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const toastSeq = useRef(0);

  // Shared Converter draft state so cross-page links ("Load in Converter", "Compare", "Explain") work seamlessly
  const defaultExample = EXAMPLE_PROGRAMS[1]; // Fibonacci Sequence
  const [converterDraft, setConverterDraft] = useState(() => ({
    code: defaultExample.code.python,
    sourceLanguage: settings.autoDetectDefault ? 'auto' : 'python',
    targetLanguages: settings.defaultTargets,
    exampleId: defaultExample.id,
    results: [],
    lastRunMeta: null,
  }));

  const [explainerDraft, setExplainerDraft] = useState(() => ({
    code: defaultExample.code.python,
    language: 'auto',
    exampleId: defaultExample.id,
    result: null,
  }));

  // Apply theme to document root
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', settings.theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', settings.theme === 'dark' ? '#080808' : '#f7f6f2');
    }
  }, [settings.theme]);

  // Persist settings & history
  useEffect(() => {
    writeStorage(SETTINGS_KEY, settings);
  }, [settings]);

  useEffect(() => {
    writeStorage(HISTORY_KEY, history.slice(0, 60));
  }, [history]);

  const refreshHealth = useCallback(async () => {
    setHealth((prev) => ({ ...prev, loading: true, error: null }));
    try {
      const data = await fetchApiHealth();
      setHealth({
        loading: false,
        online: true,
        mode: data.mode || 'demo',
        aiConfigured: Boolean(data.aiConfigured),
        provider: data.provider || null,
        providerLabel: data.providerLabel || null,
        model: data.model || null,
        configIssue: data.configIssue || null,
        error: null,
      });
    } catch (err) {
      setHealth({
        loading: false,
        online: false,
        mode: 'demo',
        aiConfigured: false,
        provider: null,
        providerLabel: null,
        model: null,
        configIssue: null,
        error: err?.message || 'Unable to reach /api/health.',
      });
    }
  }, []);

  useEffect(() => {
    refreshHealth();
  }, [refreshHealth]);

  const notify = useCallback((message, type = 'info', title = null, durationMs = 4200) => {
    const id = ++toastSeq.current;
    setToasts((prev) => [...prev.slice(-4), { id, message, type, title }]);
    if (durationMs > 0) {
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, durationMs);
    }
    return id;
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const updateSettings = useCallback((patch) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
    notify('Preferences restored to defaults.', 'info', 'Settings Reset');
  }, [notify]);

  const toggleTheme = useCallback(() => {
    setSettings((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  }, []);

  const addHistoryEntry = useCallback((entry) => {
    const item = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      timestamp: new Date().toISOString(),
      ...entry,
    };
    setHistory((prev) => [item, ...prev].slice(0, 60));
    return item;
  }, []);

  const deleteHistoryEntry = useCallback((id) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
    notify('Conversion history cleared.', 'info');
  }, [notify]);

  const value = useMemo(
    () => ({
      settings,
      updateSettings,
      resetSettings,
      toggleTheme,
      history,
      addHistoryEntry,
      deleteHistoryEntry,
      clearHistory,
      health,
      refreshHealth,
      toasts,
      notify,
      dismissToast,
      shortcutsOpen,
      setShortcutsOpen,
      commandOpen,
      setCommandOpen,
      converterDraft,
      setConverterDraft,
      explainerDraft,
      setExplainerDraft,
    }),
    [
      settings,
      updateSettings,
      resetSettings,
      toggleTheme,
      history,
      addHistoryEntry,
      deleteHistoryEntry,
      clearHistory,
      health,
      refreshHealth,
      toasts,
      notify,
      dismissToast,
      shortcutsOpen,
      commandOpen,
      converterDraft,
      explainerDraft,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider.');
  return ctx;
}
