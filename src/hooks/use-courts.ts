import { useState, useEffect, useCallback } from 'react';
import { CourtPost } from '@/types/court';
import { getPosts } from '@/store/courts';

export function useCourts() {
  const [posts, setPosts] = useState<CourtPost[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    const data = await getPosts();
    setPosts(data);
    setLoading(false);
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  return { posts, loading, refresh };
}
