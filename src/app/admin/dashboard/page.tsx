import { redirect } from "next/navigation";
import Link from "next/link";
import { format } from "date-fns";
import { zhCN } from "date-fns/locale";
import { createClient } from "@/lib/supabase-server";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, FileText, Users, Eye, BarChart2 } from "lucide-react";

export const dynamic = 'force-dynamic';

export default async function AdminDashboard() {
  const supabase = createClient();
  const { data: { session } } = await supabase.auth.getSession();

  if (!session) {
    redirect("/admin/login");
  }

  // Fetch some stats
  const { count: postsCount } = await supabase
    .from('posts')
    .select('*', { count: 'exact', head: true });
    
  const { count: publishedCount } = await supabase
    .from('posts')
    .select('*', { count: 'exact', head: true })
    .eq('published', true);

  // Fetch recent posts
  const { data: recentPosts } = await supabase
    .from('posts')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(5);

  return (
    <div className="container mx-auto px-4 md:px-6 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">控制台</h1>
          <p className="text-muted-foreground mt-1">欢迎回来，管理员</p>
        </div>
        <div className="flex gap-4">
          <Link href="/admin/posts/new">
            <Button>
              <Plus className="mr-2 h-4 w-4" /> 新建文章
            </Button>
          </Link>
          <form action="/auth/signout" method="post">
            <Button variant="outline" type="submit">退出登录</Button>
          </form>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">总文章数</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{postsCount || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">
              包含草稿和已发布
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">已发布</CardTitle>
            <Eye className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{publishedCount || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">
              对外公开可见的文章
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">总阅读量</CardTitle>
            <BarChart2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">1,234</div>
            <p className="text-xs text-muted-foreground mt-1">
              模拟数据
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">访客数</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">892</div>
            <p className="text-xs text-muted-foreground mt-1">
              模拟数据
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Posts */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle>最近文章</CardTitle>
              <CardDescription>你最近创建或修改的文章</CardDescription>
            </div>
            <Link href="/admin/posts">
              <Button variant="ghost" size="sm">查看全部</Button>
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          {recentPosts && recentPosts.length > 0 ? (
            <div className="space-y-4">
              {recentPosts.map((post) => (
                <div key={post.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-slate-50 transition-colors">
                  <div className="space-y-1">
                    <Link href={`/admin/posts/${post.id}`} className="font-medium hover:text-blue-600 transition-colors">
                      {post.title}
                    </Link>
                    <div className="flex items-center text-xs text-muted-foreground gap-4">
                      <span>{format(new Date(post.created_at), 'yyyy-MM-dd HH:mm', { locale: zhCN })}</span>
                      <span className={`px-2 py-0.5 rounded-full text-xs ${post.published ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-700'}`}>
                        {post.published ? '已发布' : '草稿'}
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Link href={`/admin/posts/${post.id}`}>
                      <Button variant="outline" size="sm">编辑</Button>
                    </Link>
                    {post.published && (
                      <Link href={`/blog/${post.slug}`} target="_blank">
                        <Button variant="ghost" size="sm">查看</Button>
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              暂无文章，<Link href="/admin/posts/new" className="text-blue-600 hover:underline">去写一篇</Link>吧！
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}