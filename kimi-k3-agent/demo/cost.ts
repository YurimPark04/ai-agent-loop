// 단가(백만 토큰당, K3): 입력 $3.00 / 출력 $15.00 / 캐시히트 $0.30
const IN = 3.0, OUT = 15.0, CACHE = 0.3;

const inTok = Number(process.argv[2] ?? 0);
const outTok = Number(process.argv[3] ?? 0);
const cachedIn = Number(process.argv[4] ?? 0);   // 캐시히트된 입력 토큰

const freshIn = Math.max(0, inTok - cachedIn);
const cost = (freshIn * IN + cachedIn * CACHE + outTok * OUT) / 1_000_000;
const noCache = (inTok * IN + outTok * OUT) / 1_000_000;

console.log(`입력 ${inTok} (캐시 ${cachedIn}) · 출력 ${outTok}`);
console.log(`캐시 없음: $${noCache.toFixed(5)}`);
console.log(`캐시 적용: $${cost.toFixed(5)}  (절감 $${(noCache - cost).toFixed(5)})`);
console.log(`이런 작업 10,000회: 캐시 없음 $${(noCache * 10000).toFixed(2)} / 캐시 적용 $${(cost * 10000).toFixed(2)}`);