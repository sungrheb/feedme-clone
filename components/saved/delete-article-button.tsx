"use client";

import { Trash2Icon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { deleteArticle } from "@/app/saved/actions";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";

type Props = { id: string; title: string; redirectTo?: string };

export function DeleteArticleButton({ id, title, redirectTo }: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);

  async function confirm() {
    if (pending) return;
    setPending(true);
    try {
      const result = await deleteArticle(id);
      if (result.status === "deleted") {
        setOpen(false);
        toast.success("삭제했습니다");
        if (redirectTo) router.push(redirectTo);
        else router.refresh();
      } else if (result.status === "unauthenticated") {
        router.push("/auth/login?next=/saved");
      } else {
        toast.error("삭제하지 못했습니다", {
          description: "잠시 후 다시 시도해 주세요.",
        });
      }
    } catch {
      toast.error("삭제하지 못했습니다", {
        description: "네트워크 연결을 확인하고 다시 시도해 주세요.",
      });
    } finally {
      setPending(false);
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger
        render={
          <Button variant="ghost" size="sm" className="text-muted-foreground" />
        }
      >
        <Trash2Icon data-icon="inline-start" />
        삭제
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>저장한 글을 삭제할까요?</AlertDialogTitle>
          <AlertDialogDescription className="[overflow-wrap:anywhere]">
            “{title || "제목 없음"}”을(를) 삭제하면 되돌릴 수 없습니다.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={pending}>취소</AlertDialogCancel>
          <Button variant="destructive" onClick={confirm} disabled={pending}>
            삭제하기
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
