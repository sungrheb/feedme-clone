// @vitest-environment node
import { expect, test } from "vitest";

import { htmlToMarkdown } from "./convert";
import { ConvertError } from "./errors";

const article = `<html><head><title>제목</title><meta name="author" content="김작가"></head>
<body><article><h1>제목</h1><p>본문 <a href="https://a.com">링크</a>가 있는 충분히 긴 문단입니다. 추출기가 본문으로 인식해야 합니다.</p>
<ul><li>하나</li><li>둘</li></ul></article></body></html>`;

test("제목, 저자, Markdown 본문을 추출한다", async () => {
  const r = await htmlToMarkdown(article, "https://example.com/a");
  expect(r.title).toBe("제목");
  expect(r.author).toBe("김작가");
  expect(r.markdown).toContain("[링크](https://a.com/)");
  expect(r.markdown).toContain("- 하나");
});

test("본문이 없으면 noBody 오류를 던진다", async () => {
  await expect(
    htmlToMarkdown("<html><body></body></html>", "https://example.com/"),
  ).rejects.toMatchObject({ code: "noBody" } satisfies Partial<ConvertError>);
});
