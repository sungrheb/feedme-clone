import { expect, test } from "vitest";

import { composeLlmText, toFileName } from "./markdown-utils";

test("프롬프트가 있으면 빈 줄을 두고 본문 앞에 붙인다", () => {
  expect(composeLlmText("요약해줘", "# 본문")).toBe("요약해줘\n\n# 본문");
  expect(composeLlmText("", "# 본문")).toBe("# 본문");
  expect(composeLlmText("  ", "# 본문")).toBe("# 본문");
});

test("파일 이름은 제목에서 만들고 금지 문자를 치환한다", () => {
  expect(toFileName("React 19: 폼/액션?", "https://a.com")).toBe(
    "React 19 폼 액션.md",
  );
});

test("제목이 없으면 도메인을 쓴다", () => {
  expect(toFileName("", "https://blog.example.com/x")).toBe(
    "blog.example.com.md",
  );
});
