/** 같은 글인지 판단하는 기준 URL. #fragment만 떼고 나머지는 그대로 둔다. */
export function normalizeSavedUrl(url: string): string {
  const i = url.indexOf("#");
  return i === -1 ? url : url.slice(0, i);
}
