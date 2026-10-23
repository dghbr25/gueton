import { formatPrice, products } from '@/lib/products';
describe('catalog', () => {
  it('contains priced products formatted in Brazilian currency', () => {
    expect(products.length).toBeGreaterThan(0);
    expect(formatPrice(products[0].price)).toMatch(/R\$/);
    expect(products.every((product) => product.price > 0 && product.slug.length > 0)).toBe(true);
  });
});
