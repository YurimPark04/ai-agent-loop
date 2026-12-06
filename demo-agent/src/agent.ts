import { generateText, ModelMessage, stepCountIs, streamText } from "ai";
import { model } from "./provider.js";
import { tools } from "./tools/index.js";

import * as readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";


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


// agent 에 승인을 담당할 함수를 짜둠
// confirmFn -> true/false 를 반환하는 함수
// setConfirm -> 실제 사람에게 묻는 함수 confirmFn 을 설정하는 함수
export let confirmFn: (msg: string) => Promise<boolean> = async () => true; // 기본은 허용(비대화 실행용)
export function setConfirm(fn: (msg: string) => Promise<boolean>): void {
    confirmFn = fn;
}

export const SYSTEM_PROMPT =
    // "당신은 도구를 쓸 수 있는 한국어 업무 助手입니다. 필요할 때만 도구를 호출하고, 충분한 정보를 얻으면 한국어로 간결하게 답하세요.";
    "당신은 도구를 쓸 수 있는 한국어 업무 助手입니다. 파일을 읽고 쓰고, 웹을 가져오고, 계산하고, 사용자에 관한 사실을 기억할 수 있습니다. 필요할 때만 도구를 호출하고, 충분한 정보를 얻으면 한국어로 간결하게 답하세요. 사용자가 새 선호 사실을 알려준다면, remember로 저장하세요.";


// //단기기억
// export async function runAgent(
//     userInput: string,
//     maxSteps = 6
// ): Promise<string> {
//     const result = await generateText({
//         model,
//         temperature: 0,
//         system: SYSTEM_PROMPT,
//         tools,
//         stopWhen: stepCountIs(maxSteps),
//         // prompt: userInput,
//         messages: [{ role: "user", content: userInput }],
//     });

//     // result.steps -> 디버깅
//     // 로그 확인이 첫번째
//     for (const [i, step] of result.steps.entries())
//         for (const call of step.toolCalls ?? [])
//             console.log(
//                 `  [step ${i + 1}] ${call.toolName}(${JSON.stringify(call.input)})`
//             );

//     return result.text;
// }



// const input = process.argv.slice(2).join(" ") || "17 곱하기 23은?";
// await runAgent(input).then((t) => console.log(t)); // runAgent로 변환해도 됨

// generateText와 옵션이 비슷하다
// 중요한 차이점 -> await가 없음 (stream 객체를 즉시 반환하기 때문에 promise X)
// result.text가 아니라 result.textStream 활용 - textStream은 async iterable이라서 for await로 순회하면서 값을 받을 수 있다
// delta : result.textStream 의 일부분 (조각 토큰 정도)
export async function streamAgent(userInput: string): Promise<void> {
    const result = streamText({
        model,
        temperature: 0,
        system: SYSTEM_PROMPT,
        tools,
        stopWhen: stepCountIs(6),
        prompt: userInput,
    });
    for await (const delta of result.textStream) process.stdout.write(delta);
    process.stdout.write("\n");
}

// const input = process.argv.slice(2).join(" ") || "17 곱하기 23은?";
// await streamAgent(input).then((t) => console.log(t));

// // system prompt
// const result = await generateText({
//     model,
//     temperature: 0,
//     system: "당신은 도구를 쓸 수 있는 한국어 업무 助手입니다. 필요할 때만 도구를 호출하고, 충분한 정보를 얻으면 한국어로 간결하게 답하세요.",
//     prompt: "2 더하기 2는 뭐예요?",
// });

// console.log(result.text);
