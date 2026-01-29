import { createContext, useContext, useState, useEffect } from 'react';
import { siteSettingsAPI, ASSET_BASE } from '@/utils/api';

const SiteSettingsContext = createContext(null);

export function SiteSettingsProvider({ children }) {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    siteSettingsAPI
      .get()
      .then(setSettings)
      .catch(() => setSettings(null))
      .finally(() => setLoading(false));
  }, []);

  const assetUrl = (path) => {
    if (!path) return '';
    if (path.startsWith('http://') || path.startsWith('https://')) return path;
    const base = ASSET_BASE ?? '';
    return base ? `${base}${path.startsWith('/') ? path : '/' + path}` : (path.startsWith('/') ? path : '/' + path);
  };

  return (
    <SiteSettingsContext.Provider
      value={{ settings, loading, assetUrl }}
    >
      {children}
    </SiteSettingsContext.Provider>
  );
}

export function useSiteSettings() {
  const ctx = useContext(SiteSettingsContext);
  return ctx || { settings: null, loading: false, assetUrl: (p) => p || '' };
}
