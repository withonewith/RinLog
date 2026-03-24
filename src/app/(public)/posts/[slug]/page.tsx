import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { PostDetail } from "@/types/post";
import type { Metadata } from "next";

type Props = { params: Promise<{ slug: string }> };

async function fetchPostBySlug(slug: string): Promise<PostDetail | null> {
  // slug로 id를 찾는 간접 조회 — 목록 API에서 slug 매칭
  const res = await fetch(
    `http://localhost:3000/api/posts?slug=${slug}`,
    { cache: "no-store" }
  );
  if (!res.ok) return null;
  const data = await res.json();
  // 목록에서 slug 매칭 후 id로 상세 조회
  const match = data.posts?.find((p: { slug: string }) => p.slug === slug);
  if (!match) return null;

  const detailRes = await fetch(`http://localhost:3000/api/posts/${match.id}`, {
    cache: "no-store",
  });
  if (!detailRes.ok) return null;
  return detailRes.json();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await fetchPostBySlug(slug);
  if (!post) return { title: "글을 찾을 수 없습니다." };
  return {
    title: post.title,
    description: post.excerpt ?? undefined,
  };
}

export default async function PostDetailPage({ params }: Props) {
  const { slug } = await params;
  const post = await fetchPostBySlug(slug);

  if (!post) notFound();

  const formattedDate = new Date(post.createdAt).toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <article className="space-y-6">
        <header className="space-y-3">
          <h1 className="text-3xl font-bold leading-tight tracking-tight">
            {post.title}
          </h1>
          <div className="flex items-center gap-3 text-sm text-muted-foreground">
            <time>{formattedDate}</time>
          </div>
          {post.tags.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {post.tags.map((tag) => (
                <Badge key={tag} variant="secondary">
                  {tag}
                </Badge>
              ))}
            </div>
          )}
        </header>

        <Separator />

        {/* 본문 — TipTap 렌더러는 Phase 2에서 추가 */}
        <div className="prose prose-neutral max-w-none dark:prose-invert">
          <pre className="whitespace-pre-wrap text-sm">{post.content}</pre>
        </div>
      </article>
    </div>
  );
}
