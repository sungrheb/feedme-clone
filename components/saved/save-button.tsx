"use client";

import { BookmarkCheckIcon, BookmarkIcon, Loader2Icon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { toast } from "sonner";

import { saveArticle } from "@/app/saved/actions";
import { Button } from "@/components/ui/button";

type Props = { url: string; title: string; author: string; markdown: string };

export function SaveButton({ url, title, author, markdown }: Props) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [saved, setSaved] = useState(false);
  const busy = useRef(false);

  async function save() {
    if (busy.current) return;
    busy.current = true;
    setPending(true);
    try {
      const result = await saveArticle({ url, title, author, markdown });
      if (result.status === "saved") {
        setSaved(true);
        toast.success("저장했습니다", {
          description: "저장한 글 목록에서 다시 볼 수 있습니다.",
        });
      } else if (result.status === "unauthenticated") {
        router.push("/auth/login?next=/");
      } else {
        toast.error("저장하지 못했습니다", {
          description: "잠시 후 다시 시도해 주세요.",
        });
      }
    } catch {
      toast.error("저장하지 못했습니다", {
        description: "네트워크 연결을 확인하고 다시 시도해 주세요.",
      });
    } finally {
      busy.current = false;
      setPending(false);
    }
  }

  return (
    <Button variant="outline" size="sm" onClick={save} disabled={pending}>
      {pending ? (
        <Loader2Icon data-icon="inline-start" className="animate-spin" />
      ) : saved ? (
        <BookmarkCheckIcon data-icon="inline-start" />
      ) : (
        <BookmarkIcon data-icon="inline-start" />
      )}
      {saved ? "저장됨" : "저장"}
    </Button>
  );
}
