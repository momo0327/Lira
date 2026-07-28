import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { Profile } from '@/types/profile';

export type FriendshipStatus = 'pending' | 'accepted' | 'declined';

export interface Friendship {
  id: string;
  sender_id: string;
  receiver_id: string;
  status: FriendshipStatus;
  created_at: string;
  sender?: Profile;
  receiver?: Profile;
}

export function useFriends(userId: string | undefined) {
  const [friends, setFriends] = useState<Friendship[]>([]);
  const [incoming, setIncoming] = useState<Friendship[]>([]);
  const [outgoing, setOutgoing] = useState<Friendship[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const { data } = await supabase
        .from('friendships')
        .select('*, sender:profiles!sender_id(*), receiver:profiles!receiver_id(*)')
        .or(`sender_id.eq.${userId},receiver_id.eq.${userId}`);

      const all = (data ?? []) as Friendship[];
      setFriends(all.filter(f => f.status === 'accepted'));
      setIncoming(all.filter(f => f.status === 'pending' && f.receiver_id === userId));
      setOutgoing(all.filter(f => f.status === 'pending' && f.sender_id === userId));
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => { refresh(); }, [refresh]);

  return { friends, incoming, outgoing, loading, refresh };
}

export async function sendFriendRequest(senderId: string, receiverId: string) {
  const { error } = await supabase
    .from('friendships')
    .insert({ sender_id: senderId, receiver_id: receiverId });
  return error;
}

export async function respondToRequest(friendshipId: string, status: 'accepted' | 'declined') {
  const { error } = await supabase
    .from('friendships')
    .update({ status })
    .eq('id', friendshipId);
  return error;
}

export async function removeFriend(friendshipId: string) {
  const { error } = await supabase
    .from('friendships')
    .delete()
    .eq('id', friendshipId);
  return error;
}

export async function getFriendshipStatus(userId: string, otherId: string): Promise<Friendship | null> {
  const { data } = await supabase
    .from('friendships')
    .select('*')
    .or(`and(sender_id.eq.${userId},receiver_id.eq.${otherId}),and(sender_id.eq.${otherId},receiver_id.eq.${userId})`)
    .single();
  return data ?? null;
}
