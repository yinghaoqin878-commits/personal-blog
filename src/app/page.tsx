import Link from "next/link";
import { format } from "date-fns";
import { zhCN } from "date-fns/locale";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
/* eslint-disable @next/next/no-img-element */
import { Github, Twitter, MapPin, Briefcase } from "lucide-react";
import { createClient } from "@/lib/supabase-server";

// This forces Next.js to dynamically render this page on each request
export const dynamic = 'force-dynamic';

export default async function Home() {
  const supabase = createClient();
  
  // Fetch published posts
  const { data: posts } = await supabase
    .from('posts')
    .select('*, post_tags(tags(name, slug))')
    .eq('published', true)
    .order('created_at', { ascending: false });

  // Fetch categories
  const { data: categories } = await supabase
    .from('categories')
    .select('*')
    .order('post_count', { ascending: false })
    .limit(5);

  return (
    <div className="container mx-auto px-4 md:px-6 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Main Content - Post List */}
        <div className="lg:col-span-8 space-y-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold tracking-tight">最新文章</h2>
          </div>
          
          {posts && posts.length > 0 ? (
            <div className="grid gap-6">
              {posts.map((post) => (
                <Link href={`/blog/${post.slug}`} key={post.id}>
                  <Card className="hover:shadow-md transition-all duration-200 border-border/50 hover:border-blue-200 group">
                    {post.cover_image && (
                      <div className="w-full h-48 sm:h-64 overflow-hidden rounded-t-lg">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img 
                          src={post.cover_image} 
                          alt={post.title} 
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                    )}
                    <CardHeader>
                      <div className="flex items-center space-x-2 text-sm text-muted-foreground mb-2">
                        <time dateTime={post.created_at}>
                          {format(new Date(post.created_at), 'yyyy年MM月dd日', { locale: zhCN })}
                        </time>
                      </div>
                      <CardTitle className="text-xl group-hover:text-blue-600 transition-colors">
                        {post.title}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <CardDescription className="text-base line-clamp-3">
                        {post.excerpt || post.content.substring(0, 150) + '...'}
                      </CardDescription>
                    </CardContent>
                    <CardFooter className="flex flex-wrap gap-2">
                      {post.post_tags?.map((pt: { tags: { name: string, slug: string } }) => (
                        <Badge key={pt.tags.slug} variant="secondary" className="hover:bg-blue-100">
                          {pt.tags.name}
                        </Badge>
                      ))}
                    </CardFooter>
                  </Card>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground bg-white rounded-lg border border-dashed">
              <p>暂无发布的文章</p>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-4 space-y-6">
          {/* Profile Card */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col items-center text-center space-y-4">
                <Avatar className="h-24 w-24 border-4 border-white shadow-sm">
                    <AvatarImage src="https://github.com/shadcn.png" alt="Avatar" />
                    <AvatarFallback>QYH</AvatarFallback>
                  </Avatar>
                <div>
                  <h3 className="text-xl font-bold">QYH</h3>
                  <p className="text-sm text-muted-foreground mt-1">全栈开发者 / 技术博主</p>
                </div>
                <p className="text-sm text-center">
                  热爱开源，专注于 Web 开发技术。在这里记录学习、分享经验。
                </p>
                <div className="flex items-center space-x-4 pt-2">
                  <Link href="https://github.com" target="_blank" className="text-muted-foreground hover:text-foreground">
                    <Github className="h-5 w-5" />
                  </Link>
                  <Link href="https://twitter.com" target="_blank" className="text-muted-foreground hover:text-foreground">
                    <Twitter className="h-5 w-5" />
                  </Link>
                </div>
                <div className="w-full pt-4 border-t space-y-2 text-sm">
                  <div className="flex items-center text-muted-foreground">
                    <MapPin className="h-4 w-4 mr-2" />
                    <span>中国, 深圳</span>
                  </div>
                  <div className="flex items-center text-muted-foreground">
                    <Briefcase className="h-4 w-4 mr-2" />
                    <span>Software Engineer</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Categories */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">分类导航</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {categories && categories.length > 0 ? (
                  categories.map((category) => (
                    <Link href={`/category/${category.slug}`} key={category.id}>
                      <Badge variant="outline" className="text-sm py-1 hover:bg-blue-50 cursor-pointer transition-colors">
                        {category.name}
                        <span className="ml-1.5 text-xs text-muted-foreground bg-muted px-1.5 py-0.5 rounded-full">
                          {category.post_count}
                        </span>
                      </Badge>
                    </Link>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground">暂无分类</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}