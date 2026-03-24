export type RelationType = "manual" | "tag" | "semantic";

export interface PostSummary {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  published: boolean;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface PostDetail extends PostSummary {
  content: string;
  relatedPosts: RelatedPost[];
}

export interface RelatedPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  relationType: RelationType;
  weight: number;
}

export interface PostListResponse {
  posts: PostSummary[];
  total: number;
  page: number;
  pageSize: number;
}

export interface CreatePostInput {
  title: string;
  slug: string;
  content: string;
  excerpt?: string;
  published?: boolean;
  tags?: string[];
}

export interface UpdatePostInput extends Partial<CreatePostInput> {}
