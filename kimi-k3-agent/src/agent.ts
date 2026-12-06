import { generateText, stepCountIs, type ModelMessage, type LanguageModel } from "ai";
import { tools } from "./tools.js";


// 모델이 도구를 부르면 실행하고, 그 결과를 모델에게 전달하여 다음 단계로 진행하는 구조
export async function runAgentTurn(messages: ModelMessage[], model: LanguageModel) {
    const result = await generateText({
        model,
        tools,
        messages,
        temperature: 1,  // kimi-k3는 1만 허용 (공식문서 확인해보기) - 1이기 때문에 출력은 약간 달라질 수 있다.
        stopWhen: stepCountIs(8)
    });
    let n = 0;
    for (const step of result.steps)
        for (const call of step.toolCalls ?? [])
            console.log(`  [step ${++n}] ${call.toolName}(${JSON.stringify(call.input)})`);
    return { text: result.text, steps: result.steps, usage: result.usage };
}