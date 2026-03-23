-- 创建文章表
CREATE TABLE IF NOT EXISTS posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(255) NOT NULL,
  slug VARCHAR(255) UNIQUE NOT NULL,
  content TEXT NOT NULL,
  excerpt TEXT,
  cover_image VARCHAR(500),
  published BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  author_id UUID REFERENCES auth.users(id)
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_posts_slug ON posts(slug);
CREATE INDEX IF NOT EXISTS idx_posts_published ON posts(published);
CREATE INDEX IF NOT EXISTS idx_posts_created_at ON posts(created_at DESC);

-- 创建分类表
CREATE TABLE IF NOT EXISTS categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) UNIQUE NOT NULL,
  slug VARCHAR(100) UNIQUE NOT NULL,
  description TEXT,
  post_count INTEGER DEFAULT 0
);

-- 创建标签表
CREATE TABLE IF NOT EXISTS tags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(50) UNIQUE NOT NULL,
  slug VARCHAR(50) UNIQUE NOT NULL,
  usage_count INTEGER DEFAULT 0
);

-- 创建文章标签关联表
CREATE TABLE IF NOT EXISTS post_tags (
  post_id UUID REFERENCES posts(id) ON DELETE CASCADE,
  tag_id UUID REFERENCES tags(id) ON DELETE CASCADE,
  PRIMARY KEY (post_id, tag_id)
);

-- 启用 RLS
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE post_tags ENABLE ROW LEVEL SECURITY;

-- 授权访问
GRANT SELECT ON posts TO anon;
GRANT ALL ON posts TO authenticated;

GRANT SELECT ON categories TO anon;
GRANT ALL ON categories TO authenticated;

GRANT SELECT ON tags TO anon;
GRANT ALL ON tags TO authenticated;

GRANT SELECT ON post_tags TO anon;
GRANT ALL ON post_tags TO authenticated;

-- RLS 策略：公开读取已发布的文章
CREATE POLICY "Public can view published posts" ON posts
  FOR SELECT
  USING (published = true);

-- RLS 策略：认证用户可以管理所有文章
CREATE POLICY "Authenticated users can manage posts" ON posts
  FOR ALL
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

-- RLS 策略：公开读取分类
CREATE POLICY "Public can view categories" ON categories
  FOR SELECT
  USING (true);

-- RLS 策略：认证用户可以管理分类
CREATE POLICY "Authenticated users can manage categories" ON categories
  FOR ALL
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

-- RLS 策略：公开读取标签
CREATE POLICY "Public can view tags" ON tags
  FOR SELECT
  USING (true);

-- RLS 策略：认证用户可以管理标签
CREATE POLICY "Authenticated users can manage tags" ON tags
  FOR ALL
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

-- RLS 策略：公开读取文章标签关联
CREATE POLICY "Public can view post_tags" ON post_tags
  FOR SELECT
  USING (true);

-- RLS 策略：认证用户可以管理文章标签关联
CREATE POLICY "Authenticated users can manage post_tags" ON post_tags
  FOR ALL
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

-- 存储策略
-- 创建存储桶
INSERT INTO storage.buckets (id, name, public) 
VALUES ('blog-covers', 'blog-covers', true)
ON CONFLICT (id) DO NOTHING;

-- 设置公开访问策略
CREATE POLICY "Public Access" ON storage.objects
  FOR SELECT USING (bucket_id = 'blog-covers');

-- 设置上传策略（仅认证用户）
CREATE POLICY "Authenticated users can upload" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'blog-covers' AND auth.role() = 'authenticated');
  
-- 设置更新策略（仅认证用户）
CREATE POLICY "Authenticated users can update" ON storage.objects
  FOR UPDATE USING (bucket_id = 'blog-covers' AND auth.role() = 'authenticated');
  
-- 设置删除策略（仅认证用户）
CREATE POLICY "Authenticated users can delete" ON storage.objects
  FOR DELETE USING (bucket_id = 'blog-covers' AND auth.role() = 'authenticated');
