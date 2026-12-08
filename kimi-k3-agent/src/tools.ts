import { generateText, tool } from "ai";
import { z } from "zod";
import { readFileSync, readdirSync, writeFileSync, existsSync } from "node:fs";
import { kimiModel } from "./provider";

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
    list_files: tool({
        description: "workspace 폴더의 파일 목록을 돌려준다.",
        inputSchema: z.object({ dir: z.string().default(".") }),
        execute: async ({ dir }) => readdirSync(`workspace/${dir}`).filter((f) => !f.startsWith(".")).join("\n"),
    }),
    write_file: tool({
        description: "workspace 안의 파일에 내용을 쓴다.",
        inputSchema: z.object({ file: z.string(), content: z.string() }),
        execute: async ({ file, content }) => { writeFileSync(`workspace/${file}`, content); return `${file}에 ${content.length}자를 썼습니다.`; },
    }),
    // 기억과 회상 - 맥락이 사라졌을 때, 다시 꺼내오는 용도
    remember: tool({
        description: "사용자에 대한 사실을 기억한다.",
        inputSchema: z.object({ fact: z.string() }),
        execute: async ({ fact }) => {
            const path = "workspace/.memory.json";
            const mem = existsSync(path) ? JSON.parse(readFileSync(path, "utf8")) : [];
            mem.push(fact);
            writeFileSync(path, JSON.stringify(mem));
            return "기억했습니다.";
        },
    }),
    recall: tool({
        description: "기억해 둔 사실을 검색한다.",
        inputSchema: z.object({ query: z.string() }),
        execute: async ({ query }) => {
            const path = "workspace/.memory.json";
            const mem: string[] = existsSync(path) ? JSON.parse(readFileSync(path, "utf8")) : [];
            const words = query.split(/\s+/).filter(Boolean);
            const hits = mem.filter((f) => words.some((w) => f.includes(w)));
            return (hits.length ? hits : mem).join("\n") || "기억된 내용이 없습니다.";
        },
    }),
    analyze_image: tool({
        description: "이미지 파일을 보고 무엇이 있는지·무엇이 잘못됐는지 설명한다.",
        inputSchema: z.object({ file: z.string(), question: z.string() }),
        execute: async ({ file, question }) => {
            const b64 = readFileSync(`workspace/${file}`).toString("base64");  // 이미지 파일을 base64로 읽어오기
            const { text } = await generateText({
                model: kimiModel,
                temperature: 1,
                messages: [{
                    role: "user", content: [
                        { type: "file", data: `data:image/png;base64,${b64}`, mediaType: "image/png" },  // 이미지 파일을 base64로 파일 첨부
                        { type: "text", text: question },
                    ]
                }],
            });
            return text;
        },
    }),
};