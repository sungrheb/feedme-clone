import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";

import Home from "@/app/page";

test("홈 화면은 URL 입력창, 변환 버튼, 빈 상태 안내를 보여준다", () => {
  render(<Home />);

  expect(
    screen.getByRole("heading", { level: 1, name: /Markdown/ })
  ).toBeInTheDocument();
  expect(screen.getByLabelText("페이지 URL")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "변환하기" })).toBeEnabled();
  expect(screen.getByText("아직 변환한 페이지가 없습니다")).toBeInTheDocument();
});
