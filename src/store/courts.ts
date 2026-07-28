import * as SecureStore from 'expo-secure-store';
import { CourtPost, Player } from '@/types/court';

export interface StoredUser {
  id: string;
  name: string;
}

function uuid(): string {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

// In-memory store — seeded on first load, mutations kept for the session
let _posts: CourtPost[] = makeSeedPosts();
let _user: StoredUser | null = null;

function sorted(posts: CourtPost[]): CourtPost[] {
  return [...posts].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function getOrCreateUser(): Promise<StoredUser> {
  if (_user) return _user;
  try {
    const raw = await SecureStore.getItemAsync('lira_user');
    if (raw) { _user = JSON.parse(raw); return _user!; }
  } catch {}
  _user = { id: uuid(), name: 'Player' };
  try { await SecureStore.setItemAsync('lira_user', JSON.stringify(_user)); } catch {}
  return _user;
}

export async function updateUserName(name: string): Promise<StoredUser> {
  const user = await getOrCreateUser();
  _user = { ...user, name };
  try { await SecureStore.setItemAsync('lira_user', JSON.stringify(_user)); } catch {}
  return _user;
}

export async function getPosts(): Promise<CourtPost[]> {
  return sorted(_posts);
}

export async function createPost(post: Omit<CourtPost, 'id' | 'createdAt' | 'players'>): Promise<CourtPost> {
  const newPost: CourtPost = {
    ...post,
    id: uuid(),
    players: [{ id: post.creatorId, name: post.creatorName, joinedAt: new Date().toISOString() }],
    createdAt: new Date().toISOString(),
  };
  _posts = [newPost, ..._posts];
  return newPost;
}

export async function joinPost(postId: string, player: Player): Promise<CourtPost | null> {
  const idx = _posts.findIndex(p => p.id === postId);
  if (idx === -1) return null;
  const post = _posts[idx];
  if (post.players.find(p => p.id === player.id)) return post;
  const updated = { ...post, players: [...post.players, player] };
  _posts = _posts.map(p => p.id === postId ? updated : p);
  return updated;
}

export async function leavePost(postId: string, playerId: string): Promise<CourtPost | null> {
  const idx = _posts.findIndex(p => p.id === postId);
  if (idx === -1) return null;
  const post = _posts[idx];
  const updated = { ...post, players: post.players.filter(p => p.id !== playerId) };
  _posts = _posts.map(p => p.id === postId ? updated : p);
  return updated;
}

function makeSeedPosts(): CourtPost[] {
  const now = new Date();
  const in1h = new Date(now.getTime() + 1 * 60 * 60 * 1000).toISOString();
  const in3h = new Date(now.getTime() + 3 * 60 * 60 * 1000).toISOString();
  const in5h = new Date(now.getTime() + 5 * 60 * 60 * 1000).toISOString();
  const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString();
  const nowStr = now.toISOString();
  return [
    {
      id: 'seed-1',
      creatorId: 'seed-user-1',
      creatorName: 'Erik',
      courtName: 'Kungsholmen Gym',
      address: 'Kungsholmstorg 8, Göteborg',
      courtType: 'indoor',
      playersNeeded: 10,
      gameTime: in1h,
      description: 'Casual 5v5, all levels welcome!',
      players: [
        { id: 'seed-user-1', name: 'Erik', joinedAt: nowStr },
        { id: 'seed-user-2', name: 'Maja', joinedAt: nowStr },
        { id: 'seed-user-3', name: 'Oscar', joinedAt: nowStr },
        { id: 'seed-user-7', name: 'Alicia', joinedAt: nowStr },
      ],
      createdAt: nowStr,
    },
    {
      id: 'seed-2',
      creatorId: 'seed-user-4',
      creatorName: 'Linnea',
      courtName: 'Eriksdalshallen',
      address: 'Rosenlundsgatan 4, Göteborg',
      courtType: 'indoor',
      playersNeeded: 10,
      gameTime: in3h,
      description: 'Full court run. Competitive.',
      players: [
        { id: 'seed-user-4', name: 'Linnea', joinedAt: nowStr },
        { id: 'seed-user-5', name: 'Björn', joinedAt: nowStr },
        { id: 'seed-user-8', name: 'Karl', joinedAt: nowStr },
        { id: 'seed-user-9', name: 'Sara', joinedAt: nowStr },
        { id: 'seed-user-10', name: 'Nils', joinedAt: nowStr },
        { id: 'seed-user-11', name: 'Freja', joinedAt: nowStr },
        { id: 'seed-user-12', name: 'Liam', joinedAt: nowStr },
        { id: 'seed-user-13', name: 'Ebba', joinedAt: nowStr },
        { id: 'seed-user-14', name: 'Hugo', joinedAt: nowStr },
        { id: 'seed-user-15', name: 'Vera', joinedAt: nowStr },
      ],
      createdAt: new Date(now.getTime() - 30 * 60 * 1000).toISOString(),
    },
    {
      id: 'seed-3',
      creatorId: 'seed-user-6',
      creatorName: 'Sven',
      courtName: 'Heden Outdoor Court',
      address: 'Heden, Göteborg',
      courtType: 'outdoor',
      playersNeeded: 8,
      gameTime: in5h,
      description: '4v4 outdoor. All skill levels.',
      players: [
        { id: 'seed-user-6', name: 'Sven', joinedAt: nowStr },
        { id: 'seed-user-16', name: 'Tilda', joinedAt: nowStr },
        { id: 'seed-user-17', name: 'Anton', joinedAt: nowStr },
      ],
      createdAt: new Date(now.getTime() - 60 * 60 * 1000).toISOString(),
    },
    {
      id: 'seed-4',
      creatorId: 'seed-user-18',
      creatorName: 'Johanna',
      courtName: 'Frölunda Arena',
      address: 'Frölundaborg, Göteborg',
      courtType: 'indoor',
      playersNeeded: 12,
      gameTime: tomorrow,
      description: '6v6 tomorrow evening. Bring your A-game.',
      players: [
        { id: 'seed-user-18', name: 'Johanna', joinedAt: nowStr },
        { id: 'seed-user-19', name: 'Felix', joinedAt: nowStr },
      ],
      createdAt: new Date(now.getTime() - 2 * 60 * 60 * 1000).toISOString(),
    },
  ];
}
