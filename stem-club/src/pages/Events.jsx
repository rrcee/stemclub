import { useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { createPortal } from 'react-dom';
import { MapPin, Calendar, Camera, Home, ArrowRight } from 'lucide-react';
import { useDocumentTitle } from '../hooks/useScrollReveal';
import { EditableText, RecordEdit, useCollection, useContent } from '../editor/Content';

export default function Events() {
  useDocumentTitle('Recent Events', 'News, photos and reports from recent Greets Public School STEM Club events.');
  const events = useCollection('recentEvents');
  const { editing, editor, setPanel } = useContent();
  const [showReturnHome, setShowReturnHome] = useState(false);
  const { introFinished } = useOutletContext();
  useEffect(() => {
    if (editor || !introFinished) return;
    const timer = setTimeout(() => setShowReturnHome(true), 30_000);
    return () => clearTimeout(timer);
  }, [editor, introFinished]);
  const sorted = [...events].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  return (
    <div style={{ paddingTop: 'calc(var(--nav-height) + 2rem)', paddingBottom: '5rem', minHeight: '100dvh', backgroundColor: '#2596be' }}>
      <div className="container">
        <header className="page-header" style={{ marginBottom: '3rem', textAlign: 'center', padding: '2rem 0' }}>
          <span className="section-label" style={{ color: '#fff' }}><EditableText slot="events:eyebrow">Club Updates</EditableText></span>
          <h1 style={{ fontFamily: 'var(--font-heading)', fontSize: 'clamp(2.5rem, 5vw, 3.5rem)', fontWeight: 800, color: '#fff', marginBottom: '1rem' }}>
            <EditableText slot="events:title">Recent Events</EditableText>
          </h1>
          <p style={{ color: '#fff', fontSize: '1.125rem', maxWidth: '650px', margin: '0 auto' }}>
            <EditableText slot="events:intro">Explore what our STEM Club has been working on — workshops, competitions, exhibitions and memorable moments from our community.</EditableText>
          </p>
          {editing && <button className="btn btn-primary" style={{ marginTop: '1.5rem' }} onClick={() => setPanel({ kind: 'collection', name: 'recentEvents' })}>Manage events / add a report</button>}
        </header>
        {sorted.length ? <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 340px), 1fr))', gap: '1.75rem', alignItems: 'start' }}>
          {sorted.map(event => <article key={event.id} className="card" style={{ background: '#fff', color: '#000', border: '2px solid #000', borderRadius: '22px', overflow: 'hidden' }}>
            {event.photos?.length > 0 && <div style={{ display: 'grid', gridTemplateColumns: event.photos.length > 1 ? '1fr 1fr' : '1fr', gap: '2px', background: '#000' }}>
              {event.photos.map((photo, i) => <a key={i} href={photo} target="_blank" rel="noreferrer" style={{ display: 'block', gridColumn: i === 0 ? '1 / -1' : undefined }}>
                <img src={photo} alt={event.title + ' — photo ' + (i + 1)} loading="lazy" style={{ display: 'block', width: '100%', aspectRatio: i === 0 ? '16/9' : '4/3', objectFit: 'cover' }} />
              </a>)}
            </div>}
            <div className="card-body" style={{ padding: '1.75rem' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem', marginBottom: '1rem' }}>
                <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.3rem', fontWeight: 800, color: '#000', margin: 0 }}>{event.title}</h2>
                {event.category && <span className="tag" style={{ background: '#000', color: '#fff' }}>{event.category}</span>}
              </div>
              <p style={{ color: '#334155', fontSize: '0.9375rem', lineHeight: 1.7, whiteSpace: 'pre-line', marginBottom: '1rem' }}>{event.description}</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem', borderTop: '2px solid #f1f5f9', paddingTop: '1rem', color: '#334155', fontSize: '0.875rem' }}>
                {event.date && <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Calendar size={16} />{new Date(event.date + 'T12:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</span>}
                {event.location && <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><MapPin size={16} /> {event.location}</span>}
                {!!event.photos?.length && <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}><Camera size={16} /> {event.photos.length} {event.photos.length === 1 ? 'photo' : 'photos'}</span>}
              </div>
              <RecordEdit name="recentEvents" id={event.id} />
            </div>
          </article>)}
        </div> : <div style={{ padding: '4rem 2rem', textAlign: 'center', color: '#fff' }}>
          <h2><EditableText slot="events:empty-title">No event reports yet</EditableText></h2>
          <p><EditableText slot="events:empty-description">Check back soon for the latest club updates.</EditableText></p>
        </div>}
      </div>
      {!editor && showReturnHome && createPortal(
        <div className="events-home-prompt">
          <Link className="events-home-link" to="/">
            <Home size={23} strokeWidth={2.4} />
            <span>Return to Home</span>
            <ArrowRight size={23} strokeWidth={2.4} />
          </Link>
        </div>, document.body
      )}
    </div>
  );
}
