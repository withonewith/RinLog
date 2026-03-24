# RinLog 개발 문서

> 개발 지식을 기록하고 자동으로 연결해주는 개인 지식 그래프 블로그

---

## 목차

1. [프로젝트 개요](#1-프로젝트-개요)
2. [기술 스택](#2-기술-스택)
3. [브랜치 전략](#3-브랜치-전략)
4. [디렉토리 구조](#4-디렉토리-구조)
5. [DB 스키마](#5-db-스키마)
6. [API 설계](#6-api-설계)
7. [컴포넌트 설계](#7-컴포넌트-설계)
8. [개발 규칙](#8-개발-규칙)
9. [개발 단계 (Phase)](#9-개발-단계-phase)
10. [환경 변수](#10-환경-변수)
11. [로컬 개발 가이드](#11-로컬-개발-가이드)

---

## 1. 프로젝트 개요

### 컨셉

개발 지식을 Markdown으로 기록하고, AI 임베딩 기반으로 글 간의 연관성을 자동으로 탐지해 지식 그래프로 시각화하는 개인 블로그

### 핵심 기능

| 기능 | 설명 |
|------|------|
| 글 작성 | TipTap WYSIWYG 에디터, Markdown 기반 |
| 내부 링크 | `[[글 제목]]` 형태 수동 링크 + AI 자동 추천 |
| 연관성 시스템 | 수동 링크 / 해시태그 / 벡터 임베딩 3종 |
| 그래프 뷰 | 글=노드, 관계=엣지 인터랙티브 시각화 |
| 댓글 | 비로그인 가능, rate limit, 신고, 금칙어 필터 |

---

## 2. 기술 스택

### Frontend

| 항목 | 기술 | 버전 |
|------|------|------|
| Framework | Next.js (App Router) | 15.x |
| Language | TypeScript | 5.x (strict) |
| Styling | Tailwind CSS | 4.x |
| UI 컴포넌트 | shadcn/ui | latest |
| 에디터 | TipTap | 2.x |
| 그래프 | react-force-graph | latest |
| 상태 관리 | Zustand | 5.x |
| 데이터 페칭 | TanStack Query | 5.x |

### Backend

| 항목 | 기술 |
|------|------|
| API | Next.js API Routes (App Router) |
| ORM | Drizzle ORM |
| DB | PostgreSQL (Supabase) + pgvector |
| 인증 | NextAuth.js v5 |
| Rate Limit | Upstash Redis + @upstash/ratelimit |
| 이미지 | Cloudflare R2 |
| AI Embedding | OpenAI text-embedding-3-small (1536차원) |

### 배포

| 항목 | 기술 |
|------|------|
| 호스팅 | Vercel |
| DB | Supabase |
| CDN/이미지 | Cloudflare R2 |

---

## 3. 브랜치 전략

1인 개발 기준, **GitHub Flow 경량화** 버전을 사용한다.

### 브랜치 구조

```
main          ← 배포 브랜치 (항상 배포 가능한 상태)
  └── feat/xxx    ← 기능 개발
  └── fix/xxx     ← 버그 수정
  └── chore/xxx   ← 설정, 의존성, 문서
  └── refactor/xxx ← 리팩토링
```

### 규칙

- `main`에 직접 push 금지. 항상 PR을 통해 머지
- PR은 셀프 리뷰 후 머지 (1인 개발이므로 approve 생략 가능)
- PR 머지 후 feature 브랜치는 즉시 삭제
- 커밋 메시지는 [Conventional Commits](https://www.conventionalcommits.org/) 형식 준수

### 커밋 메시지 형식

```
<type>(<scope>): <subject>

feat(editor): TipTap 에디터 기본 구성 추가
fix(graph): 노드 클릭 시 페이지 이동 오류 수정
chore(deps): react-force-graph 의존성 추가
refactor(post): PostCard 컴포넌트 분리
docs: 개발 문서 초안 작성
```

| type | 용도 |
|------|------|
| feat | 새로운 기능 |
| fix | 버그 수정 |
| chore | 빌드, 설정, 의존성 |
| refactor | 동작 변화 없는 코드 개선 |
| docs | 문서 |
| style | 코드 포맷, 스타일 |
| test | 테스트 |

### 브랜치 네이밍

```
feat/post-crud
feat/tiptap-editor
feat/graph-view
feat/comment-system
fix/post-slug-collision
chore/supabase-setup
```

---

## 4. 디렉토리 구조

```
RinLog/
├── src/
│   ├── app/
│   │   ├── (public)/                     # 공개 레이아웃 그룹
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx                  # 메인 홈
│   │   │   ├── posts/
│   │   │   │   ├── page.tsx              # 글 목록
│   │   │   │   └── [slug]/
│   │   │   │       └── page.tsx          # 글 상세
│   │   │   ├── graph/
│   │   │   │   └── page.tsx              # 전체 그래프 뷰
│   │   │   └── tags/
│   │   │       └── [tag]/
│   │   │           └── page.tsx          # 태그별 글 목록
│   │   ├── (admin)/                      # 인증 필요 레이아웃 그룹
│   │   │   ├── layout.tsx
│   │   │   └── admin/
│   │   │       └── posts/
│   │   │           ├── new/
│   │   │           │   └── page.tsx      # 글 작성
│   │   │           └── [id]/
│   │   │               └── edit/
│   │   │                   └── page.tsx  # 글 수정
│   │   └── api/
│   │       ├── posts/
│   │       │   ├── route.ts              # GET(목록), POST(생성)
│   │       │   └── [id]/
│   │       │       ├── route.ts          # GET, PATCH, DELETE
│   │       │       └── relations/
│   │       │           └── route.ts      # 연관 글 조회
│   │       ├── graph/
│   │       │   └── route.ts              # 그래프 노드/엣지 데이터
│   │       ├── comments/
│   │       │   ├── route.ts              # POST(생성)
│   │       │   └── [id]/
│   │       │       └── route.ts          # PATCH, DELETE, 신고
│   │       ├── search/
│   │       │   └── route.ts              # 전문 검색
│   │       ├── upload/
│   │       │   └── route.ts              # R2 presigned URL 발급
│   │       └── embed/
│   │           └── route.ts              # AI 임베딩 생성 (내부용)
│   │
│   ├── components/
│   │   ├── ui/                           # shadcn/ui 자동 생성 (수정 금지)
│   │   ├── layout/
│   │   │   ├── Header.tsx
│   │   │   ├── Sidebar.tsx
│   │   │   └── Footer.tsx
│   │   ├── post/
│   │   │   ├── PostCard.tsx              # 카드형 글 아이템
│   │   │   ├── PostList.tsx              # 글 리스트 래퍼
│   │   │   ├── PostDetail.tsx            # 글 상세 렌더러
│   │   │   └── RelatedPosts.tsx          # 연관 글 섹션
│   │   ├── editor/
│   │   │   ├── TipTapEditor.tsx          # 메인 에디터 (Client Component)
│   │   │   ├── EditorToolbar.tsx         # 툴바
│   │   │   ├── LinkSuggestion.tsx        # [[ ]] 자동완성 팝업
│   │   │   └── ImageUploader.tsx         # R2 이미지 업로드
│   │   ├── graph/
│   │   │   ├── GraphView.tsx             # 전체 그래프 (Client Component)
│   │   │   ├── MiniGraph.tsx             # 메인 페이지 미니뷰
│   │   │   └── NodeTooltip.tsx           # 노드 호버 툴팁
│   │   ├── comment/
│   │   │   ├── CommentList.tsx
│   │   │   ├── CommentForm.tsx
│   │   │   └── CommentItem.tsx
│   │   └── home/
│   │       ├── HeroSection.tsx
│   │       ├── RecentPosts.tsx
│   │       ├── HubPosts.tsx              # 허브 노드 (연결 많은 글)
│   │       ├── RelationTrend.tsx         # 연관 글 트렌드
│   │       └── ProfileSection.tsx
│   │
│   ├── lib/
│   │   ├── db/
│   │   │   ├── index.ts                  # Drizzle 클라이언트
│   │   │   └── schema.ts                 # 전체 스키마 정의
│   │   ├── ai/
│   │   │   └── embedding.ts              # OpenAI embedding 유틸
│   │   ├── r2/
│   │   │   └── upload.ts                 # R2 presigned URL 생성
│   │   ├── auth/
│   │   │   └── config.ts                 # NextAuth 설정
│   │   └── utils/
│   │       ├── cn.ts                     # clsx + tailwind-merge
│   │       ├── slug.ts                   # slug 생성 유틸
│   │       ├── graph.ts                  # 그래프 데이터 변환
│   │       └── profanity.ts              # 금칙어 필터
│   │
│   ├── hooks/
│   │   ├── useGraph.ts
│   │   ├── usePosts.ts
│   │   └── useDebounce.ts
│   │
│   └── types/
│       ├── post.ts
│       ├── graph.ts
│       └── comment.ts
│
├── drizzle/
│   └── migrations/                       # 자동 생성 마이그레이션 파일
├── drizzle.config.ts
├── DEVELOPMENT.md                        # 이 문서
├── .env.local                            # 로컬 환경 변수 (git 제외)
└── .env.example                          # 환경 변수 예시 (git 포함)
```

---

## 5. DB 스키마

```sql
-- pgvector 확장 (Supabase에서 활성화 필요)
CREATE EXTENSION IF NOT EXISTS vector;

-- 게시글
posts (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title       text NOT NULL,
  slug        text UNIQUE NOT NULL,
  content     text NOT NULL,           -- TipTap JSON 저장
  excerpt     text,                    -- 자동 추출 요약
  published   boolean DEFAULT false,
  embedding   vector(1536),            -- OpenAI embedding
  created_at  timestamptz DEFAULT now(),
  updated_at  timestamptz DEFAULT now()
)

-- 태그
tags (
  id    uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name  text UNIQUE NOT NULL
)

-- 글-태그 (M:N)
post_tags (
  post_id  uuid REFERENCES posts(id) ON DELETE CASCADE,
  tag_id   uuid REFERENCES tags(id) ON DELETE CASCADE,
  PRIMARY KEY (post_id, tag_id)
)

-- 글 간 관계 (핵심)
post_relations (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  from_post_id  uuid REFERENCES posts(id) ON DELETE CASCADE,
  to_post_id    uuid REFERENCES posts(id) ON DELETE CASCADE,
  type          text CHECK (type IN ('manual', 'tag', 'semantic')),
  weight        float DEFAULT 1.0,     -- 연관 강도 (semantic: cosine similarity)
  created_at    timestamptz DEFAULT now(),
  UNIQUE (from_post_id, to_post_id, type)
)

-- 댓글
comments (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id     uuid REFERENCES posts(id) ON DELETE CASCADE,
  parent_id   uuid REFERENCES comments(id) ON DELETE CASCADE,  -- 대댓글
  nickname    text NOT NULL,
  password_hash text NOT NULL,         -- 비로그인 수정/삭제용 bcrypt
  content     text NOT NULL,
  ip_hash     text NOT NULL,           -- SHA-256 해시 (개인정보 보호)
  is_hidden   boolean DEFAULT false,   -- 신고 처리 후 숨김
  created_at  timestamptz DEFAULT now()
)
```

### 인덱스

```sql
CREATE INDEX ON posts USING ivfflat (embedding vector_cosine_ops);  -- 벡터 검색
CREATE INDEX ON posts (published, created_at DESC);
CREATE INDEX ON post_relations (from_post_id, type);
CREATE INDEX ON post_relations (to_post_id, type);
CREATE INDEX ON comments (post_id, created_at);
```

---

## 6. API 설계

### Posts

| Method | Path | 설명 | 인증 |
|--------|------|------|------|
| GET | `/api/posts` | 글 목록 (페이지네이션, 태그 필터) | - |
| POST | `/api/posts` | 글 생성 | 필요 |
| GET | `/api/posts/:id` | 글 상세 | - |
| PATCH | `/api/posts/:id` | 글 수정 | 필요 |
| DELETE | `/api/posts/:id` | 글 삭제 | 필요 |
| GET | `/api/posts/:id/relations` | 연관 글 목록 | - |

### Graph

| Method | Path | 설명 |
|--------|------|------|
| GET | `/api/graph` | 전체 노드 + 엣지 데이터 |
| GET | `/api/graph?postId=xxx` | 특정 글 중심 서브그래프 |

### 기타

| Method | Path | 설명 | 인증 |
|--------|------|------|------|
| GET | `/api/search?q=xxx` | 전문 검색 | - |
| POST | `/api/upload` | R2 presigned URL 발급 | 필요 |
| POST | `/api/embed` | 임베딩 생성 (내부 호출용) | 필요 |
| GET | `/api/comments?postId=xxx` | 댓글 목록 | - |
| POST | `/api/comments` | 댓글 작성 | - |
| PATCH | `/api/comments/:id` | 댓글 수정 | - |
| DELETE | `/api/comments/:id` | 댓글 삭제 | - |
| POST | `/api/comments/:id/report` | 댓글 신고 | - |

---

## 7. 컴포넌트 설계

### 원칙

- Server Component를 기본으로, 상호작용이 필요한 경우만 `"use client"`
- props 타입은 별도 `interface`로 명시, `any` 금지
- shadcn/ui 컴포넌트를 기반으로 확장
- `cn()` 유틸로 조건부 클래스 관리

### 예시

```tsx
// components/post/PostCard.tsx
import { Post } from "@/types/post";
import { cn } from "@/lib/utils/cn";

interface PostCardProps {
  post: Post;
  className?: string;
}

export function PostCard({ post, className }: PostCardProps) {
  return (
    <article className={cn("rounded-lg border p-4", className)}>
      {/* ... */}
    </article>
  );
}
```

---

## 8. 개발 규칙

### 코드 규칙

- `any` 타입 사용 금지 → `unknown` + type guard 또는 명시적 타입 사용
- inline style 금지 → Tailwind 클래스만 사용
- 컴포넌트는 반드시 분리 (200줄 초과 시 분리 검토)
- shadcn/ui 컴포넌트 우선 활용
- 재사용 가능성이 있는 로직은 `hooks/` 또는 `lib/utils/`로 분리

### 파일 네이밍

| 항목 | 형식 | 예시 |
|------|------|------|
| 컴포넌트 | PascalCase | `PostCard.tsx` |
| 훅 | camelCase + use 접두사 | `usePosts.ts` |
| 유틸 | camelCase | `slug.ts` |
| 타입 | camelCase | `post.ts` |
| API Route | camelCase | `route.ts` |

### 디자인 토큰

```
포인트 컬러: #A6D0A6
다크모드: 지원 (Tailwind dark: 클래스)
폰트: Geist (Next.js 기본)
UI 기반: shadcn/ui
```

---

## 9. 개발 단계 (Phase)

### Phase 1 — 기반 구축 ✅ 진행 중
- [x] 개발 문서 작성
- [ ] Next.js 프로젝트 초기 설정
- [ ] Tailwind + shadcn/ui 설정
- [ ] Drizzle + Supabase 연결
- [ ] DB 스키마 + 마이그레이션
- [ ] 레이아웃 컴포넌트 (Header, Sidebar, Footer)
- [ ] 글 CRUD API
- [ ] 글 목록 / 상세 페이지 기본 UI

### Phase 2 — 에디터 + 연관성
- [ ] TipTap 에디터 (툴바, 이미지, `[[링크]]` 자동완성)
- [ ] Cloudflare R2 이미지 업로드
- [ ] OpenAI embedding 생성 + pgvector 저장
- [ ] 태그 시스템
- [ ] 연관 글 추천 API + UI

### Phase 3 — 그래프 뷰
- [ ] `/api/graph` 데이터 API
- [ ] GraphView 컴포넌트 (react-force-graph)
- [ ] MiniGraph 컴포넌트 (메인 페이지)
- [ ] 필터 (태그 / 카테고리 / 기간)
- [ ] 노드 클릭 → 글 이동

### Phase 4 — 댓글 + 마무리
- [ ] 댓글 CRUD (비로그인)
- [ ] Rate limit (Upstash Redis)
- [ ] 신고 기능 + 금칙어 필터
- [ ] 메인 페이지 완성
- [ ] SEO (metadata, OG, sitemap, robots.txt)
- [ ] 성능 최적화 (ISR, 이미지 최적화)

---

## 10. 환경 변수

```bash
# .env.local (로컬) / Vercel 환경 변수 (프로덕션)

# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
DATABASE_URL=                    # Drizzle용 직접 연결 URL

# NextAuth
NEXTAUTH_SECRET=
NEXTAUTH_URL=

# OpenAI
OPENAI_API_KEY=

# Cloudflare R2
R2_ACCOUNT_ID=
R2_ACCESS_KEY_ID=
R2_SECRET_ACCESS_KEY=
R2_BUCKET_NAME=
R2_PUBLIC_URL=                   # 공개 접근 URL

# Upstash Redis (Rate Limit)
UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=
```

---

## 11. 로컬 개발 가이드

```bash
# 의존성 설치
pnpm install

# 환경 변수 설정
cp .env.example .env.local
# .env.local 값 채우기

# DB 마이그레이션
pnpm db:migrate

# 개발 서버 실행
pnpm dev

# 타입 체크
pnpm type-check

# Drizzle Studio (DB GUI)
pnpm db:studio
```

### package.json scripts

```json
{
  "scripts": {
    "dev": "next dev --turbopack",
    "build": "next build",
    "start": "next start",
    "type-check": "tsc --noEmit",
    "db:generate": "drizzle-kit generate",
    "db:migrate": "drizzle-kit migrate",
    "db:studio": "drizzle-kit studio"
  }
}
```

---

*최종 수정: 2026-03-24*
