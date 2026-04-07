import { useState, useCallback } from 'react';

/**
 * Infinite scroll hook for paginated lists
 */
const useInfiniteScroll = (fetchFn, pageSize = 20) => {
  const [data, setData] = useState([]);
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async (pageNum = 1, refresh = false) => {
    if (isLoading) return;

    try {
      if (refresh) setIsRefreshing(true);
      else setIsLoading(true);
      setError(null);

      const result = await fetchFn({ page: pageNum, limit: pageSize });
      const newItems = result.items || result.products || result.orders || [];

      if (refresh || pageNum === 1) {
        setData(newItems);
      } else {
        setData((prev) => [...prev, ...newItems]);
      }

      setPage(pageNum);
      setHasMore(newItems.length >= pageSize);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [fetchFn, pageSize, isLoading]);

  const loadMore = useCallback(() => {
    if (hasMore && !isLoading) {
      fetchData(page + 1);
    }
  }, [fetchData, page, hasMore, isLoading]);

  const refresh = useCallback(() => {
    fetchData(1, true);
  }, [fetchData]);

  return { data, isLoading, isRefreshing, hasMore, error, loadMore, refresh, fetchData };
};

export default useInfiniteScroll;
