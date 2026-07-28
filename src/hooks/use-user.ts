import { useState, useEffect } from 'react';
import { StoredUser, getOrCreateUser } from '@/store/courts';

export function useUser() {
  const [user, setUser] = useState<StoredUser | null>(null);

  useEffect(() => {
    getOrCreateUser().then(setUser);
  }, []);

  return { user, setUser };
}
