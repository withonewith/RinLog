import {
  pgTable,
  uuid,
  text,
  boolean,
  timestamp,
  real,
  primaryKey,
  check,
  uniqueIndex,
  index,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

// pgvector 커스텀 타입
import { customType } from "drizzle-orm/pg-core";

const vector = customType<{ data: number[]; driverData: string }>({
  dataType() {
    return "vector(1536)";
  },
  toDriver(value: number[]): string {
    return `[${value.join(",")}]`;
  },
  fromDriver(value: string): number[] {
    return value
      .replace(/^\[|\]$/g, "")
      .split(",")
      .map(Number);
  },
});

// ─── Posts ───────────────────────────────────────────────────────────────────

export const posts = pgTable(
  "posts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    title: text("title").notNull(),
    slug: text("slug").notNull(),
    content: text("content").notNull(), // TipTap JSON (stringified)
    excerpt: text("excerpt"),
    published: boolean("published").notNull().default(false),
    embedding: vector("embedding"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("posts_slug_unique").on(table.slug),
    index("posts_published_created_at_idx").on(
      table.published,
      table.createdAt
    ),
  ]
);

// ─── Tags ────────────────────────────────────────────────────────────────────

export const tags = pgTable("tags", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull().unique(),
});

// ─── Post Tags (M:N) ─────────────────────────────────────────────────────────

export const postTags = pgTable(
  "post_tags",
  {
    postId: uuid("post_id")
      .notNull()
      .references(() => posts.id, { onDelete: "cascade" }),
    tagId: uuid("tag_id")
      .notNull()
      .references(() => tags.id, { onDelete: "cascade" }),
  },
  (table) => [primaryKey({ columns: [table.postId, table.tagId] })]
);

// ─── Post Relations ───────────────────────────────────────────────────────────

export const postRelations = pgTable(
  "post_relations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    fromPostId: uuid("from_post_id")
      .notNull()
      .references(() => posts.id, { onDelete: "cascade" }),
    toPostId: uuid("to_post_id")
      .notNull()
      .references(() => posts.id, { onDelete: "cascade" }),
    type: text("type").notNull(),
    weight: real("weight").notNull().default(1.0),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    check("post_relations_type_check", sql`${table.type} IN ('manual', 'tag', 'semantic')`),
    uniqueIndex("post_relations_unique").on(
      table.fromPostId,
      table.toPostId,
      table.type
    ),
    index("post_relations_from_idx").on(table.fromPostId, table.type),
    index("post_relations_to_idx").on(table.toPostId, table.type),
  ]
);

// ─── Comments ────────────────────────────────────────────────────────────────

export const comments = pgTable(
  "comments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    postId: uuid("post_id")
      .notNull()
      .references(() => posts.id, { onDelete: "cascade" }),
    parentId: uuid("parent_id"),
    nickname: text("nickname").notNull(),
    passwordHash: text("password_hash").notNull(),
    content: text("content").notNull(),
    ipHash: text("ip_hash").notNull(),
    isHidden: boolean("is_hidden").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("comments_post_id_created_at_idx").on(table.postId, table.createdAt),
  ]
);

// ─── Type Exports ─────────────────────────────────────────────────────────────

export type Post = typeof posts.$inferSelect;
export type NewPost = typeof posts.$inferInsert;
export type Tag = typeof tags.$inferSelect;
export type PostTag = typeof postTags.$inferSelect;
export type PostRelation = typeof postRelations.$inferSelect;
export type Comment = typeof comments.$inferSelect;
export type NewComment = typeof comments.$inferInsert;
