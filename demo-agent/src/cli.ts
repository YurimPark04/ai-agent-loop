import { generateText, ModelMessage, stepCountIs, streamText } from "ai";
import { model } from "./provider.js";
import { tools } from "./tools/index.js";
import { setConfirm, SYSTEM_PROMPT } from "./agent";

import * as readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";


const MAX_HISTORY = 20;

// 고정값으로 history를 자르는 이유는, 모델이 너무 많은 context를 처리하지 못하기 때문
function trimHistory(history: ModelMessage[]): ModelMessage[] {
    return history.length <= MAX_HISTORY
        ? history
        : history.slice(history.length - MAX_HISTORY);
}


// 단기기억
export async function runAgentTurn(
    history: ModelMessage[]
): Promise<{ text: string; history: ModelMessage[] }> {
    const result = await generateText({
        model,
        temperature: 0,
        system: SYSTEM_PROMPT,
        tools,
        stopWhen: stepCountIs(8),
        // messages: history,
        messages: trimHistory(history),
        maxRetries: 2,  //모델 호출에 대한 재시도 (모델 api 호출이 일시적 오류 케이스에 대해서만 정해진 만큼 재시도)
    });

    for (const [i, step] of result.steps.entries())
        for (const call of step.toolCalls ?? [])
            console.log(`  [step ${i + 1}] ${call.toolName}(${JSON.stringify(call.input)})`);
    return {
        text: result.text,
        history: [...history, ...result.response.messages],
    };
}


// streaming 기능 활용 
// generateText 는 결과를 한 번에 반환하지만, streamText 는 결과를 스트리밍으로 반환
export async function streamAgent(
    history: ModelMessage[]
): Promise<{ text: string; history: ModelMessage[] }> {
    const result = streamText({
        model,
        temperature: 0,
        system: SYSTEM_PROMPT,
        tools,
        stopWhen: stepCountIs(8),
        messages: trimHistory(history),
        maxRetries: 2,
    });

    for await (const part of result.fullStream) {
        if (part.type === "text-delta") {
            process.stdout.write(part.text);
        } else if (part.type === "tool-call") {
            console.log(`  ${part.toolName}(${JSON.stringify(part.input)})`);
        }
    }
    process.stdout.write("\n");

    return {
        text: await result.text,
        history: [...history, ...(await result.response).messages],
    };
}


const rl = readline.createInterface({ input, output });

// confirm
setConfirm(async (msg) => (await rl.question(`${msg} (y/N) `)).trim().toLowerCase() === "y");

// 값 누적 -> 대화하는 것처럼 구성
let history: ModelMessage[] = [];

console.log("에이전트와 대화를 시작합니다. 종료하려면 exit으로 종료하세요.\n");

// 다음 turn 에도 이전 대화가 남아있음
try {
    // while (true) {
    //     const userInput = await rl.question("나: ");
    //     if (!userInput.trim()) continue;
    //     history.push({ role: "user", content: userInput });
    //     const turn = await runAgentTurn(history);
    //     history = turn.history;
    //     console.log(`에이전트: ${turn.text}\n`);
    // }
    while (true) {
        const userInput = (await rl.question("\n> ")).trim();
        if (userInput === "exit" || userInput === "") break;
        history.push({ role: "user", content: userInput });
        const turn = await streamAgent(history);   //runAgentTurn(history); 으로 변경 가능
        history.length = 0;
        history.push(...turn.history);
        console.log(turn.text);
    }

} catch (error) {
    // 입력 종료
    console.error("에이전트와의 대화 중 오류가 발생했습니다:", error);
}


rl.close();