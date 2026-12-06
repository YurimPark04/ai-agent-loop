export async function fetchUrl(url: string): Promise<string> {
    const res = await fetch(url, { signal: AbortSignal.timeout(10000) });  // 내장 fetch -> api 호출
    if (!res.ok) throw new Error(`요청 실패: ${res.status}`);
    const html = await res.text();
    const text = html
        .replace(/<script[\s\S]*?<\/script>/gi, "")  // script 블럭 삭제
        .replace(/<style[\s\S]*?<\/style>/gi, "")
        .replace(/<[^>]+>/g, " ")  // 남은 html 태그에 대해서 공백으로 변경
        .replace(/\s+/g, " ")
        .trim();

    // 웹 페이지 텍스트이 모델 컨텍스트로 전부 들어간다면 토큰 소모량이 높음
    return text.slice(0, 2000); // GEO -> 모델은 특정 글에서의 앞부분만 봄 (geo 라는 관점에서, 오픈소스 커뮤니티들은 앞단에다가 명시를 해놓는다.)

}