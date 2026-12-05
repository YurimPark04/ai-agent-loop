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

export const SYSTEM_PROMPT =
    "당신은 도구를 쓸 수 있는 한국어 업무 助手입니다. 필요할 때만 도구를 호출하고, 충분한 정보를 얻으면 한국어로 간결하게 답하세요.";

export async function runAgentTurn(
    history: ModelMessage[]
): Promise<{ text: string; history: ModelMessage[] }> {
    const result = await generateText({
        model,
        temperature: 0,
        system: SYSTEM_PROMPT,
        tools,
        stopWhen: stepCountIs(8),
        messages: history,
    });
    for (const [i, step] of result.steps.entries())
        for (const call of step.toolCalls ?? [])
            console.log(`  [step ${i + 1}] ${call.toolName}(${JSON.stringify(call.input)})`);
    return {
        text: result.text,
        history: [...history, ...result.response.messages],
    };
}


const rl = readline.createInterface({ input, output });

let history: ModelMessage[] = [];

console.log("에이전트와 대화를 시작합니다. 종료하려면 Ctrl + C 를 누르세요.\n");

// 다음 turn 에도 이전 대화가 남아있음
while (true) {
    const userInput = await rl.question("나: ");
    if (!userInput.trim()) continue;
    history.push({ role: "user", content: userInput });
    const turn = await runAgentTurn(history);
    history = turn.history;
    console.log(`에이전트: ${turn.text}\n`);
}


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
