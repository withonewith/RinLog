import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { posts, tags, postTags, postRelations } from "@/lib/db/schema";
import { eq, inArray } from "drizzle-orm";
import { UpdatePostInput, PostDetail } from "@/types/post";

type RouteContext = { params: Promise<{ id: string }> };

// GET /api/posts/:id
export async function GET(_request: NextRequest, { params }: RouteContext) {
  const { id } = await params;

  try {
    const [post] = await db.select().from(posts).where(eq(posts.id, id));

    if (!post) {
      return NextResponse.json({ error: "글을 찾을 수 없습니다." }, { status: 404 });
    }

    // 태그 조회
    const tagRows = await db
      .select({ name: tags.name })
      .from(postTags)
      .innerJoin(tags, eq(postTags.tagId, tags.id))
      .where(eq(postTags.postId, id));

    // 연관 글 조회
    const relationRows = await db
      .select({
        toPostId: postRelations.toPostId,
        type: postRelations.type,
        weight: postRelations.weight,
      })
      .from(postRelations)
      .where(eq(postRelations.fromPostId, id));

    const relatedPostIds = relationRows.map((r) => r.toPostId);
    const relatedPostRows =
      relatedPostIds.length > 0
        ? await db
            .select({
              id: posts.id,
              title: posts.title,
              slug: posts.slug,
              excerpt: posts.excerpt,
            })
            .from(posts)
            .where(inArray(posts.id, relatedPostIds))
        : [];

    const relatedPostMap = Object.fromEntries(
      relatedPostRows.map((p) => [p.id, p])
    );

    const detail: PostDetail = {
      id: post.id,
      title: post.title,
      slug: post.slug,
      content: post.content,
      excerpt: post.excerpt,
      published: post.published,
      tags: tagRows.map((t) => t.name),
      createdAt: post.createdAt.toISOString(),
      updatedAt: post.updatedAt.toISOString(),
      relatedPosts: relationRows
        .filter((r) => relatedPostMap[r.toPostId])
        .map((r) => ({
          ...relatedPostMap[r.toPostId],
          relationType: r.type as "manual" | "tag" | "semantic",
          weight: r.weight,
        })),
    };

    return NextResponse.json(detail);
  } catch {
    return NextResponse.json(
      { error: "글을 불러오는 데 실패했습니다." },
      { status: 500 }
    );
  }
}

// PATCH /api/posts/:id
export async function PATCH(request: NextRequest, { params }: RouteContext) {
  const { id } = await params;

  try {
    const body: UpdatePostInput = await request.json();
    const { title, slug, content, excerpt, published, tags: tagNames } = body;

    const [existing] = await db.select().from(posts).where(eq(posts.id, id));
    if (!existing) {
      return NextResponse.json({ error: "글을 찾을 수 없습니다." }, { status: 404 });
    }

    const [updated] = await db
      .update(posts)
      .set({
        ...(title !== undefined && { title }),
        ...(slug !== undefined && { slug }),
        ...(content !== undefined && { content }),
        ...(excerpt !== undefined && { excerpt }),
        ...(published !== undefined && { published }),
        updatedAt: new Date(),
      })
      .where(eq(posts.id, id))
      .returning();

    // 태그 갱신
    if (tagNames !== undefined) {
      await db.delete(postTags).where(eq(postTags.postId, id));
      for (const name of tagNames) {
        const [tag] = await db
          .insert(tags)
          .values({ name })
          .onConflictDoUpdate({ target: tags.name, set: { name } })
          .returning();
        await db
          .insert(postTags)
          .values({ postId: id, tagId: tag.id })
          .onConflictDoNothing();
      }
    }

    return NextResponse.json(updated);
  } catch {
    return NextResponse.json(
      { error: "글 수정에 실패했습니다." },
      { status: 500 }
    );
  }
}

// DELETE /api/posts/:id
export async function DELETE(_request: NextRequest, { params }: RouteContext) {
  const { id } = await params;

  try {
    const [existing] = await db.select().from(posts).where(eq(posts.id, id));
    if (!existing) {
      return NextResponse.json({ error: "글을 찾을 수 없습니다." }, { status: 404 });
    }

    await db.delete(posts).where(eq(posts.id, id));
    return new NextResponse(null, { status: 204 });
  } catch {
    return NextResponse.json(
      { error: "글 삭제에 실패했습니다." },
      { status: 500 }
    );
  }
}
