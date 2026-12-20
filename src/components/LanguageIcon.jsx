import React from 'react';
import { getLanguage } from '../../shared/languages.js';

export function LanguageIcon({ langId, size = 26 }) {
  const lang = getLanguage(langId);
  if (!lang) return null;

  const fontSize = lang.shortName.length >= 3 ? Math.round(size * 0.34) : Math.round(size * 0.4);
  return (
    <span
      className="lang-icon-badge"
      title={lang.name}
      style={{
        width: size,
        height: size,
        fontSize,
        color: 'var(--gold-bright)',
        background: `linear-gradient(145deg, ${lang.color}24 0%, rgba(212, 175, 55, 0.1) 100%)`,
        borderColor: 'rgba(212, 175, 55, 0.3)',
        boxShadow: 'inset 0 1px 0 rgba(245, 215, 122, 0.14)',
      }}
    >
      {lang.shortName}
    </span>
  );
}
