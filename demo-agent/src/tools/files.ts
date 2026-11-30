import { promises as fs } from "node:fs";
import path from "node:path";

// 현재 작업 디렉토리를 기준으로 workspace 에 대한 절대경로 생성
const WORKSPACE = path.resolve(process.cwd(), "workspace");
// Users/me/agent-demo -> `WORKSPACE == Users/me/agent-demo/workspace`

// 모델이 넘겨준 상대경로를 절대경로로 변환하면서 path 안전성을 검증하는 함수
function resolveInWorkspace(rel: string): string {
  const abs = path.resolve(WORKSPACE, rel);
  // path.sep == / (macOS 기준)
  // /home/me/workspace -> /home/me/workspace-evil
  if (abs !== WORKSPACE && !abs.startsWith(WORKSPACE + path.sep)) {
    throw new Error("워크스페이스 밖 경로는 허용되지 않습니다");
  }
  return abs;
}

// tool 1. - 파일 읽기 (node.js의 readFile를 활용해서 문자열로 반환)
// 에러처리는 별도로 진행하지 않음 - 파일이 없거나, 경로 밖에라면, sdk 가 에러를 steps에 기록해줌
export async function readFile(file: string): Promise<string> {
  return fs.readFile(resolveInWorkspace(file), "utf-8");
}

// tool 2. - 파일 작성
export async function writeFile(
  file: string,
  content: string
): Promise<string> {
  const abs = resolveInWorkspace(file); // 절대 경로

  //recursive : 이미 폴더가 있어도 에러가 나지 않고, 중간 경로가 없으면 알아서 폴더를 생성
  await fs.mkdir(path.dirname(abs), { recursive: true }); // reports/2026/summary.md 만들고자 한다면, reports/2026 가 없어도 recursive 옵션을 통해서 알아서 생성
  await fs.writeFile(abs, content, "utf-8");
  return `${file} 저장됨 (${content.length}자)`;
}

export async function listFiles(dir = "."): Promise<string[]> {
  const entries = await fs.readdir(resolveInWorkspace(dir), {
    withFileTypes: true, // 파일 이름 + 항목 타입까지 알 수 있음 (폴더항목은 이름값에 슬래시를 붙여 반환. 파일과 폴더를 구분하기 쉽게 하는 옵션)
  });
  return entries.map((e) => (e.isDirectory() ? `${e.name}/` : e.name));
}

// 키워드
export async function searchFiles(query: string): Promise<string[]> {
  const hits: string[] = [];

  // 현재 폴더의 항목을 순회 - 폴더면 재귀호출, 파일이면 내용을 읽어서 쿼리(내용)가 포함되어있으면 상대경로에 넣어주는
  async function walk(rel: string): Promise<void> {
    for (const e of await fs.readdir(resolveInWorkspace(rel), {
      withFileTypes: true,
    })) {
      const childRel = path.join(rel, e.name);
      if (e.isDirectory()) await walk(childRel);
      else if (
        (await fs.readFile(resolveInWorkspace(childRel), "utf-8")).includes(
          query
        )
      )
        hits.push(childRel);
    }
  }
  await walk(".");
  return hits;
}
