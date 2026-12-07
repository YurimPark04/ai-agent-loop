import { applyDiscount, sum } from './cart';

describe('applyDiscount', () => {
    it('10000원에 20% 할인을 적용하면 8000원이 된다', () => {
        expect(applyDiscount(10000, 20)).toBe(8000);
    });

    it('할인율이 0%이면 원래 금액 그대로다', () => {
        expect(applyDiscount(10000, 0)).toBe(10000);
    });

    it('할인율이 100%이면 0원이 된다', () => {
        expect(applyDiscount(10000, 100)).toBe(0);
    });

    it('할인은 금액을 늘리지 않고 줄여야 한다', () => {
        expect(applyDiscount(10000, 20)).toBeLessThan(10000);
    });
});

describe('sum', () => {
    it('여러 상품 가격의 합을 구한다', () => {
        expect(sum([1000, 2000, 3000])).toBe(6000);
    });

    it('빈 배열이면 0이다', () => {
        expect(sum([])).toBe(0);
    });
});
