import { runAgentTurn } from "../src/agent.js";
import { localModel, kimiModel } from "../src/provider.js";
import { type ModelMessage } from "ai";

const which = process.argv[2] === "kimi" ? "kimi" : "local";
const model = which === "kimi" ? kimiModel : localModel;


// 한 흐름이 여러 도구를 연쇄적으로 호출 - 3가지 요청을 한 대화에서 이어서 돌려주는 runner 필요
const requests = [
    "내 이름은 Park이고, 이번 프로젝트 PM이야. 기억해둬.",
    "workspace의 회의록을 모두 읽고, 결정사항만 모아서 decisions.md로 정리해줘.",
    "방금 정리한 decisions.md에서 내가 챙겨야 할 액션 아이템을 추려줘.",
];
// 로컬에서 큰 모데릉ㄹ 활용하면 더 잘 생성할 수 있음
const messages: ModelMessage[] = [];
console.log(`=== [${which}] 워크플로우 시작 ===`);
let totalIn = 0, totalOut = 0;
for (const req of requests) {
    console.log(`\n> ${req}`);
    messages.push({ role: "user", content: req });
    const { text, steps, usage } = await runAgentTurn(messages, model);
    for (const step of steps) messages.push(...step.response.messages);   // 응답을 히스토리에 누적해야 새롭게 agent 루프를 실행할 때마다 기억함
    totalIn += usage?.inputTokens ?? 0;
    totalOut += usage?.outputTokens ?? 0;
    console.log("→ " + text.replace(/\n/g, " ").slice(0, 220));  // slicing
}
console.log(`\n=== [${which}] 토큰 합계 input=${totalIn} output=${totalOut} ===`);

