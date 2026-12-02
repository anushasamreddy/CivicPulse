import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './react-shell.css';

const pages = new Set([
  'index.html',
  'dashboard.html',
  'report-issue.html',
  'my-issues.html',
  'map-vote.html',
  'officer-dashboard.html',
  'admin-dashboard.html',
  'department-dashboard.html'
]);

function currentPage() {
  const leaf = window.location.pathname.split('/').filter(Boolean).pop() || 'index.html';
  return pages.has(leaf) ? leaf : 'index.html';
}

function CivicPulseReactShell() {
  const [page, setPage] = useState(currentPage);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    const handleNavigation = () => setPage(currentPage());
    window.addEventListener('popstate', handleNavigation);
    return () => window.removeEventListener('popstate', handleNavigation);
  }, []);

  useEffect(() => {
    let cancelled = false;
    let addedLinks = [];
    let addedScripts = [];

    async function renderLegacyPage() {
      setLoading(true);
      setLoadError('');
      try {
        const response = await fetch(`/legacy/${page}`, { cache: 'no-store' });
        if (!response.ok) throw new Error(`Unable to load ${page} (${response.status}).`);
        const source = await response.text();
        const parsed = new DOMParser().parseFromString(source, 'text/html');
        if (cancelled) return;

        document.title = parsed.title || 'CivicPulse | Community Issue Resolution';
        document.querySelectorAll('[data-civicpulse-page-style="true"]').forEach(el => el.remove());

        parsed.head.querySelectorAll('link[rel="stylesheet"]').forEach(oldLink => {
          const link = document.createElement('link');
          link.rel = 'stylesheet';
          link.dataset.civicpulsePageStyle = 'true';
          const href = oldLink.getAttribute('href');
          link.href = href && !/^(https?:)?\/\//i.test(href) && !href.startsWith('/')
            ? `/legacy/${href}` : href;
          document.head.appendChild(link);
          addedLinks.push(link);
        });
        parsed.head.querySelectorAll('style').forEach(oldStyle => {
          const style = document.createElement('style');
          style.dataset.civicpulsePageStyle = 'true';
          style.textContent = oldStyle.textContent;
          document.head.appendChild(style);
          addedLinks.push(style);
        });

        const root = document.getElementById('legacy-page-content');
        root.innerHTML = parsed.body.innerHTML;

        // Execute page scripts after React has placed the page markup. This preserves
        // the original interactions and API calls while React owns page lifecycle/navigation.
        const scriptNodes = [...parsed.body.querySelectorAll('script')];
        for (const oldScript of scriptNodes) {
          if (cancelled) return;
          const script = document.createElement('script');
          for (const attr of oldScript.attributes) script.setAttribute(attr.name, attr.value);
          if (oldScript.src) {
            const src = oldScript.getAttribute('src');
            script.src = !/^(https?:)?\/\//i.test(src) && !src.startsWith('/')
              ? `/legacy/${src}` : src;
            await new Promise((resolve, reject) => {
              script.onload = resolve;
              script.onerror = () => reject(new Error(`Could not load page script: ${src}`));
              document.body.appendChild(script);
              addedScripts.push(script);
            });
          } else {
            script.textContent = oldScript.textContent;
            document.body.appendChild(script);
            addedScripts.push(script);
          }
        }
        if (!cancelled) setLoading(false);
      } catch (error) {
        if (!cancelled) {
          setLoadError(error.message || 'The page could not be loaded.');
          setLoading(false);
        }
      }
    }

    renderLegacyPage();
    return () => {
      cancelled = true;
      addedScripts.forEach(script => script.remove());
      addedLinks.forEach(link => link.remove());
    };
  }, [page]);


  return <div className="react-app-shell">
    <div className="react-status" aria-live="polite">
      {loading && <span><span className="status-dot" /> Loading CivicPulse…</span>}
      {loadError && <div className="load-error"><strong>Unable to open this page.</strong><p>{loadError}</p><button onClick={() => setPage(currentPage())}>Try again</button></div>}
    </div>
    <div id="legacy-page-content" />
  </div>;
}

createRoot(document.getElementById('root')).render(<React.StrictMode><CivicPulseReactShell /></React.StrictMode>);
