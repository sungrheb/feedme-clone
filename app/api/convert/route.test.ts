// @vitest-environment node
import { expect, test } from "vitest";

import { POST } from "./route";

function call(body: unknown) {
  return POST(
    new Request("http://test/api/convert", {
      method: "POST",
      body: typeof body === "string" ? body : JSON.stringify(body),
    }),
  );
}

test("검증 단계에서 걸리는 입력은 네트워크 없이 오류 코드를 돌려준다", async () => {
  const cases: [unknown, string][] = [
    [{ url: "" }, "empty"],
    [{}, "empty"],
    [{ url: "abc" }, "format"],
    [{ url: "ftp://a.com" }, "scheme"],
    [{ url: "http://localhost:3000/admin" }, "private"],
    [{ url: "http://192.168.0.1/" }, "private"],
    ["{broken", "format"],
  ];
  for (const [body, code] of cases) {
    const res = await call(body);
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ ok: false, code });
  }
});
