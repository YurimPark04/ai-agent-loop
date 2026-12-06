import { tool } from "ai";
import { z } from "zod";

import { calculate } from "./calc.js";
import { readFile, writeFile, listFiles, searchFiles } from "./files.js";
import { fetchUrl } from "./web.js";
import { recallTool, rememberTool } from "./memory.js";

// tools 리스트
export const tools = {
    calculate: tool({
        description: "산술 수식을 계산합니다. 예: '17*23'",
        inputSchema: z.object({ expression: z.string().describe("계산할 수식") }),
        execute: async ({ expression }) => String(calculate(expression)),
    }),
    current_time: tool({
        description: "현재 시각을 ISO 문자열로 반환합니다.",
        inputSchema: z.object({}),
        execute: async () => new Date().toISOString(),
    }),
    read_file: tool({
        description: "workspace 안의 파일을 읽습니다.",
        inputSchema: z.object({
            file: z.string().describe("읽을 파일의 상대 경로"),
        }),
        execute: async ({ file }) => readFile(file),
    }),
    write_file: tool({
        description: "workspace 안에 파일을 만들거나 덮어씁니다.",
        inputSchema: z.object({
            file: z.string().describe("쓸 파일의 상대 경로"),
            content: z.string().describe("파일에 넣을 내용"),
        }),
        execute: async ({ file, content }) => writeFile(file, content),
    }),
    list_files: tool({
        description: "workspace의 파일 목록을 봅니다.",
        inputSchema: z.object({
            dir: z.string().default(".").describe("조회할 폴더 경로. 기본값은 루트"),
        }),
        execute: async ({ dir }) => (await listFiles(dir)).join("\n"),
    }),
    search_files: tool({
        description: "workspace 파일 내용에서 키워드를 찾습니다.",
        inputSchema: z.object({ query: z.string().describe("검색할 키워드") }),
        execute: async ({ query }) => {
            const xs = await searchFiles(query);
            return xs.length ? xs.join("\n") : "없음";
        },
    }),
    fetch_url: tool({
        description: "웹 페이지를 가져와 본문 텍스트를 반환합니다.",
        inputSchema: z.object({ url: z.string().url().describe("가져올 웹 페이지 URL") }),
        execute: async ({ url }) => fetchUrl(url),
    }),

    remember: rememberTool,
    recall: recallTool,
};

