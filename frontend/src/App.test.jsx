import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import App from './App';

function renderApp() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  );
}

describe('App', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    window.history.pushState({}, '', '/');
  });

  it('renders the creator directory with API data', async () => {
    vi.spyOn(window, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => ({
        data: [
          {
            id: 'creator-1',
            name: 'Sarah Jenkins',
            email: 'sarah@example.com',
            niche: 'beauty',
            followerCount: 125000,
            engagementRate: 4.8,
            status: 'active',
            createdAt: '2026-01-01T00:00:00.000Z',
          },
        ],
        total: 1,
        page: 1,
        limit: 10,
        stats: {
          totalCount: 1,
          totalFollowers: 125000,
          avgEngagement: 4.8,
          activeCount: 1,
        },
      }),
    });

    renderApp();

    expect(screen.getByRole('heading', { name: /creator roster admin dashboard/i })).toBeInTheDocument();
    expect(await screen.findByText('Sarah Jenkins')).toBeInTheDocument();
    expect(screen.getByText('sarah@example.com')).toBeInTheDocument();

    await waitFor(() => {
      expect(window.fetch).toHaveBeenCalledWith('/api/creators?page=1&limit=10&order=asc');
    });
  });
});
