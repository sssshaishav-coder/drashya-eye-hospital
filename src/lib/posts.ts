import 'server-only';
import { db } from './supabase';

export type Post = {
  id: string; slug: string; title: string; excerpt: string; body_md: string; category: string;
  meta_title: string | null; meta_description: string | null; faqs: { q: string; a: string }[] | null;
  reviewer_name: string | null; reviewed_at: string | null; published_at: string; cover_image: string | null;
};

export async function publishedPosts(limit = 50): Promise<Post[]> {
  const c = db();
  if (!c) return [];
  const { data } = await c.from('posts').select('*').eq('status', 'published').lte('published_at', new Date().toISOString()).order('published_at', { ascending: false }).limit(limit);
  return (data as Post[]) || [];
}

export async function postBySlug(slug: string): Promise<Post | null> {
  const c = db();
  if (!c) return null;
  const { data } = await c.from('posts').select('*').eq('slug', slug).eq('status', 'published').lte('published_at', new Date().toISOString()).maybeSingle();
  return (data as Post) || null;
}
