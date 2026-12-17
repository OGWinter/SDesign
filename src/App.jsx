import { lazy, Suspense, useEffect, useState } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import ThemeToggle from './components/ThemeToggle';
import { ThemeProvider } from './context/ThemeContext';
import { useLenis } from './hooks/useLenis';
import HomePage from './pages/HomePage';

const WorkDetailPage = lazy(() => import('./pages/WorkDetailPage'));

function AppShell() {
  const { pathname, hash } = useLocation();
  const [loaderActive, setLoaderActive] = useState(false);
  const [loaderScrollLocked, setLoaderScrollLocked] = useState(false);
  const lenisRef = useLenis(loaderScrollLocked && pathname === '/');

  useEffect(() => {
    if (pathname !== '/') {
      setLoaderActive(false);
      setLoaderScrollLocked(false);
    }
  }, [pathname]);

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        requestAnimationFrame(() => target.scrollIntoView());
        return;
      }
    }

    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash, lenisRef]);

  return (
    <div className="min-h-screen bg-bg text-ink">
      <Navbar lenisRef={lenisRef} hiddenForLoader={loaderActive} />
      <Routes>
        <Route
          path="/"
          element={
            <HomePage
              lenisRef={lenisRef}
              onLoaderActiveChange={setLoaderActive}
              onLoaderMountedChange={setLoaderScrollLocked}
            />
          }
        />
        <Route
          path="/work/:slug"
          element={
            <Suspense fallback={<div className="min-h-screen bg-bg" />}>
              <WorkDetailPage lenisRef={lenisRef} />
            </Suspense>
          }
        />
        <Route
          path="*"
          element={
            <HomePage
              lenisRef={lenisRef}
              onLoaderActiveChange={setLoaderActive}
              onLoaderMountedChange={setLoaderScrollLocked}
            />
          }
        />
      </Routes>
      <ThemeToggle hiddenForLoader={loaderActive} />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <AppShell />
      </BrowserRouter>
    </ThemeProvider>
  );
}
