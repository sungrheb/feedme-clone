import { convertUrl } from "@/lib/convert/convert";
import {
  ConvertError,
  type ConvertErrorCode,
  type ConvertResponse,
} from "@/lib/convert/errors";

export const runtime = "nodejs";

function fail(code: ConvertErrorCode, status: number) {
  return Response.json({ ok: false, code } satisfies ConvertResponse, {
    status,
  });
}

export async function POST(request: Request) {
  let url = "";
  try {
    const body = (await request.json()) as { url?: unknown };
    if (typeof body.url === "string") url = body.url;
  } catch {
    return fail("format", 400);
  }
  try {
    const result = await convertUrl(url);
    return Response.json({ ok: true, ...result } satisfies ConvertResponse);
  } catch (e) {
    const code = e instanceof ConvertError ? e.code : "fetch";
    return fail(code, code === "fetch" || code === "noBody" ? 422 : 400);
  }
}
