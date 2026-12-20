import { lazy, StrictMode, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/base.css';

// Read once, at load. Typing #admin does nothing until the page is reloaded,
// and visitors never download the admin code.
const isAdmin = /^#admin\/?$/.test(window.location.hash);

const App = isAdmin ? lazy(() => import('./admin/AdminApp.jsx')) : lazy(() => import('./site/SiteApp.jsx'));

if (isAdmin) {
  document.title = 'Admin';
  const robots = document.createElement('meta');
  robots.name = 'robots';
  robots.content = 'noindex';
  document.head.append(robots);
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Suspense fallback={null}>
      <App />
    </Suspense>
  </StrictMode>
);
