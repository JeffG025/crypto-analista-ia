import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useSettings } from '../context/SettingsContext';
import { loadDemo, createDemoSource } from '../utils/demoSource';
import Analysis from './Analysis';

const REPO_URL = 'https://github.com/JeffG025/crypto-analista-ia';

// Análisis de ejemplo con datos guardados: se abre sin cuenta y sin servidor
export default function Demo() {
    const { t, lang, set, locale } = useSettings();
    const [demo, setDemo] = useState(null);
    const [error, setError] = useState(false);
    const source = useMemo(() => demo && createDemoSource(demo), [demo]);

    useEffect(() => {
        // Permite enlazar la demo ya en un idioma: /demo?lang=en
        const requested = new URLSearchParams(window.location.search).get('lang');
        if (requested === 'es' || requested === 'en') set({ lang: requested });
        loadDemo().then(setDemo).catch(() => setError(true));
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        document.title = `${t('demo.title')} — CryptoMind`;
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [lang]);

    const date = demo && new Date(demo.capturedAt).toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' });

    return (
        <div className="legal-page">
            <nav className="landing-nav">
                <Link to="/" className="brand-logo" style={{ marginBottom: 0, textDecoration: 'none' }}>
                    <span className="logo-icon" style={{ fontSize: 22 }}>₿</span>
                    <span className="logo-text" style={{ fontSize: 18 }}>CryptoMind</span>
                </Link>
                <div className="seg-control" style={{ padding: 2 }}>
                    <button className={`seg-btn ${lang === 'es' ? 'active' : ''}`} aria-pressed={lang === 'es'} onClick={() => set({ lang: 'es' })}>ES</button>
                    <button className={`seg-btn ${lang === 'en' ? 'active' : ''}`} aria-pressed={lang === 'en'} onClick={() => set({ lang: 'en' })}>EN</button>
                </div>
            </nav>

            <main className="demo-main">
                {error && <p className="demo-note" role="alert">{t('demo.error')}</p>}
                {demo && (
                    <>
                        <div className="demo-note">
                            <p><strong>{t('demo.badge')}</strong> {t('demo.note').replace('{date}', date)}</p>
                            <p>
                                <Link to="/transparencia">{t('demo.report')}</Link>
                                <a href={REPO_URL} target="_blank" rel="noreferrer">{t('demo.code')}</a>
                            </p>
                        </div>
                        <Analysis source={source} initialCoin="bitcoin" />
                    </>
                )}
            </main>
        </div>
    );
}
