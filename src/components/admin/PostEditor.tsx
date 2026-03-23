"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ReactMarkdown from "react-markdown";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/cjs/styles/prism";

export function PostEditor({ post = null }: { post?: any }) {
  const router = useRouter();
  const supabase = createClient();
  const [loading, setLoading] = useState(false);
  
  // Form state
  const [title, setTitle] = useState(post?.title || "");
  const [slug, setSlug] = useState(post?.slug || "");
  const [content, setContent] = useState(post?.content || "");
  const [excerpt, setExcerpt] = useState(post?.excerpt || "");
  const [coverImage, setCoverImage] = useState(post?.cover_image || "");
  const [published, setPublished] = useState(post?.published || false);

  // Auto-generate slug from title if empty
  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTitle = e.target.value;
    setTitle(newTitle);
    if (!post && !slug) {
      // Basic slugification for Chinese/English
      const generatedSlug = newTitle
        .toLowerCase()
        .replace(/\s+/g, '-')
        .replace(/[^\w\u4e00-\u9fa5\-]+/g, '')
        .replace(/\-\-+/g, '-')
        .replace(/^-+/, '')
        .replace(/-+$/, '');
      setSlug(generatedSlug);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !slug || !content) {
      alert("标题、Slug和内容不能为空");
      return;
    }

    setLoading(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) throw new Error("用户未登录");

      const postData = {
        title,
        slug,
        content,
        excerpt,
        cover_image: coverImage,
        published,
        updated_at: new Date().toISOString(),
      };

      if (post?.id) {
        // Update existing post
        const { error } = await supabase
          .from('posts')
          .update(postData)
          .eq('id', post.id);
          
        if (error) throw error;
      } else {
        // Create new post
        const { error } = await supabase
          .from('posts')
          .insert([{ ...postData, author_id: user.id }]);
          
        if (error) throw error;
      }

      router.push("/admin/posts");
      router.refresh();
    } catch (error: any) {
      console.error("保存失败:", error);
      alert(`保存失败: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">{post ? "编辑文章" : "新建文章"}</h2>
        <div className="flex items-center gap-4">
          <div className="flex items-center space-x-2">
            <Switch 
              id="published" 
              checked={published}
              onCheckedChange={setPublished}
            />
            <Label htmlFor="published">{published ? "已发布" : "草稿"}</Label>
          </div>
          <Button type="button" variant="outline" onClick={() => router.back()}>
            取消
          </Button>
          <Button type="submit" disabled={loading}>
            {loading ? "保存中..." : "保存文章"}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardContent className="pt-6 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">标题 *</Label>
                <Input 
                  id="title" 
                  value={title}
                  onChange={handleTitleChange}
                  placeholder="输入文章标题"
                  required
                />
              </div>
              
              <Tabs defaultValue="edit" className="w-full">
                <TabsList className="mb-2">
                  <TabsTrigger value="edit">编辑内容</TabsTrigger>
                  <TabsTrigger value="preview">预览</TabsTrigger>
                </TabsList>
                <TabsContent value="edit">
                  <Textarea 
                    id="content" 
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="支持 Markdown 语法..."
                    className="min-h-[500px] font-mono"
                    required
                  />
                </TabsContent>
                <TabsContent value="preview" className="border rounded-md p-4 min-h-[500px] bg-white">
                  <div className="prose prose-slate max-w-none">
                    <ReactMarkdown
                      components={{
                        code({ inline, className, children, ...props }: any) {
                          const match = /language-(\w+)/.exec(className || "");
                          return !inline && match ? (
                            <SyntaxHighlighter
                              style={vscDarkPlus as any}
                              language={match[1]}
                              PreTag="div"
                              {...props}
                            >
                              {String(children).replace(/\n$/, "")}
                            </SyntaxHighlighter>
                          ) : (
                            <code className="bg-muted px-1.5 py-0.5 rounded-md" {...props}>
                              {children}
                            </code>
                          );
                        }
                      }}
                    >
                      {content || "*暂无内容*"}
                    </ReactMarkdown>
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardContent className="pt-6 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="slug">URL Slug (路径) *</Label>
                <Input 
                  id="slug" 
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="my-first-post"
                  required
                />
                <p className="text-xs text-muted-foreground">文章的访问路径，需唯一</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="cover_image">封面图片 URL</Label>
                <Input 
                  id="cover_image" 
                  value={coverImage}
                  onChange={(e) => setCoverImage(e.target.value)}
                  placeholder="https://..."
                />
                {coverImage && (
                  <div className="mt-2 rounded-md overflow-hidden h-32 border">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={coverImage} alt="封面预览" className="w-full h-full object-cover" />
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="excerpt">摘要</Label>
                <Textarea 
                  id="excerpt" 
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                  placeholder="文章简短描述..."
                  className="h-24"
                />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  );
}