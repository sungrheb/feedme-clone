import { lookup } from "node:dns";
import type { LookupFunction } from "node:net";
import http from "node:http";
import https from "node:https";
import { createBrotliDecompress, createGunzip, createInflate } from "node:zlib";
import type { Readable } from "node:stream";

import { ConvertError } from "./errors";
import { isPrivateAddress, parseTargetUrl } from "./url-safety";

const TIMEOUT_MS = 10_000;
const MAX_BYTES = 5 * 1024 * 1024;
const MAX_REDIRECTS = 5;

/** DNS 해석 결과가 내부망이면 연결 전에 거부한다(DNS rebinding 방어를 위해 연결 시점에 검사). */
const safeLookup: LookupFunction = (hostname, options, callback) => {
  lookup(hostname, { ...options, all: true }, (err, addresses) => {
    if (err) return callback(err, "", 4);
    if (addresses.some((a) => isPrivateAddress(a.address))) {
      return callback(new ConvertError("private"), "", 4);
    }
    if (options.all) {
      return (
        callback as unknown as (
          e: null,
          a: typeof addresses,
        ) => void
      )(null, addresses);
    }
    callback(null, addresses[0].address, addresses[0].family);
  });
};

type Fetched = { status: number; location?: string; html?: string; finalUrl: URL };

function requestOnce(url: URL, signal: AbortSignal): Promise<Fetched> {
  return new Promise((resolve, reject) => {
    const client = url.protocol === "https:" ? https : http;
    const req = client.request(
      url,
      {
        method: "GET",
        lookup: safeLookup,
        signal,
        headers: {
          "user-agent":
            "Mozilla/5.0 (compatible; UrlToMarkdown/1.0; +https://example.invalid)",
          accept: "text/html,application/xhtml+xml;q=0.9,*/*;q=0.5",
          "accept-encoding": "gzip, deflate, br",
          "accept-language": "ko,en;q=0.8",
        },
      },
      (res) => {
        const status = res.statusCode ?? 0;
        if (status >= 300 && status < 400 && res.headers.location) {
          res.resume();
          return resolve({ status, location: res.headers.location, finalUrl: url });
        }
        if (status < 200 || status >= 300) {
          res.resume();
          return reject(new ConvertError("fetch"));
        }
        const type = String(res.headers["content-type"] ?? "").toLowerCase();
        if (!/text\/html|application\/xhtml\+xml/.test(type)) {
          res.resume();
          return reject(new ConvertError("fetch"));
        }
        let stream: Readable = res;
        const enc = String(res.headers["content-encoding"] ?? "").toLowerCase();
        if (enc === "gzip") stream = res.pipe(createGunzip());
        else if (enc === "deflate") stream = res.pipe(createInflate());
        else if (enc === "br") stream = res.pipe(createBrotliDecompress());
        const charset = /charset=([^;\s]+)/.exec(type)?.[1] ?? "utf-8";
        const chunks: Buffer[] = [];
        let size = 0;
        stream.on("data", (chunk: Buffer) => {
          size += chunk.length;
          if (size > MAX_BYTES) {
            req.destroy();
            reject(new ConvertError("fetch"));
            return;
          }
          chunks.push(chunk);
        });
        stream.on("end", () => {
          let html: string;
          try {
            html = new TextDecoder(charset).decode(Buffer.concat(chunks));
          } catch {
            html = Buffer.concat(chunks).toString("utf-8");
          }
          resolve({ status, html, finalUrl: url });
        });
        stream.on("error", () => reject(new ConvertError("fetch")));
      },
    );
    req.on("error", (e) =>
      reject(e instanceof ConvertError ? e : new ConvertError("fetch")),
    );
    req.end();
  });
}

/** 리다이렉트마다 같은 검사를 거치며 HTML을 가져온다. */
export async function fetchHtml(
  input: string,
): Promise<{ html: string; url: URL }> {
  let url = parseTargetUrl(input);
  const signal = AbortSignal.timeout(TIMEOUT_MS);
  for (let hop = 0; hop <= MAX_REDIRECTS; hop++) {
    const result = await requestOnce(url, signal);
    if (result.html !== undefined) return { html: result.html, url };
    if (!result.location) throw new ConvertError("fetch");
    try {
      url = parseTargetUrl(new URL(result.location, url).toString());
    } catch (e) {
      throw e instanceof ConvertError ? e : new ConvertError("fetch");
    }
  }
  throw new ConvertError("fetch");
}
