import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

interface RouterContextValue {
  path: string;
  search: string;
  navigate: (to: string, opts?: { replace?: boolean }) => void;
}

const RouterContext = createContext<RouterContextValue>({
  path: '/',
  search: '',
  navigate: () => {},
});

function normalizePath(raw: string): { path: string; search: string; hash: string } {
  if (!raw) return { path: '/', search: '', hash: '' };
  const [withoutHash, hash = ''] = raw.split('#');
  const [pathname, query = ''] = (withoutHash || '/').split('?');
  const cleanPath = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname || '/';
  return { path: cleanPath, search: query ? `?${query}` : '', hash };
}

export const RouterProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [locationState, setLocationState] = useState<{ path: string; search: string }>(() => {
    const n = normalizePath(window.location.pathname + window.location.search);
    return { path: n.path, search: n.search };
  });

  useEffect(() => {
    const onPop = () => {
      const n = normalizePath(window.location.pathname + window.location.search);
      setLocationState({ path: n.path, search: n.search });
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigate = useCallback((to: string, opts?: { replace?: boolean }) => {
    const { path, search, hash } = normalizePath(to);
    const full = `${path}${search}${hash ? `#${hash}` : ''}`;
    if (opts?.replace) {
      window.history.replaceState(null, '', full);
    } else {
      window.history.pushState(null, '', full);
    }
    setLocationState({ path, search });
    if (hash) {
      window.requestAnimationFrame(() => {
        const el = document.getElementById(hash);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  return (
    <RouterContext.Provider value={{ path: locationState.path, search: locationState.search, navigate }}>
      {children}
    </RouterContext.Provider>
  );
};

export function useRouter() {
  return useContext(RouterContext);
}

interface LinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  to: string;
}

export const Link: React.FC<LinkProps> = ({ to, onClick, children, ...rest }) => {
  const { navigate } = useRouter();
  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (onClick) onClick(e);
    if (
      e.defaultPrevented ||
      e.button !== 0 ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey ||
      rest.target === '_blank'
    ) {
      return;
    }
    if (to.startsWith('http://') || to.startsWith('https://') || to.startsWith('mailto:') || to.startsWith('tel:')) {
      return;
    }
    e.preventDefault();
    navigate(to);
  };
  return (
    <a href={to} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
};
