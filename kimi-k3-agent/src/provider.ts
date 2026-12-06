import { createOpenAICompatible } from "@ai-sdk/openai-compatible";

/*
- setup for local and kimi models

- openai 호환 형태를 따름 - 로컬은 ollama, kimi 는 moonshot.ai 를 사용 (주소, apiKey를 환경변수로 설정)

*/


export const local = createOpenAICompatible({
    name: "ollama",
    baseURL: "http://localhost:11434/v1",
});

export const kimi = createOpenAICompatible({
    name: "kimi",
    baseURL: "https://api.moonshot.ai/v1",
    apiKey: process.env.MOONSHOT_API_KEY,
});

export const localModel = local("qwen2.5");
export const kimiModel = kimi("kimi-k3");
export const model = kimiModel;