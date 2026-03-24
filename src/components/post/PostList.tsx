import { PostCard } from "./PostCard";
import { PostSummary } from "@/types/post";

interface PostListProps {
  posts: PostSummary[];
}

export function PostList({ posts }: PostListProps) {
  if (posts.length === 0) {
    return (
      <p className="py-16 text-center text-muted-foreground">
        아직 작성된 글이 없습니다.
      </p>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {posts.map((post) => (
        <PostCard key={post.id} post={post} />
      ))}
    </div>
  );
}
