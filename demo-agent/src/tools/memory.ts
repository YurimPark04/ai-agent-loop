import { tool } from "ai";
import { z } from "zod";
import { remember, recall } from "../memory-store.js";

// "장기기억에 저장" 이라는 표현을 사용
// 모델이 이 도구가 영속성 저장을 위한 툴임을 알려주는 것
// 기억할 내용(fact)을 한 문장으로 정제해서 넘기는 역할을 한다.
export const rememberTool = tool({
    description: "사용자에 관한 사실이나 선호를 장기 기억에 저장합니다.",
    inputSchema: z.object({
        fact: z.string().describe("기억할 한 문장"),
    }),
    execute: async ({ fact }) => remember(fact),
});

export const recallTool = tool({
    description: "장기 기억에서 질의와 관련된 사실을 찾습니다.",
    inputSchema: z.object({
        query: z.string().describe("찾을 키워드"),
    }),
    execute: async ({ query }) => recall(query),
});