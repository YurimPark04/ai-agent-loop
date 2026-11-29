import { generateText, stepCountIs } from "ai";
import { model } from "./provider.js";
import { tool } from "ai";
import { z } from "zod";
import { calculate } from "./calc.js";

// 기본 호출
// const result = await generateText({
//     model,
//     temperature: 0,
//     prompt: "안녕하세요. 오늘 날씨가 좋네요.",
// });


// console.log(result.text);



// const calculateTool = tool({
//     description: "산술 수식을 계산합니다. 예: '17*23'",
//     inputSchema: z.object({ expression: z.string().describe("계산할 수식") }),
//     execute: async ({ expression }) => String(calculate(expression)),
// });


export const SYSTEM_PROMPT =
    "당신은 도구를 쓸 수 있는 한국어 업무 助手입니다. 필요할 때만 도구를 호출하고, 충분한 정보를 얻으면 한국어로 간결하게 답하세요.";

export const tools = {
    calculate: tool({
        description: "산술 수식을 계산합니다. 예: '17*23'",
        inputSchema: z.object({ expression: z.string().describe("계산할 수식") }),
        execute: async ({ expression }) => String(calculate(expression)),
    }),
};


export async function runAgent(userInput: string, maxSteps = 6): Promise<string> {
    const result = await generateText({
        model,
        temperature: 0,
        system: SYSTEM_PROMPT,
        tools,
        stopWhen: stepCountIs(maxSteps),
        prompt: userInput,
    });
    return result.text;
}

const input = process.argv.slice(2).join(" ") || "17 곱하기 23은?";
await runAgent(input).then((t) => console.log(t));



// // system prompt
// const result = await generateText({
//     model,
//     temperature: 0,
//     system: "당신은 도구를 쓸 수 있는 한국어 업무 助手입니다. 필요할 때만 도구를 호출하고, 충분한 정보를 얻으면 한국어로 간결하게 답하세요.",
//     prompt: "2 더하기 2는 뭐예요?",
// });

// console.log(result.text);


