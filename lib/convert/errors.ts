export type ConvertErrorCode =
  | "empty"
  | "format"
  | "scheme"
  | "private"
  | "fetch"
  | "noBody";

export const ERROR_MESSAGES: Record<
  ConvertErrorCode,
  { title: string; description: string }
> = {
  empty: {
    title: "URL을 입력해 주세요",
    description: "변환할 페이지의 주소를 붙여넣어 주세요.",
  },
  format: {
    title: "올바른 URL이 아닙니다",
    description:
      "https://로 시작하는 전체 주소를 넣어 주세요. 예: https://example.com/article",
  },
  scheme: {
    title: "http 또는 https 주소만 변환할 수 있습니다",
    description: "ftp, file 같은 주소는 지원하지 않습니다.",
  },
  private: {
    title: "내부망 주소는 변환할 수 없습니다",
    description:
      "localhost나 사설 IP(192.168.x.x 등)처럼 외부에서 열 수 없는 주소는 막혀 있습니다.",
  },
  fetch: {
    title: "페이지를 가져오지 못했습니다",
    description:
      "사이트가 응답하지 않거나(10초 초과) 접근을 거부했거나, HTML 페이지가 아닙니다. 잠시 후 다시 시도하거나 다른 URL을 넣어 주세요.",
  },
  noBody: {
    title: "본문을 추출하지 못했습니다",
    description:
      "로그인이 필요하거나 JavaScript로 내용을 그리는 페이지일 수 있습니다. 이런 페이지는 지원하지 않습니다.",
  },
};

export class ConvertError extends Error {
  constructor(public readonly code: ConvertErrorCode) {
    super(code);
  }
}

export type ConvertResult = {
  title: string;
  author: string;
  url: string;
  markdown: string;
};

export type ConvertResponse =
  | ({ ok: true } & ConvertResult)
  | { ok: false; code: ConvertErrorCode };
