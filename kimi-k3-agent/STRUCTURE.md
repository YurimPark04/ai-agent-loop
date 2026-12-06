# kimi-k3-agent 폴더 구조

## 현재 구조

```text
kimi-k3-agent/
├── .gitignore
├── package.json
├── package-lock.json
├── STRUCTURE.md
├── demo/
├── src/
├── workspace/
└── node_modules/
```

| 경로 | 역할 |
| --- | --- |
| `src/` | 에이전트와 CLI의 소스 코드를 둔다. |
| `demo/` | 모델 호출이나 개별 도구를 확인하는 예제 스크립트를 둔다. |
| `workspace/` | 파일 도구가 다루는 예제 문서와 작업 파일을 둔다. |
| `package.json`, `package-lock.json` | 이 프로젝트의 의존성과 설치 버전을 관리한다. |
| `node_modules/` | npm이 생성하는 로컬 의존성 디렉터리이며, `.gitignore`로 제외한다. |

## 구현 예정인 TypeScript 구조

```text
kimi-k3-agent/
├── tsconfig.json
└── src/
    ├── cli.ts
    ├── agent.ts
    ├── provider.ts
    └── tools/
        └── index.ts
```

| 파일 | 역할 |
| --- | --- |
| `tsconfig.json` | 프로젝트의 TypeScript 컴파일과 타입 검사 설정을 관리한다. |
| `src/cli.ts` | 터미널 입출력을 처리하고 세션의 대화 이력을 관리한다. |
| `src/agent.ts` | 사용자 입력 한 턴을 처리하고, 도구와 모델 호출의 종료 조건을 설정한다. |
| `src/provider.ts` | 모델 클라이언트, 모델 ID, 연결 설정을 정의한다. |
| `src/tools/index.ts` | 에이전트가 사용할 도구의 입력 스키마와 실행 함수를 등록한다. 첫 도구는 `calculate`이다. |
