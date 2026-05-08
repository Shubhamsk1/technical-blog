import type { Blog } from '@prisma/client';

export function normalizeTags(tags: unknown): string[] {
  if (Array.isArray(tags)) {
    return tags.map(String).map((tag) => tag.trim()).filter(Boolean);
  }

  if (typeof tags === 'string') {
    return tags.split(',').map((tag) => tag.trim()).filter(Boolean);
  }

  return [];
}

export function serializeTags(tags: unknown): string {
  return normalizeTags(tags).join(',');
}

export function formatTags<T extends Pick<Blog, 'tags'>>(
  blog: T
): Omit<T, 'tags'> & { tags: string[] } {
  return {
    ...blog,
    tags: normalizeTags(blog.tags),
  };
}

export function formatBlogList<T extends Pick<Blog, 'tags'>>(
  blogs: T[]
): Array<Omit<T, 'tags'> & { tags: string[] }> {
  return blogs.map(formatTags);
}
