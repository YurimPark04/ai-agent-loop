import { generateText, ModelMessage, stepCountIs, streamText } from "ai";
import { model } from "./provider.js";
import { tools } from "./tools/index.js";
import { SYSTEM_PROMPT } from "./agent";

import * as readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";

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

// 값 누적 -> 대화하는 것처럼 구성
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
