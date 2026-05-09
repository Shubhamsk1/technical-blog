// app/api/blogs/[id]/route.ts
import { prisma } from '@/lib/db';
import { verifyToken } from '@/lib/auth';
import { formatTags, normalizeTags } from '@/lib/blogs';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const authHeader = req.headers.get('Authorization');
    const token = authHeader?.split(' ')[1] || null;
    const payload = verifyToken(token);

    const blog = await prisma.blog.findFirst({
      where: {
        OR: [{ id }, { slug: id }],
        AND: [
          payload
            ? {
                OR: [{ published: true }, { authorId: (payload as any).userId }],
              }
            : { published: true },
        ],
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            avatar: true,
            bio: true,
          },
        },
        comments: {
          include: {
            author: {
              select: {
                id: true,
                name: true,
                avatar: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
        _count: {
          select: { likes: true },
        },
      },
    });

    if (!blog) {
      return NextResponse.json({ error: 'Blog not found' }, { status: 404 });
    }

    if (blog.published) {
      await prisma.blog.update({
        where: { id: blog.id },
        data: { views: { increment: 1 } },
      });
    }

    return NextResponse.json(formatTags(blog));
  } catch (error) {
    console.error('Get blog error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch blog' },
      { status: 500 }
    );
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const token = req.headers.get('Authorization')?.split(' ')[1];
    const payload = await verifyToken(token || '');

    if (!payload) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const blog = await prisma.blog.findUnique({ where: { id } });

    if (!blog || blog.authorId !== payload.userId) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const updateData: any = { ...body };
    if ('tags' in body) {
      updateData.tags = normalizeTags(body.tags);
    }
    if (typeof body.published === 'boolean') {
      updateData.publishedAt = body.published
        ? blog.publishedAt || new Date()
        : null;
    }

    const updated = await prisma.blog.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json(formatTags(updated));
  } catch (error) {
    console.error('Update blog error:', error);
    return NextResponse.json(
      { error: 'Failed to update blog' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const token = req.headers.get('Authorization')?.split(' ')[1];
    const payload = await verifyToken(token || '');

    if (!payload) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const blog = await prisma.blog.findUnique({ where: { id } });

    if (!blog || blog.authorId !== payload.userId) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    await prisma.blog.delete({ where: { id } });

    return NextResponse.json({ message: 'Blog deleted successfully' });
  } catch (error) {
    console.error('Delete blog error:', error);
    return NextResponse.json(
      { error: 'Failed to delete blog' },
      { status: 500 }
    );
  }
}
