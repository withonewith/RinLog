export interface CommentItem {
  id: string;
  postId: string;
  parentId: string | null;
  nickname: string;
  content: string;
  isHidden: boolean;
  createdAt: string;
  replies?: CommentItem[];
}

export interface CreateCommentInput {
  postId: string;
  parentId?: string;
  nickname: string;
  password: string;
  content: string;
}

export interface UpdateCommentInput {
  password: string;
  content: string;
}
