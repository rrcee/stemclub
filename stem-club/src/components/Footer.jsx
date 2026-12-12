import { EditableText, EditableImage, useContent } from '../editor/Content';
import React, { useState, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Atom, ArrowUpRight, Phone, Mail, MapPin } from 'lucide-react';

export default function Footer() {
  const { editor } = useContent();
  const { pathname } = useLocation();
  const editorPath = '/editors' + (pathname === '/' ? '' : pathname);
  const logoStyle = { width: '44px', height: '44px', background: '#ffffff', borderRadius: '50%', border: '2px solid #000000', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, padding: '2px' };
  const clubLogo = <EditableImage slot="brand:club-logo" src="/assets/stem-club-logo.png" alt="STEM Club Logo" style={{ width: '90%', height: '90%', objectFit: 'contain' }} />;
  const year = new Date().getFullYear();
  const [easterEggActive, setEasterEggActive] = useState(false);
  const clickCountRef = useRef(0);
  const clickTimerRef = useRef(null);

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

  return (
    <footer className="footer" role="contentinfo">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <div className="nav-logo" style={{ marginBottom: '0.75rem' }}>
              {editor
                ? <Link to="/" className="nav-logo-icon" style={logoStyle} aria-label="STEM Club Home">{clubLogo}</Link>
                : <a href={editorPath} target="_blank" rel="noopener noreferrer" className="nav-logo-icon" style={logoStyle} aria-label="STEM Club logo (opens in a new tab)">{clubLogo}</a>}
              <Link
                to="/"
                onClick={handleLogoClick}
                aria-label="STEM Club Home"
                style={{ color: 'inherit', textDecoration: 'none' }}
              >
              <span
                onClick={(e) => {
                  if (easterEggActive) {
                    e.preventDefault();
                    e.stopPropagation();
                    window.dispatchEvent(new CustomEvent('open-stem-game'));
                  }
                }}
                style={{
                  fontSize: easterEggActive ? '0.9rem' : '1.15rem',
                  fontWeight: 900,
                  letterSpacing: easterEggActive ? '0.02em' : '0.04em',
                  backgroundColor: easterEggActive ? '#000000' : 'transparent',
                  color: '#ffffff',
                  padding: easterEggActive ? '3px 12px' : '0',
                  borderRadius: easterEggActive ? '999px' : '0',
                  border: easterEggActive ? '2px solid #ffffff' : 'none',
                  transition: 'all 0.25s ease',
                  cursor: easterEggActive ? 'pointer' : 'pointer',
                  userSelect: 'none'
                }}
                title={easterEggActive ? 'Click to play secret mini-game!' : undefined}
              >
                {easterEggActive ? 'built by rishi and joshua' : <EditableText slot="brand:name">STEM CLUB</EditableText>}
              </span>
              </Link>
            </div>
            <p><EditableText slot="components/Footer:text-1">{"An innovation organization at Greets Public School exploring science, technology, engineering and mathematics through hands-on projects, experimentation and collaboration. Membership is selective and based on faculty teacher nomination."}</EditableText></p>
            <div style={{ marginTop: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.8125rem' }}>
              <span style={{ color: 'rgba(255, 255, 255, 0.8)', display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
                <MapPin size={15} color="#ffffff" style={{ flexShrink: 0, marginTop: '3px' }} />
                <span><EditableText slot="components/Footer:text-2">{"Ashoka Road, Kaloor, Kochi - 682 017, Kerala, India"}</EditableText></span>
              </span>
            </div>
          </div>

          <div className="footer-col">
            <h4><EditableText slot="components/Footer:text-3">{"Explore"}</EditableText></h4>
            <Link to="/projects"><EditableText slot="components/Footer:text-4">{"Projects"}</EditableText></Link>
            <Link to="/events"><EditableText slot="footer:events">Recent Events</EditableText></Link>
            <Link to="/stem-lab"><EditableText slot="components/Footer:text-5">{"STEM Lab"}</EditableText></Link>
          </div>

          <div className="footer-col">
            <h4><EditableText slot="components/Footer:text-6">{"Organization"}</EditableText></h4>
            <Link to="/achievements"><EditableText slot="components/Footer:text-7">{"Milestones"}</EditableText></Link>
            <Link to="/about"><EditableText slot="components/Footer:text-8">{"About Us"}</EditableText></Link>
            <Link to="/join"><EditableText slot="components/Footer:text-9">{"Selection Process"}</EditableText></Link>
          </div>

          <div className="footer-col">
            <h4><EditableText slot="components/Footer:text-10">{"Contact School"}</EditableText></h4>
            <a
              href="tel:04844440000"
              style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'rgba(255, 255, 255, 0.9)' }}
              aria-label="Call school reception at 0484-4440000"
            >
              <Phone size={13} color="#ffffff" /><EditableText slot="components/Footer:text-11">{" 0484-4440000"}</EditableText></a>
            <a
              href="tel:+919995883000"
              style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'rgba(255, 255, 255, 0.9)' }}
              aria-label="Call school mobile at +91-9995883000"
            >
              <Phone size={13} color="#ffffff" /><EditableText slot="components/Footer:text-12">{" +91-9995883000"}</EditableText></a>
            <a
              href="mailto:office@gps.ac.in"
              style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'rgba(255, 255, 255, 0.9)' }}
              aria-label="Email school office at office@gps.ac.in"
            >
              <Mail size={13} color="#ffffff" /><EditableText slot="components/Footer:text-13">{" office@gps.ac.in"}</EditableText></a>
            <a
              href="mailto:greetsschool@gmail.com"
              style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'rgba(255, 255, 255, 0.9)' }}
              aria-label="Email school administration at greetsschool@gmail.com"
            >
              <Mail size={13} color="#ffffff" /><EditableText slot="components/Footer:text-14">{" greetsschool@gmail.com"}</EditableText></a>
            <a
              href="https://gps.ac.in"
              target="_blank"
              rel="noopener noreferrer"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', marginTop: '0.5rem', color: '#ffffff', fontWeight: 600 }}
            ><EditableText slot="components/Footer:text-15">{"Official School Portal "}</EditableText><ArrowUpRight size={12} />
            </a>
          </div>
        </div>

        <div className="footer-bottom">
          <p><EditableText slot="components/Footer:text-16">{"© "}</EditableText>{year}<EditableText slot="components/Footer:text-17">{" Greets Public School STEM Club. Affiliated to CBSE."}</EditableText></p>
          <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: 'var(--text-muted)' }}><EditableText slot="components/Footer:text-18">{"Imagine. Build. Innovate."}</EditableText></p>
        </div>
      </div>
    </footer>
  );
}
