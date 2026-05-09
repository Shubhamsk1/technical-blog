import { prisma } from '@/lib/db';
import { verifyToken } from '@/lib/auth';
import { formatBlogList, formatTags, normalizeTags } from '@/lib/blogs';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const page = Math.max(1, parseInt(searchParams.get('page') || '1'));
    const limit = Math.max(1, parseInt(searchParams.get('limit') || '10'));
    const category = searchParams.get('category');
    const search = searchParams.get('search');
    const mine = searchParams.get('mine') === 'true';

    const skip = (page - 1) * limit;
    let where: any = { published: true };

    if (mine) {
      const authHeader = req.headers.get('Authorization');
      const token = authHeader?.split(' ')[1] || null;
      const payload = verifyToken(token);

      if (!payload) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
      }

      where = { authorId: (payload as any).userId };
    }

    if (category) where.category = category;
    if (search) {
      const normalizedSearch = search.toLowerCase();
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { excerpt: { contains: search, mode: 'insensitive' } },
        { content: { contains: search, mode: 'insensitive' } },
        { tags: { has: normalizedSearch } },
      ];
    }

    const blogs = await prisma.blog.findMany({
      where,
      select: {
        id: true,
        title: true,
        slug: true,
        excerpt: true,
        cover: true,
        category: true,
        tags: true,
        views: true,
        readTime: true,
        publishedAt: true,
        published: true,
        author: {
          select: {
            id: true,
            name: true,
            avatar: true,
          },
        },
      },
      orderBy: { publishedAt: 'desc' },
      skip,
      take: limit,
    });

    const total = await prisma.blog.count({ where });

    return NextResponse.json({
      blogs: formatBlogList(blogs),
      pagination: {
        total,
        pages: Math.max(1, Math.ceil(total / limit)),
        currentPage: page,
      },
    });
  } catch (error) {
    console.error('Get blogs error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch blogs' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const token = authHeader.split(' ')[1];
    const payload = verifyToken(token) as any;
    if (!payload) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    const body = await req.json();
    const { title, content, excerpt, cover, category, tags, published } = body;

    const slug = `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}-${Date.now()}`;

    const readTime = Math.ceil(content.split(' ').length / 200);

    const blog = await prisma.blog.create({
      data: {
        title,
        content,
        excerpt: excerpt || '',
        cover,
        category,
        tags: normalizeTags(tags),
        slug,
        readTime,
        published,
        publishedAt: published ? new Date() : null,
        authorId: payload.userId,
      },
    });

    return NextResponse.json(formatTags(blog), { status: 201 });
  } catch (error) {
    console.error('Create blog error:', error);
    return NextResponse.json(
      { error: 'Failed to create blog' },
      { status: 500 }
    );
  }
}
