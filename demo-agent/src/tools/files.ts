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



// tool 1.


// tool 1.
