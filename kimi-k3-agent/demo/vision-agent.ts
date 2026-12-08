import { runAgentTurn } from "../src/agent.js";
import { kimiModel } from "../src/provider.js";
import { type ModelMessage } from "ai";

// analyze_image 도구를 사용하여 이미지 파일을 보고, read_file 도구를 사용하여 cart.ts 파일을 읽고, write_file 도구를 사용하여 cart.ts 파일을 수정
const messages: ModelMessage[] = [
    { role: "user", content: "workspace/error.png 화면을 보고 무엇이 잘못됐는지 원인을 찾은 다음, cart.ts를 읽고 그 버그를 고쳐줘." },
];
console.log("=== [kimi] vision-agent 시작 ===");
const { text } = await runAgentTurn(messages, kimiModel);
console.log("→ " + text.replace(/\n/g, " ").slice(0, 260));