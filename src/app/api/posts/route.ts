import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { posts, tags, postTags } from "@/lib/db/schema";
import { eq, desc, and, inArray, sql } from "drizzle-orm";
import { generateSlug } from "@/lib/utils/slug";
import { CreatePostInput, PostListResponse } from "@/types/post";

// GET /api/posts
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const page = Math.max(1, Number(searchParams.get("page") ?? "1"));
  const pageSize = Math.min(50, Number(searchParams.get("pageSize") ?? "12"));
  const tag = searchParams.get("tag");

  try {
    let postQuery = db
      .select({
        id: posts.id,
        title: posts.title,
        slug: posts.slug,
        excerpt: posts.excerpt,
        published: posts.published,
        createdAt: posts.createdAt,
        updatedAt: posts.updatedAt,
      })
      .from(posts)
      .where(eq(posts.published, true))
      .orderBy(desc(posts.createdAt))
      .limit(pageSize)
      .offset((page - 1) * pageSize);

    const postRows = await postQuery;

    if (postRows.length === 0) {
      const response: PostListResponse = {
        posts: [],
        total: 0,
        page,
        pageSize,
      };
      return NextResponse.json(response);
    }

    const postIds = postRows.map((p) => p.id);

    // 태그 조회
    const tagRows = await db
      .select({
        postId: postTags.postId,
        tagName: tags.name,
      })
      .from(postTags)
      .innerJoin(tags, eq(postTags.tagId, tags.id))
      .where(inArray(postTags.postId, postIds));

    const tagsByPostId = tagRows.reduce<Record<string, string[]>>(
      (acc, row) => {
        if (!acc[row.postId]) acc[row.postId] = [];
        acc[row.postId].push(row.tagName);
        return acc;
      },
      {}
    );

    // 태그 필터
    const filteredPosts = tag
      ? postRows.filter((p) =>
          (tagsByPostId[p.id] ?? []).includes(tag)
        )
      : postRows;

    const [{ count }] = await db
      .select({ count: sql<number>`count(*)` })
      .from(posts)
      .where(eq(posts.published, true));

    const response: PostListResponse = {
      posts: filteredPosts.map((p) => ({
        ...p,
        tags: tagsByPostId[p.id] ?? [],
        createdAt: p.createdAt.toISOString(),
        updatedAt: p.updatedAt.toISOString(),
      })),
      total: Number(count),
      page,
      pageSize,
    };

    return NextResponse.json(response);
  } catch {
    return NextResponse.json(
      { error: "글 목록을 불러오는 데 실패했습니다." },
      { status: 500 }
    );
  }
}

// POST /api/posts
export async function POST(request: NextRequest) {
  try {
    const body: CreatePostInput = await request.json();
    const { title, content, excerpt, published = false, tags: tagNames = [] } = body;

    if (!title || !content) {
      return NextResponse.json(
        { error: "제목과 내용은 필수입니다." },
        { status: 400 }
      );
    }

    const slug = generateSlug(title);

    const [post] = await db
      .insert(posts)
      .values({ title, slug, content, excerpt, published })
      .returning();

    // 태그 처리
    if (tagNames.length > 0) {
      await upsertTags(post.id, tagNames);
    }

    return NextResponse.json(post, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "글 생성에 실패했습니다." },
      { status: 500 }
    );
  }
}

async function upsertTags(postId: string, tagNames: string[]) {
  for (const name of tagNames) {
    // 태그 upsert
    const [tag] = await db
      .insert(tags)
      .values({ name })
      .onConflictDoUpdate({ target: tags.name, set: { name } })
      .returning();

    // post_tags 연결
    await db
      .insert(postTags)
      .values({ postId, tagId: tag.id })
      .onConflictDoNothing();
  }
}
