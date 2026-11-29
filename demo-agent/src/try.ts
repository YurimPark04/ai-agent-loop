// const response = await fetch("http://localhost:11434/api/chat", {
//     method: "POST",
//     headers: { "Content-Type": "application/json" },
//     body: JSON.stringify({
//         model: "qwen2.5",
//         messages: [{ role: "user", content: "한 문장으로 자기소개 해줘" }],
//         stream: false,   // 단위별로 스트리밍
//         // 값이 높으면 창의성, 다양성이 보장됨 -> 0이면 안정성
//         options: { temperature: 0 },
//     }),
// });

// // system : 모델에거 주는 전반적인 지시
// // user : 사용자의 말
// // assistant : 모델이 한 말
// const data = await response.json();
// console.log(data.message.content);

// 2. function calling
// import { chat, type ChatMessage } from "./ollama-chat"

// const messages: ChatMessage[] = [
//     { role: "system", content: "당신은 한국어로 답하는 도우미입니다." },
//     { role: "user", content: "한 문장으로 자기소개 해줘" },
// ];

// const reply = await chat(messages);
// console.log(reply.content);

// 3. tool calling (function calling)
import { calculate } from "./calc";
import { chat, type ChatMessage, type ToolSchema } from "./ollama-chat";

//테스트
//console.log(calculate("17*23"), calculate("(2+3)*4-1"));

//toolschema 정의 : 모델에게 건넬 도구를 정의
// const calculateSchema: ToolSchema = {
//     type: "function",
//     function: {
//         name: "calculate",
//         description: "산술 수식을 계산합니다. 예: '17*23'",
//         parameters: {
//             type: "object",
//             properties: {
//                 expression: { type: "string", description: "계산할 수식" },
//             },
//             required: ["expression"],
//         },
//     },
// };

// const messages: ChatMessage[] = [
//     {
//         role: "system",
//         content: "당신은 한국어 도우미입니다. 계산이 필요하면 calculate 도구를 사용하고, 도구 결과를 바탕으로 최종 답변을 작성하세요. 도구 실행에 실패하면 오류를 설명하세요.",
//     },
//     { role: "user", content: "17 곱하기 23은?" },
// ];


// // 17*23 을 수행하기 위해서 특정 tool을 수행해야 함. -> calculateSchema를 넘겨줘야 한다.
// const reply = await chat(messages, [calculateSchema]); //사용가능 tool 들에 대한 list 를 넣어준다.(일종의 mcp라고 생각하면 됨)
// // console.log(JSON.stringify(reply, null, 2));

// messages.push(reply);  // 방금 대화에 대해서 모델의 도구 호출을 대화 내용에 기록

// const call = reply.tool_calls![0];  // tool_calls 가 공백일 수도 있음
// const result = String(calculate(call.function.arguments.expression as string));
// console.log("계산 결과", result);  // 도구 결과는 보통 텍스트로 모델에게 돌려줌

// // messages 에다가 push 를 다시 해줌 
// messages.push({
//     role: "tool",
//     content: result,
//     tool_name: call.function.name,
// });  // messages 배열에는 총 4개가 들어간다
// 1. system, user 메시지
// 2. 도구를 부르겠다고 한 assistant가 있을 거고
// 3. 결과가 391로 나온 message 가 배열로 더 추가됨

// 모델을 다시 부를 때, 동일한 도구를 다시 요청하지 않음. -> ???


// const final = await chat(messages, [calculateSchema])  // 모델을 호출할때도 tools 를 넘긴다 (안해도 되지만, 모델은 messages 결과를 보고 어떤 판단을 할지 예측할 수 없기 때문)
// console.log(final)
// 이번에는 content 에 답이 들어왔다.
// 모델이 tool_message에서 391이라는 값을 보고, 그걸 자연어로 풀어준 것
// final 값 자체를 보면



// 한계: 도구를 한번 부르고, 한번 더 부르는 걸로 마무리 -> 만약 모데링 도구를 연달아 불러야 하는 과정이라면? (매번 chat 호출하면서 결과를 넣어줄 수는 없다. 모델 자체적으로 tool 을 사용하지 않을때까지 반복해주면 된다.)
// 반복 -> while 루프로 감싸자

// const calls = reply.tool_calls ?? [];

// if (calls.length === 0) {
//     console.log(reply.content);
// } else {
//     for (const call of calls) {
//         let result: string;
//         try {
//             if (call.function.name !== "calculate") {
//                 throw new Error(`지원하지 않는 도구: ${call.function.name}`);
//             }
//             const expression = call.function.arguments.expression;
//             if (typeof expression !== "string") {
//                 throw new Error("expression은 문자열이어야 합니다");
//             }
//             result = String(calculate(expression));
//             console.log("계산 결과:", result);
//         } catch (error) {
//             result = `도구 실행 오류: ${error instanceof Error ? error.message : String(error)}`;
//             console.error(result);
//         }

//         messages.push({ role: "tool", content: result, tool_name: call.function.name });
//     }

//     // 도구 결과까지 포함한 대화로 최종 답변을 요청한다.
//     const finalReply = await chat(messages);
//     console.log(finalReply.content);
// }



// 4. vercel ai provider 테스트
import { generateText } from "ai";
import { model } from "./provider.js";

const result = await generateText({
    model,
    temperature: 0,
    prompt: "안녕이라고 짧게 대답해줘",
});

console.log(result.text);