## 1. 架构设计

```mermaid
graph TD
  A[用户浏览器] --> B[Next.js前端应用]
  B --> C[Supabase SDK]
  C --> D[Supabase认证服务]
  C --> E[Supabase数据库]
  C --> F[Supabase存储服务]

  subgraph "前端层"
    B
  end

  subgraph "服务层 (Supabase提供)"
    D
    E
    F
  end
```

## 2. 技术栈描述

* **前端框架**: Next.js\@14 + React\@18

* **初始化工具**: create-next-app

* **样式方案**: Tailwind CSS\@3 + PostCSS

* **UI组件**: shadcn/ui + Radix UI

* **状态管理**: React Context + SWR

* **内容渲染**: react-markdown + react-syntax-highlighter

* **后端服务**: Supabase (数据库 + 认证 + 存储)

* **部署平台**: Vercel (与Next.js最佳集成)

## 3. 路由定义

| 路由                      | 用途             |
| ----------------------- | -------------- |
| /                       | 首页，展示文章列表和个人简介 |
| /blog/\[slug]           | 文章详情页，展示完整内容   |
| /category/\[slug]       | 分类页面，按技术栈筛选文章  |
| /about                  | 关于页面，展示个人信息    |
| /admin                  | 管理后台入口         |
| /admin/login            | 管理员登录页面        |
| /admin/dashboard        | 管理后台主面板        |
| /admin/posts            | 文章管理列表         |
| /admin/posts/new        | 新建文章页面         |
| /admin/posts/\[id]/edit | 编辑文章页面         |

## 4. 数据模型

### 4.1 数据模型定义

```mermaid
erDiagram
  POSTS ||--o{ TAGS : contains
  POSTS ||--o{ CATEGORIES : belongs_to
  
  POSTS {
    uuid id PK
    string title
    string slug UK
    text content
    text excerpt
    string cover_image
    boolean published
    timestamp created_at
    timestamp updated_at
    uuid author_id FK
  }
  
  CATEGORIES {
    uuid id PK
    string name UK
    string slug UK
    string description
    int post_count
  }
  
  TAGS {
    uuid id PK
    string name UK
    string slug UK
    int usage_count
  }
  
  POST_TAGS {
    uuid post_id FK
    uuid tag_id FK
  }
```

### 4.2 数据定义语言

文章表 (posts)

```sql
-- 创建文章表
CREATE TABLE posts (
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
CREATE INDEX idx_posts_slug ON posts(slug);
CREATE INDEX idx_posts_published ON posts(published);
CREATE INDEX idx_posts_created_at ON posts(created_at DESC);

-- 授权访问
GRANT SELECT ON posts TO anon;
GRANT ALL ON posts TO authenticated;
```

分类表 (categories)

```sql
-- 创建分类表
CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) UNIQUE NOT NULL,
  slug VARCHAR(100) UNIQUE NOT NULL,
  description TEXT,
  post_count INTEGER DEFAULT 0
);

-- 授权访问
GRANT SELECT ON categories TO anon;
GRANT ALL ON categories TO authenticated;
```

标签表 (tags)

```sql
-- 创建标签表
CREATE TABLE tags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(50) UNIQUE NOT NULL,
  slug VARCHAR(50) UNIQUE NOT NULL,
  usage_count INTEGER DEFAULT 0
);

-- 授权访问
GRANT SELECT ON tags TO anon;
GRANT ALL ON tags TO authenticated;
```

文章标签关联表 (post\_tags)

```sql
-- 创建关联表
CREATE TABLE post_tags (
  post_id UUID REFERENCES posts(id) ON DELETE CASCADE,
  tag_id UUID REFERENCES tags(id) ON DELETE CASCADE,
  PRIMARY KEY (post_id, tag_id)
);

-- 授权访问
GRANT SELECT ON post_tags TO anon;
GRANT ALL ON post_tags TO authenticated;
```

### 4.3 存储策略

文章封面图存储策略：

```sql
-- 创建存储桶
INSERT INTO storage.buckets (id, name, public) VALUES ('blog-covers', 'blog-covers', true);

-- 设置公开访问策略
CREATE POLICY "Public Access" ON storage.objects
  FOR SELECT USING (bucket_id = 'blog-covers');

-- 设置上传策略（仅认证用户）
CREATE POLICY "Authenticated users can upload" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'blog-covers' AND auth.role() = 'authenticated');
```

## 5. 性能优化策略

1. **静态生成**: 使用Next.js的静态生成功能，文章页面在构建时预渲染
2. **增量静态再生**: 配置revalidate，文章内容更新后自动重新生成页面
3. **图片优化**: 使用Next.js Image组件，自动优化图片大小和格式

* **代码分割**: 路由级别的代码分割，减少首屏加载时间
* **缓存策略**: 使用SWR进行数据缓存，减少不必要的API调用
* **SEO优化**: 自动生成sitemap.xml和robots.txt，支持自定义meta标签

