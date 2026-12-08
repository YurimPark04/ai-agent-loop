import { runAgentTurn } from "../src/agent.js";
import { localModel, kimiModel } from "../src/provider.js";
import { type ModelMessage } from "ai";

const which = process.argv[2] === "kimi" ? "kimi" : "local";
const model = which === "kimi" ? kimiModel : localModel;

const task =
    "workspace의 big.ts 파일을 읽고, 환불 한도(refund limit)가 정확히 얼마인지 원화 숫자로 알려줘. " +
    "그 값을 정의한 함수 이름도 같이 말해줘.";

const messages: ModelMessage[] = [{ role: "user", content: task }];
console.log(`=== [${which}] 긴 컨텍스트 시작 ===\n> ${task}`);
const { text, usage } = await runAgentTurn(messages, model);
console.log("\n→ " + text);
console.log(`\n=== 토큰 input=${usage?.inputTokens ?? 0} output=${usage?.outputTokens ?? 0} ===`);
console.log("정답: refundLimitKRW() = 73000");