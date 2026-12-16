import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, expect, test, vi } from "vitest";

const push = vi.fn();
const refresh = vi.fn();
const saveArticle = vi.fn();
const deleteArticle = vi.fn();
const toastSuccess = vi.fn();
const toastError = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push, refresh }),
}));
vi.mock("@/app/saved/actions", () => ({
  saveArticle: (...a: unknown[]) => saveArticle(...a),
  deleteArticle: (...a: unknown[]) => deleteArticle(...a),
}));
vi.mock("sonner", () => ({
  toast: {
    success: (...a: unknown[]) => toastSuccess(...a),
    error: (...a: unknown[]) => toastError(...a),
  },
}));

import { DeleteArticleButton } from "@/components/saved/delete-article-button";
import { SaveButton } from "@/components/saved/save-button";
import { SavedArticleView } from "@/components/saved/saved-article-view";
import { SavedList } from "@/components/saved/saved-list";
import type { SavedArticle } from "@/lib/saved/types";

const article: SavedArticle = {
  id: "a1",
  url: "https://example.com/post",
  title: "저장한 제목",
  author: "홍길동",
  markdown: "# 헤딩\n\n본문 문장",
  updated_at: "2026-12-16T03:00:00Z",
};

beforeEach(() => {
  vi.clearAllMocks();
  Object.defineProperty(navigator, "clipboard", {
    value: { writeText: vi.fn().mockResolvedValue(undefined) },
    configurable: true,
  });
});

// --- 저장 버튼 ---------------------------------------------------------

test("저장을 누르면 변환 결과 그대로 저장하고 알려 준다", async () => {
  saveArticle.mockResolvedValue({ status: "saved", id: "a1" });
  render(
    <SaveButton
      url="https://example.com/post#x"
      title="제목"
      author="저자"
      markdown="# 본문"
    />
  );

  fireEvent.click(screen.getByRole("button", { name: "저장" }));

  await waitFor(() => expect(toastSuccess).toHaveBeenCalled());
  expect(saveArticle).toHaveBeenCalledWith({
    url: "https://example.com/post#x",
    title: "제목",
    author: "저자",
    markdown: "# 본문",
  });
  expect(screen.getByRole("button", { name: "저장됨" })).toBeInTheDocument();
});

test("비로그인 상태에서 저장하면 로그인 화면으로 보낸다", async () => {
  saveArticle.mockResolvedValue({ status: "unauthenticated" });
  render(<SaveButton url="https://e.com" title="t" author="" markdown="m" />);

  fireEvent.click(screen.getByRole("button", { name: "저장" }));

  await waitFor(() => expect(push).toHaveBeenCalledWith("/auth/login?next=/"));
});

test("저장이 실패하면 오류를 알리고 버튼은 다시 누를 수 있다", async () => {
  saveArticle.mockResolvedValue({ status: "error" });
  render(<SaveButton url="https://e.com" title="t" author="" markdown="m" />);

  fireEvent.click(screen.getByRole("button", { name: "저장" }));

  await waitFor(() => expect(toastError).toHaveBeenCalled());
  expect(screen.getByRole("button", { name: "저장" })).toBeEnabled();
});

test("저장 중에는 버튼이 중복 실행되지 않는다", async () => {
  let resolve!: (v: unknown) => void;
  saveArticle.mockReturnValue(new Promise((r) => (resolve = r)));
  render(<SaveButton url="https://e.com" title="t" author="" markdown="m" />);

  const button = screen.getByRole("button", { name: /저장/ });
  fireEvent.click(button);
  fireEvent.click(button);

  expect(saveArticle).toHaveBeenCalledTimes(1);
  expect(button).toBeDisabled();
  resolve({ status: "saved", id: "a1" });
  await waitFor(() => expect(toastSuccess).toHaveBeenCalled());
});

// --- 목록 -------------------------------------------------------------

test("목록은 제목, 저자, 도메인을 보여 주고 항목은 저장본으로 연결된다", () => {
  render(<SavedList articles={[article]} />);

  const link = screen.getByRole("link", { name: /저장한 제목/ });
  expect(link).toHaveAttribute("href", "/saved/a1");
  expect(screen.getByText("홍길동")).toBeInTheDocument();
  expect(screen.getByText("example.com")).toBeInTheDocument();
});

test("저자가 없으면 저자 줄을 그리지 않고 제목이 없으면 URL을 제목으로 쓴다", () => {
  render(
    <SavedList articles={[{ ...article, title: "", author: "" }]} />
  );

  expect(
    screen.getByRole("link", { name: /https:\/\/example\.com\/post/ })
  ).toBeInTheDocument();
  expect(screen.queryByText("홍길동")).not.toBeInTheDocument();
});

test("목록은 받은 순서(최근 저장순)를 그대로 보여 준다", () => {
  render(
    <SavedList
      articles={[
        { ...article, id: "n", title: "새 글" },
        { ...article, id: "o", title: "옛 글" },
      ]}
    />
  );

  const links = screen.getAllByRole("link");
  expect(links[0]).toHaveTextContent("새 글");
  expect(links[1]).toHaveTextContent("옛 글");
});

test("저장한 글이 없으면 빈 상태가 변환 화면으로 안내한다", () => {
  render(<SavedList articles={[]} />);

  expect(screen.getByText("저장한 글이 없습니다")).toBeInTheDocument();
  expect(screen.getByRole("link", { name: /변환하러 가기/ })).toHaveAttribute(
    "href",
    "/"
  );
});

// --- 저장본 보기 --------------------------------------------------------

test("저장본은 렌더링된 Markdown과 원본 URL 링크를 보여 준다", () => {
  render(<SavedArticleView article={article} />);

  expect(
    screen.getByRole("heading", { level: 1, name: "저장한 제목" })
  ).toBeInTheDocument();
  expect(screen.getByRole("heading", { name: "헤딩" })).toBeInTheDocument();
  expect(screen.getByText("본문 문장")).toBeInTheDocument();
  expect(
    screen.getByRole("link", { name: "https://example.com/post" })
  ).toHaveAttribute("href", "https://example.com/post");
});

test("저장본의 복사하기는 저장된 원본 Markdown만 복사한다", async () => {
  render(<SavedArticleView article={article} />);

  fireEvent.click(screen.getByRole("button", { name: "복사하기" }));

  await waitFor(() =>
    expect(navigator.clipboard.writeText).toHaveBeenCalledWith(
      "# 헤딩\n\n본문 문장"
    )
  );
});

test("저장본에서도 .md 다운로드와 LLM으로 열기를 쓸 수 있다", () => {
  render(<SavedArticleView article={article} />);

  expect(
    screen.getByRole("button", { name: /\.md 다운로드/ })
  ).toBeInTheDocument();
  expect(
    screen.getByRole("button", { name: /ChatGPT로 열기/ })
  ).toBeInTheDocument();
  expect(
    screen.getByRole("button", { name: /Claude로 열기/ })
  ).toBeInTheDocument();
});

// --- 삭제 -------------------------------------------------------------

test("삭제는 확인을 거치기 전에는 실행되지 않는다", async () => {
  render(<DeleteArticleButton id="a1" title="저장한 제목" />);

  fireEvent.click(screen.getByRole("button", { name: /삭제/ }));

  expect(await screen.findByText(/되돌릴 수 없습니다/)).toBeInTheDocument();
  expect(deleteArticle).not.toHaveBeenCalled();
});

test("확인하면 삭제하고 목록을 새로 고친다", async () => {
  deleteArticle.mockResolvedValue({ status: "deleted" });
  render(<DeleteArticleButton id="a1" title="저장한 제목" />);

  fireEvent.click(screen.getByRole("button", { name: /삭제/ }));
  fireEvent.click(await screen.findByRole("button", { name: "삭제하기" }));

  await waitFor(() => expect(deleteArticle).toHaveBeenCalledWith("a1"));
  await waitFor(() => expect(refresh).toHaveBeenCalled());
});

test("저장본 화면에서 삭제하면 목록으로 돌아간다", async () => {
  deleteArticle.mockResolvedValue({ status: "deleted" });
  render(
    <DeleteArticleButton id="a1" title="저장한 제목" redirectTo="/saved" />
  );

  fireEvent.click(screen.getByRole("button", { name: /삭제/ }));
  fireEvent.click(await screen.findByRole("button", { name: "삭제하기" }));

  await waitFor(() => expect(push).toHaveBeenCalledWith("/saved"));
});

test("삭제에 실패하면 오류를 알린다", async () => {
  deleteArticle.mockResolvedValue({ status: "error" });
  render(<DeleteArticleButton id="a1" title="저장한 제목" />);

  fireEvent.click(screen.getByRole("button", { name: /삭제/ }));
  fireEvent.click(await screen.findByRole("button", { name: "삭제하기" }));

  await waitFor(() => expect(toastError).toHaveBeenCalled());
});
