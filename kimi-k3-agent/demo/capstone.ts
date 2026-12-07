import { runAgentTurn } from "../src/agent.js";
import { localModel, kimiModel } from "../src/provider.js";
import { type ModelMessage } from "ai";

const which = process.argv[2] === "kimi" ? "kimi" : "local";
const model = which === "kimi" ? kimiModel : localModel;

// 요청 1개에 여러 단계를 거쳐서, 여러 도구를 연쇄적으로 호출하는 시나리오
// "예를 들어 10000원에 20% 할인이면 8000원이 나와야 해."; >> 모델이 고친 코드가 맞는지 스스로 가늠할 기준을 만들어서, 그 기준으로 테스트를 작성하도록 유도
const task =
    "workspace의 cart.ts를 읽고, applyDiscount 함수의 버그를 찾아 고쳐줘. " +
    "그리고 그 버그를 잡는 테스트를 cart.test.ts로 작성해줘. " +
    "예를 들어 10000원에 20% 할인이면 8000원이 나와야 해.";

const messages: ModelMessage[] = [{ role: "user", content: task }];
console.log(`=== [${which}] 캡스톤 시작 ===\n> ${task}`);
const { text, usage } = await runAgentTurn(messages, model);
console.log("\n→ " + text);
console.log(`\n=== 토큰 input=${usage?.inputTokens ?? 0} output=${usage?.outputTokens ?? 0} ===`);


