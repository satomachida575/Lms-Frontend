const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/v1';

export interface Author {
  id: string;
  full_name: string;
  avatar_url: string | null;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  thumbnail_url: string | null;
  tags: string[];
  is_featured: boolean;
  status: 'DRAFT' | 'PUBLISHED';
  author: Author | null;
  published_at: string | null;
  created_at: string;
}

export interface BlogListMeta {
  page: number;
  limit: number;
  total: number;
}

export interface TagCount {
  tag: string;
  count: number;
}

export interface BlogListResult {
  posts: BlogPost[];
  meta: BlogListMeta;
}

export async function getBlogPosts(
  page = 1,
  options?: { tag?: string; featured?: boolean; q?: string; limit?: number },
): Promise<BlogListResult> {
  const params = new URLSearchParams({ page: String(page), limit: String(options?.limit ?? 10) });
  if (options?.tag)      params.set('tag', options.tag);
  if (options?.featured) params.set('featured', 'true');
  if (options?.q)        params.set('q', options.q);

  const res = await fetch(`${API_URL}/blog/posts?${params}`, { cache: 'no-store' });
  if (!res.ok) return { posts: [], meta: { page, limit: 10, total: 0 } };
  const json = await res.json();
  return { posts: json.data ?? [], meta: json.meta ?? { page, limit: 10, total: 0 } };
}

export async function getFeaturedPosts(): Promise<BlogPost[]> {
  const { posts } = await getBlogPosts(1, { featured: true, limit: 3 });
  return posts;
}

export async function getBlogPost(slug: string): Promise<BlogPost | null> {
  const res = await fetch(`${API_URL}/blog/posts/${slug}`, { cache: 'no-store' });
  if (res.status === 404) return null;
  if (!res.ok) return null;
  const json = await res.json();
  return json.data?.post ?? null;
}

export async function getTags(): Promise<TagCount[]> {
  const res = await fetch(`${API_URL}/blog/tags`, { next: { revalidate: 300 } });
  if (!res.ok) return [];
  const json = await res.json();
  return json.data ?? [];
}
