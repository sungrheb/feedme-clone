// @vitest-environment node
import { describe, expect, test } from "vitest";

import { ConvertError } from "./errors";
import { isPrivateAddress, parseTargetUrl } from "./url-safety";

function codeOf(input: string) {
  try {
    parseTargetUrl(input);
  } catch (e) {
    return e instanceof ConvertError ? e.code : "other";
  }
  return null;
}

describe("parseTargetUrl", () => {
  test("빈 값, 형식 오류, 비 http 스킴을 구분한다", () => {
    expect(codeOf("   ")).toBe("empty");
    expect(codeOf("not a url")).toBe("format");
    expect(codeOf("ftp://example.com/a")).toBe("scheme");
    expect(codeOf("file:///etc/passwd")).toBe("scheme");
  });

  test("localhost와 사설 IP 리터럴을 막는다", () => {
    for (const u of [
      "http://localhost:3000/admin",
      "http://foo.localhost/",
      "http://127.0.0.1/",
      "http://10.0.0.5/",
      "http://172.16.3.4/",
      "http://192.168.0.1/",
      "http://169.254.169.254/latest/meta-data",
      "http://0.0.0.0/",
      "http://[::1]/",
      "http://[fd00::1]/",
      "http://[::ffff:127.0.0.1]/",
      "http://2130706433/",
    ]) {
      expect(codeOf(u), u).toBe("private");
    }
  });

  test("공개 주소는 통과한다", () => {
    expect(codeOf("https://example.com/article")).toBeNull();
    expect(codeOf("http://8.8.8.8/")).toBeNull();
  });
});

describe("isPrivateAddress", () => {
  test("공개 IP는 허용하고 내부 IP는 막는다", () => {
    expect(isPrivateAddress("93.184.216.34")).toBe(false);
    expect(isPrivateAddress("172.32.0.1")).toBe(false);
    expect(isPrivateAddress("172.31.255.255")).toBe(true);
    expect(isPrivateAddress("::ffff:10.1.2.3")).toBe(true);
    expect(isPrivateAddress("2606:4700::1111")).toBe(false);
  });
});
