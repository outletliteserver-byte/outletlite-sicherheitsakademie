import { useEffect, useState } from 'react';

export type Route =
  | { name: 'home' }
  | { name: 'learn' }
  | { name: 'section'; id: string }
  | { name: 'quiz'; mode: string; section?: string }
  | { name: 'exam' }
  | { name: 'examResult'; id: string }
  | { name: 'oral' }
  | { name: 'stats' }
  | { name: 'settings' }
  | { name: 'bookmarks' }
  | { name: 'about' };

function parse(hash: string): Route {
  const clean = hash.replace(/^#\/?/, '').split('?')[0];
  const [head, param] = clean.split('/');
  switch (head) {
    case 'learn':
      return { name: 'learn' };
    case 'section':
      return { name: 'section', id: param ?? 'r01' };
    case 'quiz':
      return { name: 'quiz', mode: param ?? 'daily', section: clean.split('/')[2] };
    case 'exam':
      return { name: 'exam' };
    case 'exam-result':
      return { name: 'examResult', id: param ?? '' };
    case 'oral':
      return { name: 'oral' };
    case 'stats':
      return { name: 'stats' };
    case 'settings':
      return { name: 'settings' };
    case 'bookmarks':
      return { name: 'bookmarks' };
    case 'about':
      return { name: 'about' };
    default:
      return { name: 'home' };
  }
}

export function navigate(path: string) {
  if (window.location.hash === `#${path}`) return;
  window.location.hash = path;
  window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
}

export function useRoute(): Route {
  const [route, setRoute] = useState<Route>(() => parse(window.location.hash));
  useEffect(() => {
    const onChange = () => {
      setRoute(parse(window.location.hash));
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    };
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return route;
}
