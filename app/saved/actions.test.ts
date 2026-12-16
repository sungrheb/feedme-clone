import { beforeEach, expect, test, vi } from "vitest";

const rpc = vi.fn();
const eq = vi.fn();
const select = vi.fn();
const del = vi.fn();
const getClaims = vi.fn();

vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({
    auth: { getClaims },
    rpc,
    from: () => ({ delete: del }),
  }),
}));

import { deleteArticle, saveArticle } from "@/app/saved/actions";

const input = {
  url: "https://example.com/a#section",
  title: "제목",
  author: "저자",
  markdown: "# 본문",
};

beforeEach(() => {
  vi.clearAllMocks();
  getClaims.mockResolvedValue({ data: { claims: { sub: "user-1" } } });
  rpc.mockResolvedValue({ data: "row-1", error: null });
  select.mockResolvedValue({ data: [{ id: "row-1" }], error: null });
  eq.mockReturnValue({ select });
  del.mockReturnValue({ eq });
});

test("로그인한 사용자가 저장하면 #fragment를 뗀 URL과 변환 내용 그대로 저장한다", async () => {
  const result = await saveArticle(input);

  expect(result).toEqual({ status: "saved", id: "row-1" });
  expect(rpc).toHaveBeenCalledWith("save_article", {
    p_url: "https://example.com/a",
    p_title: "제목",
    p_author: "저자",
    p_markdown: "# 본문",
  });
});

test("로그인하지 않았으면 저장하지 않고 unauthenticated를 돌려준다", async () => {
  getClaims.mockResolvedValue({ data: null });

  expect(await saveArticle(input)).toEqual({ status: "unauthenticated" });
  expect(rpc).not.toHaveBeenCalled();
});

test("저장이 실패하면 error를 돌려준다", async () => {
  rpc.mockResolvedValue({ data: null, error: { message: "boom" } });

  expect(await saveArticle(input)).toEqual({ status: "error" });
});

test("본문이 비어 있으면 저장하지 않는다", async () => {
  expect(await saveArticle({ ...input, markdown: "  " })).toEqual({
    status: "error",
  });
  expect(rpc).not.toHaveBeenCalled();
});

test("http/https가 아닌 URL은 저장하지 않는다", async () => {
  expect(await saveArticle({ ...input, url: "javascript:alert(1)" })).toEqual({
    status: "error",
  });
  expect(rpc).not.toHaveBeenCalled();
});

test("삭제하면 해당 id의 항목을 지운다", async () => {
  const result = await deleteArticle("row-1");

  expect(result).toEqual({ status: "deleted" });
  expect(eq).toHaveBeenCalledWith("id", "row-1");
});

test("로그인하지 않았으면 삭제하지 않는다", async () => {
  getClaims.mockResolvedValue({ data: null });

  expect(await deleteArticle("row-1")).toEqual({ status: "unauthenticated" });
  expect(del).not.toHaveBeenCalled();
});

test("지울 항목이 없으면(남의 항목 포함) error를 돌려준다", async () => {
  select.mockResolvedValue({ data: [], error: null });

  expect(await deleteArticle("row-x")).toEqual({ status: "error" });
});
