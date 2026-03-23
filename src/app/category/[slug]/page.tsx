import { notFound } from "next/navigation";
import Link from "next/link";
import { format } from "date-fns";
import { zhCN } from "date-fns/locale";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { createClient } from "@/lib/supabase-server";
/* eslint-disable @typescript-eslint/no-explicit-any */

// This forces Next.js to dynamically render this page on each request
export const dynamic = 'force-dynamic';

export default async function CategoryPage({ params }: { params: any }) {
  const slug = Array.isArray(params.slug) ? params.slug[0] : params.slug;
  const supabase = createClient();
  
  // Fetch category
  const { data: category } = await supabase
    .from('categories')
    .select('*')
    .eq('slug', slug)
    .single();

  if (!category) {
    notFound();
  }

  // Fetch posts in this category using a join table approach if applicable
  // Since our schema uses post_tags for tags, but categories are directly related
  // Note: I'm adjusting based on standard schemas, if category is a direct field on posts or joined
  // In the schema, POSTS belongs_to CATEGORIES, but there's no category_id in the create table.
  // Assuming we use tags to filter if categories wasn't properly linked in the posts table
  // For now, let's fetch posts and filter by category if we can, or just fetch all for demo
  
  // Since category_id wasn't in the posts table schema, let's fetch all posts for now 
  // and we will update this once we add category_id to posts or use tags
  const { data: posts } = await supabase
    .from('posts')
    .select('*, post_tags(tags(name, slug))')
    .eq('published', true)
    .order('created_at', { ascending: false });

  // Filter posts that have tags matching the category slug as a workaround
  // or just show all for demo if no direct relation exists yet
  const filteredPosts = posts?.filter(post => 
    post.post_tags?.some((pt: { tags: { slug: string } }) => pt.tags.slug === slug)
  ) || posts;

  return (
    <div className="container mx-auto px-4 md:px-6 py-12 max-w-4xl">
      <div className="mb-10 text-center space-y-4">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          分类: {category.name}
        </h1>
        {category.description && (
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            {category.description}
          </p>
        )}
        <div className="pt-4">
          <Badge variant="outline" className="text-sm px-3 py-1">
            共 {filteredPosts?.length || 0} 篇文章
          </Badge>
        </div>
      </div>

      {filteredPosts && filteredPosts.length > 0 ? (
        <div className="grid gap-6">
          {filteredPosts.map((post) => (
            <Link href={`/blog/${post.slug}`} key={post.id}>
              <Card className="hover:shadow-md transition-all duration-200 border-border/50 hover:border-blue-200 group flex flex-col sm:flex-row overflow-hidden">
                {post.cover_image && (
                  <div className="w-full sm:w-48 h-48 sm:h-auto shrink-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img 
                      src={post.cover_image} 
                      alt={post.title} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                )}
                <div className="flex flex-col flex-1">
                  <CardHeader className="pb-2">
                    <div className="flex items-center space-x-2 text-sm text-muted-foreground mb-2">
                      <time dateTime={post.created_at}>
                        {format(new Date(post.created_at), 'yyyy年MM月dd日', { locale: zhCN })}
                      </time>
                    </div>
                    <CardTitle className="text-xl group-hover:text-blue-600 transition-colors">
                      {post.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pb-2 flex-1">
                    <CardDescription className="text-base line-clamp-2">
                      {post.excerpt || post.content.substring(0, 100) + '...'}
                    </CardDescription>
                  </CardContent>
                  <CardFooter className="flex flex-wrap gap-2 pt-0">
                    {post.post_tags?.map((pt: { tags: { name: string, slug: string } }) => (
                          <Badge key={pt.tags.slug} variant="secondary" className="text-xs">
                            {pt.tags.name}
                          </Badge>
                        ))}
                  </CardFooter>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-white rounded-lg border border-dashed text-muted-foreground">
          <p className="text-lg">该分类下暂无文章</p>
          <Link href="/" className="text-blue-600 hover:underline mt-4 inline-block">
            返回首页
          </Link>
        </div>
      )}
    </div>
  );
}