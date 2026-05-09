const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

const posts = [
  {
    title: 'Designing Next.js Systems That Stay Fast After Launch',
    slug: 'designing-nextjs-systems-that-stay-fast-after-launch',
    excerpt: 'A practical field guide to caching, route boundaries, database reads, and UI decisions that keep product velocity high.',
    category: 'Web Development',
    tags: ['nextjs', 'architecture', 'performance'],
    cover: 'https://images.unsplash.com/photo-1518005020951-eccb494ad742?auto=format&fit=crop&w=1400&q=80',
    readTime: 8,
    content: '<h2>Performance is an architecture habit</h2><p>Fast applications are rarely saved by one heroic optimization. They stay fast because the data model, routes, cache strategy, and interface all respect the same constraints.</p><p>Start by deciding which routes are genuinely dynamic. Keep reading paths simple, push writes through focused endpoints, and resist coupling your public article pages to dashboard-only state.</p><h3>Useful rules</h3><ul><li>Fetch server-side when the data defines the page.</li><li>Cache stable editorial content aggressively.</li><li>Keep mutation routes boring and explicit.</li></ul>',
  },
  {
    title: 'What I Log When Debugging Production Incidents',
    slug: 'what-i-log-when-debugging-production-incidents',
    excerpt: 'Logs are only useful when they explain intent, timing, user impact, and the shape of failure without leaking secrets.',
    category: 'DevOps',
    tags: ['observability', 'logging', 'production'],
    cover: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1400&q=80',
    readTime: 6,
    content: '<h2>Logs should tell a story</h2><p>The fastest incidents to resolve are the ones where logs show what the system believed it was doing. Include request ids, domain ids, timing, and safe summaries of decision points.</p><p>Avoid dumping entire payloads. You want enough signal to reconstruct the failure without creating a second security problem.</p>',
  },
  {
    title: 'A Calm Introduction to Vector Search for App Developers',
    slug: 'a-calm-introduction-to-vector-search-for-app-developers',
    excerpt: 'Vector search is less mysterious when you treat it as retrieval with fuzzy coordinates and clear product constraints.',
    category: 'AI/ML',
    tags: ['ai', 'embeddings', 'search'],
    cover: 'https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=1400&q=80',
    readTime: 7,
    content: '<h2>Retrieval before magic</h2><p>Embeddings turn content into coordinates. Search compares those coordinates. The product work is deciding what to embed, when to refresh it, and how to evaluate whether results are actually useful.</p><p>Begin with a small corpus, human-readable result previews, and a feedback loop. Fancy infrastructure can wait.</p>',
  },
  {
    title: 'Database Indexes I Reach For First',
    slug: 'database-indexes-i-reach-for-first',
    excerpt: 'A concise map of the index choices that matter most for everyday product queries.',
    category: 'Database',
    tags: ['database', 'indexes', 'sql'],
    cover: 'https://images.unsplash.com/photo-1544383835-bda2bc66a55d?auto=format&fit=crop&w=1400&q=80',
    readTime: 5,
    content: '<h2>Indexes are product design</h2><p>Every index encodes a bet about how people use the product. Start with equality filters, ordering columns, and foreign keys that appear in common joins.</p><p>Measure before and after. Indexes speed reads, but they are not free for writes.</p>',
  },
];

async function main() {
  const password = await bcrypt.hash('password123', 10);
  const user = await prisma.user.upsert({
    where: { email: 'writer@example.com' },
    update: {},
    create: {
      name: 'Shubham Kudekar',
      email: 'writer@example.com',
      password,
      bio: 'Software builder writing practical notes on web systems, AI tooling, and developer craft.',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80',
    },
  });

  for (const post of posts) {
    await prisma.blog.upsert({
      where: { slug: post.slug },
      update: {},
      create: {
        ...post,
        published: true,
        publishedAt: new Date(),
        views: Math.floor(Math.random() * 900) + 120,
        authorId: user.id,
      },
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
