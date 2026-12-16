"use client";

import {
  CheckIcon,
  CircleAlertIcon,
  CopyIcon,
  DownloadIcon,
  FileTextIcon,
  Loader2Icon,
  XIcon,
} from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";

import { MarkdownView } from "@/components/convert/markdown-view";
import { SendToLlm } from "@/components/convert/send-to-llm";
import { ThemeToggle } from "@/components/theme-toggle";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ERROR_MESSAGES,
  type ConvertErrorCode,
  type ConvertResponse,
  type ConvertResult,
} from "@/lib/convert/errors";
import { toFileName } from "@/lib/markdown-utils";

const EXAMPLES = [
  { label: "예시: 위키백과 글", url: "https://ko.wikipedia.org/wiki/Markdown" },
  { label: "예시: 막히는 주소", url: "http://localhost:3000/admin" },
];

export function ConvertPage() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<ConvertErrorCode | null>(null);
  const [result, setResult] = useState<ConvertResult | null>(null);
  const [copied, setCopied] = useState(false);
  const requestId = useRef(0);

  async function convert(target: string) {
    if (loading) return;
    const id = ++requestId.current;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch("/api/convert", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ url: target }),
      });
      const data = (await res.json()) as ConvertResponse;
      if (id !== requestId.current) return;
      if (data.ok) setResult(data);
      else setError(data.code);
    } catch {
      if (id === requestId.current) setError("fetch");
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  }

  function clear() {
    requestId.current++;
    setLoading(false);
    setUrl("");
    setError(null);
    setResult(null);
  }

  async function copy() {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(result.markdown);
      setCopied(true);
      toast.success("Markdown을 복사했습니다");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("클립보드에 복사하지 못했습니다", {
        description: "브라우저의 클립보드 권한을 확인해 주세요.",
      });
    }
  }

  function download() {
    if (!result) return;
    const blob = new Blob([result.markdown], {
      type: "text/markdown;charset=utf-8",
    });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = toFileName(result.title, result.url);
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  const message = error ? ERROR_MESSAGES[error] : null;

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-2 font-semibold">
          <span className="grid size-6 place-items-center rounded-md bg-primary text-sm font-bold text-primary-foreground">
            F
          </span>
          Feedme
        </div>
        <ThemeToggle />
      </header>

      <div className="flex flex-col gap-1">
        <h1 className="font-heading text-2xl font-semibold tracking-tight">
          웹 페이지를 Markdown으로
        </h1>
        <p className="text-muted-foreground">
          URL을 붙여넣으면 본문만 뽑아 Markdown으로 바꿔 드립니다. ChatGPT나
          Claude로 바로 넘길 수 있습니다.
        </p>
      </div>

      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          convert(url);
        }}
      >
        <Field>
          <FieldLabel htmlFor="url">페이지 URL</FieldLabel>
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative min-w-0 flex-1">
              <Input
                id="url"
                type="url"
                inputMode="url"
                autoComplete="off"
                placeholder="https://example.com/article"
                className="pr-9"
                value={url}
                aria-invalid={error ? true : undefined}
                onChange={(e) => {
                  setUrl(e.target.value);
                  if (error) setError(null);
                }}
              />
              {url && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  aria-label="지우기"
                  title="지우기"
                  className="absolute top-1.5 right-1.5 text-muted-foreground"
                  onClick={clear}
                >
                  <XIcon />
                </Button>
              )}
            </div>
            <Button type="submit" disabled={loading}>
              {loading && (
                <Loader2Icon data-icon="inline-start" className="animate-spin" />
              )}
              {loading ? "변환 중…" : "변환하기"}
            </Button>
          </div>
        </Field>
      </form>

      {message && (
        <Alert variant="destructive">
          <CircleAlertIcon />
          <AlertTitle>{message.title}</AlertTitle>
          <AlertDescription>{message.description}</AlertDescription>
        </Alert>
      )}

      {!loading && !result && (
        <Empty className="border border-dashed">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <FileTextIcon />
            </EmptyMedia>
            <EmptyTitle>아직 변환한 페이지가 없습니다</EmptyTitle>
            <EmptyDescription>
              기사, 블로그 글, 문서 페이지처럼 본문이 있는 공개 페이지에서 가장
              잘 동작합니다.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent className="flex-row flex-wrap justify-center">
            {EXAMPLES.map((ex) => (
              <Button
                key={ex.url}
                variant="outline"
                size="sm"
                onClick={() => {
                  setUrl(ex.url);
                  convert(ex.url);
                }}
              >
                {ex.label}
              </Button>
            ))}
          </EmptyContent>
        </Empty>
      )}

      {loading && (
        <Card aria-busy="true">
          <CardHeader className="gap-3">
            <Skeleton className="h-6 w-3/4" />
            <Skeleton className="h-4 w-2/5" />
          </CardHeader>
          <CardContent className="flex flex-col gap-2.5">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-11/12" />
            <Skeleton className="h-4 w-10/12" />
            <Skeleton className="h-4 w-3/5" />
          </CardContent>
        </Card>
      )}

      {result && !loading && (
        <Card>
          <CardHeader className="gap-3 border-b">
            <CardTitle className="text-xl leading-snug [overflow-wrap:anywhere]">
              {result.title || result.url}
            </CardTitle>
            <div className="flex flex-wrap items-center gap-x-2 text-sm text-muted-foreground">
              {result.author && (
                <>
                  <span>{result.author}</span>
                  <span aria-hidden>·</span>
                </>
              )}
              <a
                href={result.url}
                target="_blank"
                rel="noopener noreferrer"
                className="underline underline-offset-4 [overflow-wrap:anywhere]"
              >
                {result.url}
              </a>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" onClick={copy}>
                {copied ? (
                  <CheckIcon data-icon="inline-start" />
                ) : (
                  <CopyIcon data-icon="inline-start" />
                )}
                {copied ? "복사됨" : "복사하기"}
              </Button>
              <Button variant="outline" size="sm" onClick={download}>
                <DownloadIcon data-icon="inline-start" />
                .md 다운로드
              </Button>
            </div>
          </CardHeader>
          <CardContent className="sm:max-h-[560px] sm:overflow-y-auto">
            <MarkdownView markdown={result.markdown} />
          </CardContent>
          <CardFooter className="flex-col items-stretch border-t bg-muted/50">
            <SendToLlm markdown={result.markdown} />
          </CardFooter>
        </Card>
      )}
    </main>
  );
}
