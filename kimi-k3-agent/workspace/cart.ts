// 장바구니 합계에 쿠폰 할인을 적용한다.
// percent 는 할인율(%). 예: total=10000, percent=20 이면 8000 이어야 한다.
export function applyDiscount(total: number, percent: number): number {
    return total * (1 - percent / 100);  // 버그 발생 위치
}

// 여러 상품 가격의 합을 구한다.
export function sum(prices: number[]): number {
    return prices.reduce((a, b) => a + b, 0);
}
