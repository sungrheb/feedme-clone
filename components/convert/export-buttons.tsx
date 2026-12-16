"use client";

import { CheckIcon, CopyIcon, DownloadIcon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { toFileName } from "@/lib/markdown-utils";

type Props = { title: string; url: string; markdown: string };

export function ExportButtons({ title, url, markdown }: Props) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(markdown);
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
    const blob = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = toFileName(title, url);
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  return (
    <>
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
    </>
  );
}
