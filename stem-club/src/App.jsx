import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import { ContentProvider } from './editor/Content';

const Events = lazy(() => import('./pages/Events'));
const About = lazy(() => import('./pages/About'));
const Projects = lazy(() => import('./pages/Projects'));
const ProjectDetail = lazy(() => import('./pages/ProjectDetail'));
const Achievements = lazy(() => import('./pages/Achievements'));
const Magazine = lazy(() => import('./pages/Magazine'));
const JoinUs = lazy(() => import('./pages/JoinUs'));
const ThankYou = lazy(() => import('./pages/ThankYou'));
const NotFound = lazy(() => import('./pages/NotFound'));

function PageLoader() {
  return (
    <div style={{
      minHeight: '60vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: 'var(--text-muted)'
    }}>
      <div style={{
        width: '32px', height: '32px',
        border: '2px solid var(--border-subtle)',
        borderTopColor: 'var(--accent-cyan)',
        borderRadius: '50%',
        animation: 'spin 0.8s linear infinite'
      }} />
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}

export default function App() {
  const editor = /^\/editors(?:\/|$)/.test(window.location.pathname);
  return (
    <BrowserRouter basename={editor ? '/editors' : undefined}>
      <ContentProvider editor={editor}>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="about" element={<About />} />
            <Route path="magazine" element={<Magazine />} />
            <Route path="projects" element={<Projects />} />
            <Route path="projects/:id" element={<ProjectDetail />} />
            <Route path="events" element={<Events />} />
            <Route path="achievements" element={<Achievements />} />
            <Route path="gallery" element={<Navigate to="/projects" replace />} />
            <Route path="join" element={<JoinUs />} />
            <Route path="thank-you" element={<ThankYou />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </Suspense>
      </ContentProvider>
    </BrowserRouter>
  );
}
