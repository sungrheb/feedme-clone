import { Defuddle } from "defuddle/node";
import { parseHTML } from "linkedom";

import { ConvertError, type ConvertResult } from "./errors";
import { fetchHtml } from "./fetch-page";

export async function htmlToMarkdown(
  html: string,
  url: string,
): Promise<Omit<ConvertResult, "url">> {
  const { document } = parseHTML(html);
  // useAsync를 끄면 로컬 HTML에 본문이 없을 때 제3자 API로 URL이 나가지 않는다.
  const result = await Defuddle(document as unknown as Document, url, {
    markdown: true,
    useAsync: false,
  });
  const markdown = (result.content ?? "").trim();
  if (!markdown) throw new ConvertError("noBody");
  return {
    title: (result.title ?? "").trim(),
    author: (result.author ?? "").trim(),
    markdown,
  };
}

export async function convertUrl(input: string): Promise<ConvertResult> {
  const { html, url } = await fetchHtml(input);
  let converted;
  try {
    converted = await htmlToMarkdown(html, url.toString());
  } catch (e) {
    if (e instanceof ConvertError) throw e;
    throw new ConvertError("noBody");
  }
  return { ...converted, url: url.toString() };
}
