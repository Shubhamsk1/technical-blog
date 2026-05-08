const { execFileSync } = require('child_process');
const path = require('path');

const dbPath = path.join(__dirname, 'dev.db');

const schema = `
CREATE TABLE IF NOT EXISTS User (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL,
  avatar TEXT,
  bio TEXT,
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME NOT NULL
);

CREATE TABLE IF NOT EXISTS Blog (
  id TEXT PRIMARY KEY NOT NULL,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  content TEXT NOT NULL,
  excerpt TEXT NOT NULL,
  cover TEXT,
  category TEXT NOT NULL,
  tags TEXT NOT NULL DEFAULT '',
  views INTEGER NOT NULL DEFAULT 0,
  readTime INTEGER NOT NULL DEFAULT 1,
  published BOOLEAN NOT NULL DEFAULT false,
  publishedAt DATETIME,
  authorId TEXT NOT NULL,
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME NOT NULL,
  CONSTRAINT Blog_authorId_fkey FOREIGN KEY (authorId) REFERENCES User (id) ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS Comment (
  id TEXT PRIMARY KEY NOT NULL,
  content TEXT NOT NULL,
  blogId TEXT NOT NULL,
  authorId TEXT NOT NULL,
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME NOT NULL,
  CONSTRAINT Comment_blogId_fkey FOREIGN KEY (blogId) REFERENCES Blog (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT Comment_authorId_fkey FOREIGN KEY (authorId) REFERENCES User (id) ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS Like (
  id TEXT PRIMARY KEY NOT NULL,
  blogId TEXT NOT NULL,
  authorId TEXT NOT NULL,
  createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT Like_blogId_fkey FOREIGN KEY (blogId) REFERENCES Blog (id) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT Like_authorId_fkey FOREIGN KEY (authorId) REFERENCES User (id) ON DELETE CASCADE ON UPDATE CASCADE
);

CREATE INDEX IF NOT EXISTS Blog_authorId_idx ON Blog(authorId);
CREATE INDEX IF NOT EXISTS Blog_published_publishedAt_idx ON Blog(published, publishedAt);
CREATE INDEX IF NOT EXISTS Blog_category_idx ON Blog(category);
CREATE INDEX IF NOT EXISTS Comment_blogId_idx ON Comment(blogId);
CREATE INDEX IF NOT EXISTS Comment_authorId_idx ON Comment(authorId);
CREATE UNIQUE INDEX IF NOT EXISTS Like_blogId_authorId_key ON Like(blogId, authorId);
CREATE INDEX IF NOT EXISTS Like_authorId_idx ON Like(authorId);
`;

execFileSync('sqlite3', [dbPath, schema], { stdio: 'inherit' });
