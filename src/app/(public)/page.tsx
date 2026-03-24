import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

export default function HomePage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-16 space-y-20">
      {/* Hero */}
      <section className="space-y-6 text-center">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
          개발 지식을{" "}
          <span className="text-brand">연결</span>하고 기록하는 공간
        </h1>
        <p className="mx-auto max-w-xl text-lg text-muted-foreground">
          글과 글이 연결되고, 지식이 네트워크가 됩니다.
        </p>
        <div className="flex justify-center gap-3">
          <Button asChild>
            <Link href="/posts">글 읽기</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/graph">그래프 탐색</Link>
          </Button>
        </div>
      </section>

      <Separator />

      {/* 그래프 미니뷰 플레이스홀더 */}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold">지식 그래프</h2>
        <Link href="/graph" className="group block">
          <div className="flex h-64 items-center justify-center rounded-xl border border-dashed bg-muted/30 transition-colors group-hover:bg-muted/50">
            <span className="text-sm text-muted-foreground">
              그래프 뷰는 Phase 3에서 추가됩니다
            </span>
          </div>
        </Link>
      </section>

      <Separator />

      {/* 최근 글 */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">최근 글</h2>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/posts">전체 보기 →</Link>
          </Button>
        </div>
        <p className="text-sm text-muted-foreground">
          글 목록은 DB 연결 후 표시됩니다.
        </p>
      </section>
    </div>
  );
}
