# AI Agent Loop

로컬 Ollama의 Qwen2.5 모델을 사용해 도구 호출과 다단계 응답 생성을 구현한 TypeScript CLI 프로젝트이다. `agent.ts`에서는 AI SDK가 도구 실행과 후속 생성을 관리하고, `hand-agent.ts`에서는 애플리케이션이 대화 기록과 반복 실행을 직접 관리한다.

## 실행 방법

Node.js 22 이상, npm, Ollama가 필요하다. [Ollama 설치](https://ollama.com/download)

1. Ollama가 `http://localhost:11434`에서 실행 중인지 확인한다. 서버가 실행 중이 아니면 별도 터미널에서 `ollama serve`를 실행한다.

2. Qwen2.5 모델을 내려받는다.

   ```sh
   ollama pull qwen2.5
   ```

3. 저장소 루트에서 `demo-agent`로 이동해 의존성을 설치한다.

   ```sh
   cd demo-agent
   npm ci
   ```

이후 명령은 `demo-agent` 디렉터리에서 실행한다.

### AI SDK 에이전트

```sh
npx tsx src/agent.ts "17 곱하기 23은?"
```

`calculate` 도구를 등록하고 최종 응답 텍스트를 출력한다. 질문을 생략하면 `17 곱하기 23은?`을 사용한다. 모델 연결은 `provider.ts`에서 설정하며, 요청은 Ollama의 OpenAI 호환 엔드포인트인 `/v1/chat/completions`로 전송한다. [Ollama OpenAI 호환 API](https://docs.ollama.com/api/openai-compatibility)

### 수동 에이전트

```sh
npx tsx src/hand-agent.ts "17 곱하기 23은?"
npx tsx src/hand-agent.ts "notes.md를 읽고 다음 회의 일정을 알려줘"
```

Ollama의 기본 `/api/chat`을 직접 호출한다. `calculate`는 사칙연산과 괄호가 포함된 수식을 계산하고, `current_time`은 현재 UTC 시각을 ISO 문자열로 반환한다. `read_file`은 실행 디렉터리의 `workspace/`를 기준으로 파일을 읽는다. 모델이 도구를 요청하면 단계 번호와 도구 실행 결과를 터미널에 출력한다.

### 연결 및 타입 확인

```sh
npx tsx src/try.ts
npx tsc --noEmit
```

`try.ts`는 AI SDK로 고정 프롬프트를 한 번 보내고 응답을 출력한다. `tsc --noEmit`은 TypeScript 타입을 검사한다.

## 도구 호출 흐름

1. 애플리케이션이 질문, 시스템 프롬프트, 도구 스키마를 모델에 전달한다. 스키마에는 도구 이름과 입력 형식이 들어간다.
2. 모델이 계산이 필요하다고 판단하면 `calculate`와 `{"expression":"17*23"}` 같은 인자를 반환한다. 실제 계산 함수는 애플리케이션에서 실행한다. AI SDK 에이전트에서는 Zod 스키마로 인자를 검증한 뒤 `execute`를 호출한다.
3. 실행 결과 `391`을 해당 도구 호출과 함께 대화 기록에 추가하고, 그 기록을 모델의 다음 생성 단계에 전달한다. 모델은 결과를 바탕으로 답변을 생성하거나 추가 도구 호출을 요청할 수 있다. [AI SDK 도구 호출](https://ai-sdk.dev/docs/ai-sdk-core/tools-and-tool-calling)

두 에이전트의 기본 상한은 **모델 생성 6단계**이다. 한 단계에서 모델이 여러 도구 호출을 요청할 수 있다. AI SDK 에이전트는 `stepCountIs(maxSteps)`로 후속 생성을 제한하며, 마지막 단계가 도구 호출로 끝나면 출력할 답변 텍스트가 비어 있을 수 있다. 수동 에이전트는 각 모델 응답의 `tool_calls`를 확인하고, 생성 한도까지 도구 호출이 이어지면 `최대 스텝에 도달했습니다.`를 반환한다.

## 프로젝트 구조

| 파일 | 역할 |
| --- | --- |
| [`demo-agent/src/agent.ts`](demo-agent/src/agent.ts) | AI SDK 기반 에이전트와 Zod로 정의한 계산 도구 |
| [`demo-agent/src/hand-agent.ts`](demo-agent/src/hand-agent.ts) | 도구 실행, 메시지 기록, 종료 조건을 직접 처리하는 에이전트 |
| [`demo-agent/src/provider.ts`](demo-agent/src/provider.ts) | Ollama의 OpenAI 호환 API 주소와 Qwen2.5 모델 설정 |
| [`demo-agent/src/ollama-chat.ts`](demo-agent/src/ollama-chat.ts) | 수동 에이전트에서 사용하는 Ollama `/api/chat` 클라이언트 |
| [`demo-agent/src/calc.ts`](demo-agent/src/calc.ts) | 두 에이전트가 공유하는 수식 계산 함수 |
| [`demo-agent/src/try.ts`](demo-agent/src/try.ts) | AI SDK 텍스트 생성 예제 |
| [`demo-agent/src/hello.ts`](demo-agent/src/hello.ts) | TypeScript 실행 환경을 확인하는 스크립트 |
| [`demo-agent/src/ex/tools.json`](demo-agent/src/ex/tools.json) | 산술 계산 도구의 입력 스키마 예시 |
| [`demo-agent/workspace/notes.md`](demo-agent/workspace/notes.md) | `read_file` 실행 예제에 사용하는 문서 |
