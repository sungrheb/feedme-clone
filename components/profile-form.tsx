"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";

export function ProfileForm({
  email,
  displayName,
}: {
  email: string;
  displayName: string;
}) {
  const [name, setName] = useState(displayName);
  const [saving, setSaving] = useState(false);
  const router = useRouter();

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const supabase = createClient();
    const { data: claims } = await supabase.auth.getClaims();
    const { error } = await supabase
      .from("profiles")
      .update({ display_name: name })
      .eq("id", claims?.claims.sub ?? "");
    setSaving(false);
    if (error) {
      toast.error("저장하지 못했습니다.");
      return;
    }
    toast.success("저장했습니다.");
    router.refresh();
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-medium text-lg tracking-normal">설정</CardTitle>
        <CardDescription>프로필을 확인하고 표시 이름을 바꿉니다.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={save} className="flex flex-col gap-6">
          <div className="grid gap-2">
            <Label htmlFor="email">이메일</Label>
            <Input id="email" value={email} readOnly disabled />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="display-name">표시 이름</Label>
            <Input
              id="display-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <Button type="submit" disabled={saving}>
            {saving ? "저장 중..." : "저장"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
