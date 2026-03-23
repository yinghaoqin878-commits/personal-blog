import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase-server";
import { PostEditor } from "@/components/admin/PostEditor";

export default async function NewPostPage() {
  const supabase = createClient();
  const { data: { session } } = await supabase.auth.getSession();

  if (!session) {
    redirect("/admin/login");
  }

  return (
    <div className="container mx-auto px-4 md:px-6 py-8">
      <PostEditor />
    </div>
  );
}