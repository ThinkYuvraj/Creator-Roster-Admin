import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

// Base fetcher functions
async function fetchCreators(filters) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, val]) => {
    if (val !== undefined && val !== null && val !== '' && val !== 'all') {
      params.append(key, String(val));
    }
  });

  const response = await fetch(`/api/creators?${params.toString()}`);
  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}));
    throw new Error(errorBody.error || `Failed to fetch creators (Status: ${response.status})`);
  }
  const payload = await response.json();
  const data = Array.isArray(payload.data)
    ? payload.data.filter((creator) =>
        creator &&
        typeof creator.id === 'string' &&
        typeof creator.name === 'string' &&
        typeof creator.email === 'string' &&
        typeof creator.niche === 'string'
      )
    : [];

  return {
    ...payload,
    data,
    total: Number(payload.total) || data.length,
    stats: {
      totalCount: Number(payload.stats?.totalCount) || data.length,
      totalFollowers: Number(payload.stats?.totalFollowers) || 0,
      avgEngagement: Number(payload.stats?.avgEngagement) || 0,
      activeCount: Number(payload.stats?.activeCount) || 0,
    },
  };
}

async function createCreator(newCreator) {
  const response = await fetch('/api/creators', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(newCreator),
  });

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}));
    throw new Error(errorBody.error || `Failed to create creator (Status: ${response.status})`);
  }
  return response.json();
}

async function updateCreator({ id, data }) {
  const response = await fetch(`/api/creators/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}));
    throw new Error(errorBody.error || `Failed to update creator (Status: ${response.status})`);
  }
  return response.json();
}

async function deleteCreator(id) {
  const response = await fetch(`/api/creators/${id}`, {
    method: 'DELETE',
  });

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}));
    throw new Error(errorBody.error || `Failed to delete creator (Status: ${response.status})`);
  }
  return true; // No body returned on 204
}

// React Query hooks wrapper
export function useCreatorsQuery(filters) {
  return useQuery({
    queryKey: ['creators', filters],
    queryFn: () => fetchCreators(filters),
    placeholderData: (previousData) => previousData, // smooth pagination (keep previous page content while fetching new)
    staleTime: 5000, // cache is fresh for 5 seconds
  });
}

export function useCreateCreatorMutation(activeFilters, onCompleted) {
  const queryClient = useQueryClient();
  const queryKey = ['creators', activeFilters];

  return useMutation({
    mutationFn: createCreator,
    // Optimistic Update configuration
    onMutate: async (newCreator) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['creators'] });

      // Snapshot the previous value
      const previousData = queryClient.getQueryData(queryKey);

      // Optimistically update the cache
      if (previousData) {
        queryClient.setQueryData(queryKey, (old) => {
          const tempCreator = {
            id: `temp-${Date.now()}`,
            createdAt: new Date().toISOString(),
            ...newCreator,
          };
          return {
            ...old,
            data: [tempCreator, ...old.data].slice(0, old.limit),
            total: old.total + 1,
            stats: {
              ...old.stats,
              totalFollowers: old.stats.totalFollowers + Number(newCreator.followerCount || 0),
              activeCount: old.stats.activeCount + (newCreator.status === 'active' ? 1 : 0),
              totalCount: old.stats.totalCount + 1,
              avgEngagement: Number(
                (
                  (old.stats.avgEngagement * old.stats.totalCount + Number(newCreator.engagementRate || 0)) /
                  (old.stats.totalCount + 1)
                ).toFixed(1)
              ),
            },
          };
        });
      }

      // Return context with snapshotted info
      return { previousData };
    },
    onError: (err, newCreator, context) => {
      // Rollback to previous state
      if (context?.previousData) {
        queryClient.setQueryData(queryKey, context.previousData);
      }
    },
    onSuccess: (data) => {
      if (onCompleted) onCompleted(data);
    },
    onSettled: () => {
      // Always refetch to ensure alignment with database
      queryClient.invalidateQueries({ queryKey: ['creators'] });
    },
  });
}

export function useUpdateCreatorMutation(activeFilters, onCompleted) {
  const queryClient = useQueryClient();
  const queryKey = ['creators', activeFilters];

  return useMutation({
    mutationFn: updateCreator,
    onMutate: async ({ id, data: updateData }) => {
      await queryClient.cancelQueries({ queryKey: ['creators'] });

      const previousData = queryClient.getQueryData(queryKey);

      if (previousData) {
        queryClient.setQueryData(queryKey, (old) => {
          const originalItem = old.data.find(c => c.id === id);
          if (!originalItem) return old;

          const updatedDataList = old.data.map(c => (c.id === id ? { ...c, ...updateData } : c));

          // Recompute stats optimistically
          const updatedFollowers = updateData.followerCount !== undefined ? Number(updateData.followerCount) : originalItem.followerCount;
          const followersDiff = updatedFollowers - originalItem.followerCount;
          
          let activeDiff = 0;
          if (updateData.status && updateData.status !== originalItem.status) {
            activeDiff = updateData.status === 'active' ? 1 : -1;
          }

          const originalSumEngage = old.stats.avgEngagement * old.stats.totalCount;
          const updatedEngagement = updateData.engagementRate !== undefined ? Number(updateData.engagementRate) : originalItem.engagementRate;
          const newSumEngage = originalSumEngage - originalItem.engagementRate + updatedEngagement;
          const newAvgEngage = Number((newSumEngage / old.stats.totalCount).toFixed(1));

          return {
            ...old,
            data: updatedDataList,
            stats: {
              ...old.stats,
              totalFollowers: old.stats.totalFollowers + followersDiff,
              activeCount: old.stats.activeCount + activeDiff,
              avgEngagement: isNaN(newAvgEngage) ? old.stats.avgEngagement : newAvgEngage,
            },
          };
        });
      }

      return { previousData };
    },
    onError: (err, variables, context) => {
      if (context?.previousData) {
        queryClient.setQueryData(queryKey, context.previousData);
      }
    },
    onSuccess: (data) => {
      if (onCompleted) onCompleted(data);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['creators'] });
    },
  });
}

export function useDeleteCreatorMutation(activeFilters, onCompleted) {
  const queryClient = useQueryClient();
  const queryKey = ['creators', activeFilters];

  return useMutation({
    mutationFn: deleteCreator,
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ['creators'] });

      const previousData = queryClient.getQueryData(queryKey);

      if (previousData) {
        queryClient.setQueryData(queryKey, (old) => {
          const itemToDelete = old.data.find(c => c.id === id);
          if (!itemToDelete) return old;

          const updatedDataList = old.data.filter(c => c.id !== id);
          const newTotalCount = old.total - 1;

          // Recompute stats optimistically
          const followersDiff = -itemToDelete.followerCount;
          const activeDiff = itemToDelete.status === 'active' ? -1 : 0;

          const originalSumEngage = old.stats.avgEngagement * old.stats.totalCount;
          const newSumEngage = originalSumEngage - itemToDelete.engagementRate;
          const newAvgEngage = newTotalCount > 0 ? Number((newSumEngage / newTotalCount).toFixed(1)) : 0.0;

          return {
            ...old,
            data: updatedDataList,
            total: Math.max(0, newTotalCount),
            stats: {
              ...old.stats,
              totalFollowers: Math.max(0, old.stats.totalFollowers + followersDiff),
              activeCount: Math.max(0, old.stats.activeCount + activeDiff),
              avgEngagement: isNaN(newAvgEngage) ? 0.0 : newAvgEngage,
              totalCount: Math.max(0, newTotalCount),
            },
          };
        });
      }

      return { previousData };
    },
    onError: (err, id, context) => {
      if (context?.previousData) {
        queryClient.setQueryData(queryKey, context.previousData);
      }
    },
    onSuccess: () => {
      if (onCompleted) onCompleted();
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['creators'] });
    },
  });
}
