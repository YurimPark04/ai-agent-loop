import { tool } from "ai";
import { z } from "zod";
import { readFileSync } from "node:fs";

// 도구가 아니라 kimi 모델 습득에 초점 - 데모 자체를 줄이기 위해서 Function 으로 축약 대체
// 실전이라면 앞서 만든 calc.ts/calculate 함수를 가지고 오면 됨
export const tools = {
    calculate: tool({
        description: "산술식을 계산한다. 예: 17*23",
        inputSchema: z.object({ expression: z.string() }),
        execute: async ({ expression }) => String(Function(`"use strict"; return (${expression})`)()),
    }),
    read_file: tool({
        description: "파일 내용을 읽는다.",
        inputSchema: z.object({ file: z.string() }),
        execute: async ({ file }) => readFileSync(`workspace/${file}`, "utf8"),
    }),
};