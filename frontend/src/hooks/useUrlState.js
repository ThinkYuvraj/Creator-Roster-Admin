import { useState, useEffect, useCallback } from 'react';

export function useUrlState() {
  const getParams = useCallback(() => {
    const params = new URLSearchParams(window.location.search);
    return {
      page: Number(params.get('page')) || 1,
      limit: Number(params.get('limit')) || 10,
      niche: params.get('niche') || 'all',
      minFollowers: params.get('minFollowers') || '',
      maxFollowers: params.get('maxFollowers') || '',
      sortBy: params.get('sortBy') || '',
      order: params.get('order') || 'asc',
      search: params.get('search') || '',
    };
  }, []);

  const [state, setState] = useState(getParams);

  // Handle browser back/forward buttons
  useEffect(() => {
    const handlePopState = () => {
      setState(getParams());
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [getParams]);

  const updateUrl = useCallback((newParams) => {
    const params = new URLSearchParams(window.location.search);
    
    Object.entries(newParams).forEach(([key, value]) => {
      if (value === undefined || value === null || value === '' || value === 'all') {
        params.delete(key);
      } else {
        params.set(key, String(value));
      }
    });

    // Reset page to 1 when filters change (except when updating page itself)
    if (!('page' in newParams)) {
      params.set('page', '1');
    }

    const newUrl = `${window.location.pathname}?${params.toString()}`;
    window.history.pushState({}, '', newUrl === `${window.location.pathname}?` ? window.location.pathname : newUrl);
    
    // Trigger state update
    setState(getParams());
  }, [getParams]);

  return [state, updateUrl];
}
