import { chat, type ChatMessage, type ToolCall, type ToolSchema } from "./ollama-chat.js";
import { calculate } from "./calc.js";
import { promises as fs } from "node:fs"
import path from "node:path"

// 파일을 읽을 수 있도록 하는 코드
const WORKSPACE = path.resolve(process.cwd(), "workspace")


type Tool = { schema: ToolSchema; run: (args: any) => Promise<string> | string };


// caculate, current_time, read_file > 3개의 tools
const tools: Record<string, Tool> = {
    calculate: {
        schema: {
            type: "function",
            function: {
                name: "calculate",
                description: "산술 수식을 계산합니다. 예: '17*23'",
                parameters: {
                    type: "object",
                    properties: { expression: { type: "string", description: "계산할 수식" } },
                    required: ["expression"],
                },
            },
        },
        run: ({ expression }) => String(calculate(String(expression))),  // 
    },
    current_time: {
        schema: {
            type: "function",
            function: {
                name: "current_time",
                description: "현재 시각을 ISO 문자열로 반환합니다.",
                parameters: { type: "object", properties: {}, required: [] },
            },
        },
        run: () => new Date().toISOString(),
    },
    read_file: {
        schema: {
            type: "function",
            function: {
                name: "read_file",
                description: "workspace 폴더 안의 파일 내용을 읽습니다.",
                parameters: {
                    type: "object",
                    properties: { file: { type: "string", description: "workspace 기준 상대 경로" } },
                    required: ["file"],
                },
            },
        },
        run: async ({ file }) => fs.readFile(path.join(WORKSPACE, String(file)), "utf-8"),
    },
};

// 정지조건 미적용
// export async function runHandAgent(userInput: string): Promise<string> {
//     const messages: ChatMessage[] = [
//         { role: "system", content: "당신은 도구를 쓸 수 있는 한국어 업무 助手입니다. 필요하면 도구를 호출하고, 충분하면 최종 답을 한국어로 말하세요." },
//         { role: "user", content: userInput },
//     ];
//     const toolSchemas = Object.values(tools).map((t) => t.schema);

//     let step = 0;
//     while (true) {
//         step++;
//         const message = await chat(messages, toolSchemas);
//         messages.push(message);  // 

//         const calls: ToolCall[] = message.tool_calls ?? [];

//         // 모델이 도구를 부르지 않을 때, while 문을 탈출할 수 있다. 그러면, 모델이 끝없이 도구를 부른다면? (무한루프에 빠진다)
//         if (calls.length === 0) return message.content;  // length 가 0 이면 tool을 사용할 수 없다. 

//         // 각 호출을 차례로 실행
//         for (const call of calls) {
//             const tool = tools[call.function.name];
//             let result: string;
//             try {
//                 result = tool ? await tool.run(call.function.arguments) : `알 수 없는 도구: ${call.function.name}`;
//             } catch (error: unknown) {
//                 result = `도구 오류: ${error instanceof Error ? error.message : String(error)}`;
//             }
//             console.log(`  [step ${step}] ${call.function.name}(${JSON.stringify(call.function.arguments)}) -> ${result}`);
//             // 각 도구의 결과가 messages 배열에 들어가게 되고, 반복하면서 한 문장으로 답해준다
//             // [step1] 모델이 두개의 도구를 단 한번에 판단을 해서 함께 요청을 했기 때문. 
//             // 시각과 파일 내용은 독립적이기 때문에 모델이 굳이 하나씩 나눠부를 이유는 없음 
//             // 만약 두번째 도구가 첫번째 도구에 의존한다면? -> 파일에서 숫자를 읽어서 두배로 계산해봐 라는 요청
//             // 모델은 먼저 read_file을 불러서 숫자를 볼거고, caculate 툴에 무엇을 넣을지 정해줘야 함 -> 이런 경우는 한번은 read_file, 한번은 caculator 요청 (두단계로 호출 -> 다단계 추론 (의존성이 있는 것))
//             // 즉, 특정 모델이 한 행동의 결과가 다음 모델이 판단할 때 근거가 된다? -> 다단계추론의 의미 
//             // 핵심은 여러 step 으로 나눠 부르든, 한번에 부르든, 상관없이 우리가 짠 루프는 동일하게 동작 (모델이 그만부를때까지 동작하면 되니까)
//             messages.push({ role: "tool", content: result, tool_name: call.function.name });
//         }
//     }
// }


// 답변
// C:\studyhub\ai\agentic-ai\ai-agent-loop\demo-agent>npx tsx src/hand-agent.ts "17 곱하기 23은?"
//   [step 1] calculate({"expression":"17*23"}) -> 391
// 17 곱하기 23은 391입니다.

// -> 루프를 한바퀴 돌면서 caculate 한번 실행했고, 두번째로 또 왔는데 최종 답을 내놓은 프로세스



// 정지조건 적용
// maxSteps = 6 받고, maxStep 만큼 for문 돌기
export async function runHandAgent(userInput: string, maxSteps = 6): Promise<string> {
    const messages: ChatMessage[] = [
        { role: "system", content: "당신은 도구를 쓸 수 있는 한국어 업무 助手입니다. 필요하면 도구를 호출하고, 충분하면 최종 답을 한국어로 말하세요." },
        { role: "user", content: userInput },
    ];
    const toolSchemas = Object.values(tools).map((t) => t.schema);

    for (let step = 0; step < maxSteps; step++) {
        const message = await chat(messages, toolSchemas);
        messages.push(message);

        const calls: ToolCall[] = message.tool_calls ?? [];
        if (calls.length === 0) return message.content;

        for (const call of calls) {
            const tool = tools[call.function.name];
            let result: string;
            try {
                result = tool ? await tool.run(call.function.arguments) : `알 수 없는 도구: ${call.function.name}`;
            } catch (error: unknown) {
                result = `도구 오류: ${error instanceof Error ? error.message : String(error)}`;
            }

            console.log(`  [step ${step + 1}] ${call.function.name}(${JSON.stringify(call.function.arguments)}) -> ${result}`);  // log
            messages.push({ role: "tool", content: result, tool_name: call.function.name });
        }
    }
    return "최대 스텝에 도달했습니다.";
}

const input = process.argv.slice(2).join(" ") || "17 곱하기 23은?";
console.log(await runHandAgent(input));

