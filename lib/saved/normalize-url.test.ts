import { expect, test } from "vitest";

import { normalizeSavedUrl } from "@/lib/saved/normalize-url";

test("URL 끝의 #fragment만 다른 주소는 같은 글로 본다", () => {
  expect(normalizeSavedUrl("https://example.com/a#intro")).toBe(
    "https://example.com/a"
  );
  expect(normalizeSavedUrl("https://example.com/a#intro")).toBe(
    normalizeSavedUrl("https://example.com/a#end")
  );
});

test("쿼리와 끝 슬래시 차이는 다른 글로 본다", () => {
  expect(normalizeSavedUrl("https://example.com/a?x=1")).toBe(
    "https://example.com/a?x=1"
  );
  expect(normalizeSavedUrl("https://example.com/a/")).not.toBe(
    normalizeSavedUrl("https://example.com/a")
  );
});
