import { Suspense } from "react";
import { PostList } from "@/components/post/PostList";
import { PostListSkeleton } from "@/components/post/PostCardSkeleton";
import { PostListResponse } from "@/types/post";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Posts",
  description: "모든 글 목록",
};

async function fetchPosts(): Promise<PostListResponse> {
  const res = await fetch(
    `${process.env.NEXT_PUBLIC_SUPABASE_URL ? process.env.NEXTAUTH_URL ?? "http://localhost:3000" : "http://localhost:3000"}/api/posts`,
    { cache: "no-store" }
  );
  if (!res.ok) throw new Error("글 목록을 불러오지 못했습니다.");
  return res.json();
}

async function PostsContent() {
  try {
    const data = await fetchPosts();
    return <PostList posts={data.posts} />;
  } catch {
    return (
      <p className="py-16 text-center text-muted-foreground">
        글 목록을 불러오지 못했습니다.
      </p>
    );
  }
}

export default function PostsPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 space-y-8">
      <h1 className="text-3xl font-bold tracking-tight">Posts</h1>
      <Suspense fallback={<PostListSkeleton />}>
        <PostsContent />
      </Suspense>
    </div>
  );
}
