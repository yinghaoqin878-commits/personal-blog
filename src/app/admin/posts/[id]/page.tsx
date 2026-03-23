import { redirect, notFound } from "next/navigation";
import { createClient } from "@/lib/supabase-server";
import { PostEditor } from "@/components/admin/PostEditor";

export default async function EditPostPage({ params }: { params: { id: string } }) {
  const supabase = createClient();
  const { data: { session } } = await supabase.auth.getSession();

  if (!session) {
    redirect("/admin/login");
  }

  const { data: post } = await supabase
    .from('posts')
    .select('*')
    .eq('id', params.id)
    .single();

  if (!post) {
    notFound();
  }

  return (
    <div className="container mx-auto px-4 md:px-6 py-8">
      <PostEditor post={post} />
    </div>
  );
}