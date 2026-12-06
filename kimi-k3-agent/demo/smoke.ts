import { runAgentTurn } from "../src/agent.js";
import { localModel, kimiModel } from "../src/provider.js";

// 키(.env)가 있으면 Kimi, 없으면 로컬모델 활용 (api 키 없이도 활용 가능)
// 키가 있으면 자동으로 Kimi 모델을 활용하고, 없으면 로컬 모델을 활용하도록 설정
const model = process.env.MOONSHOT_API_KEY ? kimiModel : localModel;
const which = process.env.MOONSHOT_API_KEY ? "kimi" : "local";

console.log(`=== [${which}] ===`);
const { text, steps } = await runAgentTurn(
    [{ role: "user", content: "17 곱하기 23은 얼마야? 도구로 계산해줘." }],
    model,
);

console.log("steps:", steps.length);
console.log("answer:", text);


/*

C:\studyhub\ai\agentic-ai\ai-agent-loop\kimi-k3-agent>npx tsx demo/smoke.ts
=== [local] ===
  [step 1] calculate({"expression":"17*23"})
steps: 2
answer: 17 곱하기 23은 391입니다.

** Moonshot Kimi 모델을 활용하려면, .env 파일에 MOONSHOT_API_KEY=YOUR_KIMI_API_KEY 를 설정해야 함
C:\studyhub\ai\agentic-ai\ai-agent-loop\kimi-k3-agent>npx tsx --env-file=.env demo/smoke.ts 로 확인해야 함
=== [kimi] ===
  [step 1] calculate({"expression":"17*23"})
steps: 2
answer: 17 곱하기 23은 391입니다.

* 도구, 루프도 그대로 실행됨 - 단지, 가운데에서 판단하는 모델만 동적으로 바뀜 Ollama -> Kimi
* 차이는 길고 복잡해질 때, 모델이 감당 가능한가 -> 여기에서 모델의 차이가 드러난다.


*/