"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "openmarket-cookie-preferences-v1";
const CONSENT_COOKIE = "openmarket_cookie_consent";
const CONSENT_MAX_AGE = 60 * 60 * 24 * 365;
type Preferences = { necessary: true; analytics: boolean; marketing: boolean; savedAt: string };

export default function CookieConsent() {
  const [visible, setVisible] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [marketing, setMarketing] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const cookieSaved = document.cookie.split("; ").some((item) => item.startsWith(`${CONSENT_COOKIE}=`));
      setVisible(!saved && !cookieSaved);
    } catch {
      const cookieSaved = document.cookie.split("; ").some((item) => item.startsWith(`${CONSENT_COOKIE}=`));
      setVisible(!cookieSaved);
    }
  }, []);

  function save(nextAnalytics: boolean, nextMarketing: boolean) {
    const preferences: Preferences = { necessary: true, analytics: nextAnalytics, marketing: nextMarketing, savedAt: new Date().toISOString() };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
    } finally {
      document.cookie = `${CONSENT_COOKIE}=saved; Max-Age=${CONSENT_MAX_AGE}; Path=/; SameSite=Lax; Secure`;
      setVisible(false);
      setSettingsOpen(false);
    }
  }

  if (!visible) return <button type="button" className="cookie-reopen" onClick={() => setVisible(true)}>Cookie settings</button>;
  return <section className="cookie-banner" aria-label="Cookie preferences" aria-live="polite">
    <div className="cookie-copy"><strong>We respect your privacy</strong><p>OPENMARKET uses essential storage to keep the website secure and working. Optional analytics and marketing cookies are currently off. Read our <a href="/cookies">Cookie Policy</a> and <a href="/privacy">Privacy Policy</a>.</p></div>
    {settingsOpen && <div className="cookie-options">
      <label><input type="checkbox" checked readOnly /> Essential storage (always on)</label>
      <label><input type="checkbox" checked={analytics} onChange={e => setAnalytics(e.target.checked)} /> Analytics cookies (optional)</label>
      <label><input type="checkbox" checked={marketing} onChange={e => setMarketing(e.target.checked)} /> Marketing cookies (optional)</label>
    </div>}
    <div className="cookie-actions">
      <button type="button" className="cookie-secondary" onClick={() => save(false, false)}>Reject optional</button>
      <button type="button" className="cookie-secondary" onClick={() => settingsOpen ? save(analytics, marketing) : setSettingsOpen(true)}>{settingsOpen ? "Save choices" : "Cookie settings"}</button>
      {!settingsOpen && <button type="button" className="cookie-primary" onClick={() => save(false, false)}>Save essential only</button>}
    </div>
  </section>;
}
