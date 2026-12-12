import { EditableText, EditableImage, useContent, editorRequest } from '../editor/Content';
import { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';

const navItems = [
  { path: '/', label: 'Home' },
  { path: '/about', label: 'About' },
  { path: '/projects', label: 'Projects' },
  { path: '/magazine', label: 'Magazine' },
  { path: '/achievements', label: 'Achievements' },
  { path: '/events', label: 'Events' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [easterEggActive, setEasterEggActive] = useState(false);
  const clickCountRef = useRef(0);
  const clickTimerRef = useRef(null);
  const location = useLocation();
  const { editor } = useContent();
  const [shortcutOpen, setShortcutOpen] = useState(false);
  const handleLogoContextMenu = (e) => {
    if (editor || location.pathname !== '/events') return;
    e.preventDefault();
    e.stopPropagation();
    setMobileOpen(false);
    setShortcutOpen(true);
  };

  const handleLogoClick = (e) => {
    clickCountRef.current += 1;
    if (clickTimerRef.current) clearTimeout(clickTimerRef.current);

    if (clickCountRef.current >= 3 || e.detail >= 3) {
      e.preventDefault();
      setEasterEggActive(prev => !prev);
      clickCountRef.current = 0;
      return;
    }

    clickTimerRef.current = setTimeout(() => {
      clickCountRef.current = 0;
    }, 600);
  };

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    window.scrollTo(0, 0);
  }, [location.pathname]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && mobileOpen) {
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [mobileOpen]);

  return (
    <>
      <nav className={`nav ${scrolled ? 'scrolled' : ''}`} role="navigation" aria-label="Main navigation">
        <div className="nav-inner">
          <Link
            to="/"
            className="nav-logo"
            onClick={handleLogoClick}
            onContextMenu={handleLogoContextMenu}
            aria-label="STEM Club Home"
            style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', cursor: 'pointer' }}
          >
            <span className="nav-logo-icon" style={{
              width: '54px',
              height: '54px',
              background: '#ffffff',
              borderRadius: '50%',
              border: '3px solid #000000',
              padding: '2px',
              overflow: 'hidden',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 6px 18px rgba(0,0,0,0.25)',
              flexShrink: 0
            }}>
              <div style={{ width: '100%', height: '100%', borderRadius: '50%', overflow: 'hidden', background: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <EditableImage slot="brand:club-logo" src="/assets/stem-club-logo.png" alt="STEM Club Logo" style={{ width: '92%', height: '92%', objectFit: 'contain' }} />
              </div>
            </span>
            <span
              onClick={(e) => {
                if (easterEggActive) {
                  e.preventDefault();
                  e.stopPropagation();
                  window.dispatchEvent(new CustomEvent('open-stem-game'));
                }
              }}
              style={{
                fontSize: easterEggActive ? '1rem' : '1.25rem',
                fontWeight: 900,
                letterSpacing: easterEggActive ? '0.02em' : '0.04em',
                backgroundColor: easterEggActive ? '#000000' : 'transparent',
                color: '#ffffff',
                padding: easterEggActive ? '4px 14px' : '0',
                borderRadius: easterEggActive ? '999px' : '0',
                border: easterEggActive ? '2px solid #ffffff' : 'none',
                boxShadow: easterEggActive ? '0 4px 14px rgba(0,0,0,0.3)' : 'none',
                transition: 'all 0.25s ease',
                cursor: easterEggActive ? 'pointer' : 'pointer',
                userSelect: 'none'
              }}
              title={easterEggActive ? 'Click to play secret mini-game!' : undefined}
            >
              {easterEggActive ? 'built by rishi and joshua' : <EditableText slot="brand:name">STEM CLUB</EditableText>}
            </span>
          </Link>

          <ul className="nav-links" role="menubar">
            {navItems.map((item) => (
              <li key={item.path} role="none">
                <Link
                  to={item.path}
                  role="menuitem"
                  className={location.pathname === item.path ? 'active' : ''}
                >
                  <EditableText slot={`nav:${item.path.replace(/\//g, "-")}`}>{item.label}</EditableText>
                </Link>
              </li>
            ))}
          </ul>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <Link to="/join" className="btn btn-primary nav-cta" style={{ padding: '0.5rem 1.25rem', fontSize: '0.75rem', borderRadius: '999px' }}><EditableText slot="components/Navbar:text-1">{"Selection"}</EditableText></Link>

            <button
              className="mobile-menu-btn"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-menu"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            >
              {mobileOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </nav>

      <div
        id="mobile-menu"
        className={`mobile-menu ${mobileOpen ? 'open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation"
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', paddingBottom: '1rem', borderBottom: '2px solid rgba(255, 255, 255, 0.25)' }}>
          <div
            style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', cursor: 'pointer' }}
            onClick={handleLogoClick}
            onContextMenu={handleLogoContextMenu}
          >
            <span style={{ width: '50px', height: '50px', background: '#ffffff', borderRadius: '50%', border: '2.5px solid #000000', padding: '2px', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <div style={{ width: '100%', height: '100%', borderRadius: '50%', overflow: 'hidden', background: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <EditableImage slot="brand:club-logo" src="/assets/stem-club-logo.png" alt="STEM Club Logo" style={{ width: '92%', height: '92%', objectFit: 'contain' }} />
              </div>
            </span>
            <span
              onClick={(e) => {
                if (easterEggActive) {
                  e.preventDefault();
                  e.stopPropagation();
                  setMobileOpen(false);
                  window.dispatchEvent(new CustomEvent('open-stem-game'));
                }
              }}
              style={{
                fontFamily: 'var(--font-heading)',
                fontWeight: 900,
                color: '#ffffff',
                fontSize: easterEggActive ? '0.9rem' : '1.25rem',
                letterSpacing: easterEggActive ? '0.02em' : '0.04em',
                backgroundColor: easterEggActive ? '#000000' : 'transparent',
                padding: easterEggActive ? '4px 12px' : '0',
                borderRadius: easterEggActive ? '999px' : '0',
                border: easterEggActive ? '2px solid #ffffff' : 'none',
                transition: 'all 0.25s ease'
              }}
              title={easterEggActive ? 'Tap to play secret mini-game!' : undefined}
            >
              {easterEggActive ? 'built by rishi and joshua' : <EditableText slot="brand:name">STEM CLUB</EditableText>}
            </span>
          </div>
          <button
            onClick={() => setMobileOpen(false)}
            style={{ background: '#ffffff', border: '2px solid #000000', borderRadius: '8px', width: '38px', height: '38px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#000000', cursor: 'pointer' }}
            aria-label="Close menu"
          >
            <X size={22} strokeWidth={2.5} />
          </button>
        </div>

        {navItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={location.pathname === item.path ? 'active' : ''}
            onClick={() => setMobileOpen(false)}
          >
            <EditableText slot={`nav:${item.path.replace(/\//g, "-")}`}>{item.label}</EditableText>
          </Link>
        ))}
        <Link to="/join" className="btn btn-primary" onClick={() => setMobileOpen(false)}><EditableText slot="components/Navbar:text-2">{"Selection Process"}</EditableText></Link>
      </div>
      {shortcutOpen && <ShortcutLogin onClose={() => setShortcutOpen(false)} />}
    </>
  );
}

// No PIN or editor link is rendered in the public navigation.
function ShortcutLogin({ onClose }) {
  const ref = useRef(null);
  const [pin, setPin] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    const dialog = ref.current; dialog.showModal();
    return () => dialog.close();
  }, []);
  const login = async (event) => {
    event.preventDefault();
    setBusy(true); setError('');
    try {
      await editorRequest({ action: 'login_shortcut', passcode: pin });
      setPin('');
      window.location.assign('/editors/events');
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  };
  return <dialog ref={ref} className="cms-window cms-modal" aria-labelledby="shortcut-title" onCancel={onClose}>
    <div className="cms-modal-header">
      <strong id="shortcut-title">Private editor access</strong>
      <button type="button" aria-label="Close editor access" onClick={onClose}>×</button>
    </div>
    <form onSubmit={login}>
      <p>Enter the private editor PIN to continue.</p>
      <label>Editor PIN<input aria-label="Editor PIN" type="password" inputMode="numeric" pattern="[0-9]{4}" minLength={4} maxLength={4} required autoFocus autoComplete="off" value={pin} onChange={e => setPin(e.target.value.replace(/[^0-9]/g, '').slice(0, 4))} /></label>
      {error && <p role="alert" className="cms-error">{error}</p>}
      <div className="cms-actions">
        <button type="button" onClick={onClose}>Cancel</button>
        <button type="submit" className="cms-primary" disabled={busy}>{busy ? 'Opening…' : 'Open editor'}</button>
      </div>
    </form>
  </dialog>;
}
