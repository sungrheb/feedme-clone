import { BlockList, isIP } from "node:net";

import { ConvertError } from "./errors";

const blocked = new BlockList();
// IPv4: 로컬, 사설, 링크로컬(클라우드 메타데이터 포함), CGNAT, 예약 대역
for (const [net, prefix] of [
  ["0.0.0.0", 8],
  ["10.0.0.0", 8],
  ["100.64.0.0", 10],
  ["127.0.0.0", 8],
  ["169.254.0.0", 16],
  ["172.16.0.0", 12],
  ["192.0.0.0", 24],
  ["192.168.0.0", 16],
  ["198.18.0.0", 15],
  ["224.0.0.0", 4],
  ["240.0.0.0", 4],
] as const) {
  blocked.addSubnet(net, prefix, "ipv4");
}
// IPv6: 미지정, 루프백, ULA, 링크로컬, 멀티캐스트
blocked.addAddress("::", "ipv6");
blocked.addAddress("::1", "ipv6");
blocked.addSubnet("fc00::", 7, "ipv6");
blocked.addSubnet("fe80::", 10, "ipv6");
blocked.addSubnet("ff00::", 8, "ipv6");

/** IPv4-mapped IPv6(::ffff:a.b.c.d)면 내부 IPv4 주소를 꺼낸다. */
function unmap(ip: string): string {
  const mapped = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/i.exec(ip);
  if (mapped) return mapped[1];
  const hex = /^::ffff:([0-9a-f]{1,4}):([0-9a-f]{1,4})$/i.exec(ip);
  if (hex) {
    const hi = parseInt(hex[1], 16);
    const lo = parseInt(hex[2], 16);
    return `${hi >> 8}.${hi & 255}.${lo >> 8}.${lo & 255}`;
  }
  return ip;
}

export function isPrivateAddress(ip: string): boolean {
  const addr = unmap(ip);
  const family = isIP(addr);
  if (family === 0) return true;
  return blocked.check(addr, family === 4 ? "ipv4" : "ipv6");
}

/** 입력 문자열을 검증해 http/https URL로 돌려준다. 호스트가 IP 리터럴이면 여기서 막는다. */
export function parseTargetUrl(input: string): URL {
  const trimmed = input.trim();
  if (!trimmed) throw new ConvertError("empty");
  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    throw new ConvertError("format");
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new ConvertError("scheme");
  }
  const host = url.hostname.replace(/^\[|\]$/g, "").toLowerCase();
  if (
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local") ||
    host.endsWith(".internal")
  ) {
    throw new ConvertError("private");
  }
  if (isIP(host) && isPrivateAddress(host)) {
    throw new ConvertError("private");
  }
  return url;
}
