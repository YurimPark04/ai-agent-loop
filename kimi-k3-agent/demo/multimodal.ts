import { generateText } from "ai";
import { readFileSync } from "node:fs";
import { kimiModel } from "../src/provider.js";


// openai 호환 인터페이스
const b64 = readFileSync("workspace/error.png").toString("base64");
const result = await generateText({
    model: kimiModel,
    temperature: 1,

    // 이미지 파일을 base64로 읽어와서, 메시지에 첨부 (이미지를 인코딩해서 보내는 방식)
    messages: [{
        role: "user", content: [
            { type: "file", data: `data:image/png;base64,${b64}`, mediaType: "image/png" },
            { type: "text", text: "이 화면에서 무엇이 잘못됐는지, 어떻게 고치면 되는지 알려줘." },
        ]
    }],
});
console.log(result.text);