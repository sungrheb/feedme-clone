"use client";

import { ExternalLinkIcon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  composeLlmText,
  LLM_TARGETS,
  PROMPT_PRESETS,
} from "@/lib/markdown-utils";

const CUSTOM = "__custom";

export function SendToLlm({ markdown }: { markdown: string }) {
  const [selected, setSelected] = useState<string[]>([]);
  const [custom, setCustom] = useState("");
  const choice = selected[0];

  const prompt = choice === CUSTOM ? custom : (choice ?? "");

  async function open(name: keyof typeof LLM_TARGETS) {
    // 팝업 차단을 피하려면 클릭 이벤트 안에서 동기적으로 먼저 열어야 한다.
    window.open(LLM_TARGETS[name], "_blank", "noopener,noreferrer");
    try {
      await navigator.clipboard.writeText(composeLlmText(prompt, markdown));
      toast.success(`${name}가 새 탭에서 열렸습니다`, {
        description: "새 대화창에 붙여넣기(Ctrl+V) 하세요.",
      });
    } catch {
      toast.error("클립보드에 복사하지 못했습니다", {
        description:
          "브라우저 권한을 확인하거나 '복사하기'로 직접 복사해 주세요.",
      });
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <div>
        <div className="font-medium">LLM으로 보내기</div>
        <p className="text-sm text-muted-foreground">
          프롬프트와 본문을 클립보드에 복사한 뒤 새 대화를 엽니다. 열린 창에서
          붙여넣기만 하면 됩니다.
        </p>
      </div>
      <ToggleGroup
        aria-label="프롬프트"
        variant="outline"
        className="flex-wrap"
        value={selected}
        onValueChange={setSelected}
      >
        {PROMPT_PRESETS.map((p) => (
          <ToggleGroupItem key={p} value={p}>
            {p}
          </ToggleGroupItem>
        ))}
        <ToggleGroupItem value={CUSTOM}>직접 입력</ToggleGroupItem>
      </ToggleGroup>
      {choice === CUSTOM && (
        <Input
          aria-label="직접 입력한 프롬프트"
          placeholder="예: 이 글의 핵심 주장 3개와 반론을 정리해줘"
          value={custom}
          onChange={(e) => setCustom(e.target.value)}
        />
      )}
      <div className="flex flex-col gap-2 sm:flex-row">
        {(Object.keys(LLM_TARGETS) as (keyof typeof LLM_TARGETS)[]).map(
          (name) => (
            <Button
              key={name}
              className="flex-1"
              onClick={() => open(name)}
            >
              <ExternalLinkIcon data-icon="inline-start" />
              {name}로 열기
            </Button>
          ),
        )}
      </div>
    </div>
  );
}
