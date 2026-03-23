import { notFound } from "next/navigation";
import { format } from "date-fns";
import { zhCN } from "date-fns/locale";
import ReactMarkdown from "react-markdown";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/cjs/styles/prism";
import { Calendar, Clock, Tag } from "lucide-react";
import { Badge } from "@/components/ui/badge";
/* eslint-disable @typescript-eslint/no-explicit-any */
import { createClient } from "@/lib/supabase-server";

// This forces Next.js to dynamically render this page on each request
export const dynamic = 'force-dynamic';

export default async function BlogPost({ params }: { params: { slug: string | string[] } }) {
  const supabase = createClient();
  
  const slug = Array.isArray(params.slug) ? params.slug[0] : params.slug;

  const { data: post } = await supabase
    .from('posts')
    .select('*, post_tags(tags(name, slug))')
    .eq('slug', slug)
    .eq('published', true)
    .single();

  if (!post) {
    notFound();
  }

  // Calculate estimated reading time (roughly 275 words per minute)
  const wordCount = post.content.trim().split(/\s+/).length;
  const readingTime = Math.max(1, Math.ceil(wordCount / 275));

  return (
    <div className="container mx-auto px-4 md:px-6 py-8 max-w-4xl">
      <article className="bg-white rounded-xl shadow-sm border p-6 md:p-10">
        <header className="mb-10 text-center space-y-4 border-b pb-8">
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-900 leading-tight">
            {post.title}
          </h1>
          
          <div className="flex flex-wrap items-center justify-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center">
              <Calendar className="mr-1.5 h-4 w-4" />
              <time dateTime={post.created_at}>
                {format(new Date(post.created_at), 'yyyy年MM月dd日', { locale: zhCN })}
              </time>
            </div>
            <div className="flex items-center">
              <Clock className="mr-1.5 h-4 w-4" />
              <span>{readingTime} 分钟阅读</span>
            </div>
          </div>

          {post.post_tags && post.post_tags.length > 0 && (
            <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
              <Tag className="h-4 w-4 text-muted-foreground" />
              {post.post_tags.map((pt: any) => (
                <Badge key={pt.tags.slug} variant="secondary">
                  {pt.tags.name}
                </Badge>
              ))}
            </div>
          )}
        </header>

        {post.cover_image && (
          <div className="mb-10 rounded-lg overflow-hidden border">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img 
              src={post.cover_image} 
              alt={post.title} 
              className="w-full h-auto object-cover max-h-[400px]"
            />
          </div>
        )}

        <div className="prose prose-slate md:prose-lg max-w-none">
          <ReactMarkdown
            components={{
              code({ inline, className, children, ...props }: any) {
                const match = /language-(\w+)/.exec(className || "");
                return !inline && match ? (
                  <SyntaxHighlighter
                    style={vscDarkPlus as any}
                    language={match[1]}
                    PreTag="div"
                    className="rounded-md my-4"
                    {...props}
                  >
                    {String(children).replace(/\n$/, "")}
                  </SyntaxHighlighter>
                ) : (
                  <code className="bg-muted px-1.5 py-0.5 rounded-md text-sm font-mono text-red-500" {...props}>
                    {children}
                  </code>
                );
              },
              img({ src, alt }) {
                return (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={src}
                    alt={alt}
                    className="rounded-lg border shadow-sm my-8"
                    loading="lazy"
                  />
                );
              },
              a({ href, children }) {
                return (
                  <a href={href} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline">
                    {children}
                  </a>
                );
              },
            }}
          >
            {post.content}
          </ReactMarkdown>
        </div>
      </article>
    </div>
  );
}