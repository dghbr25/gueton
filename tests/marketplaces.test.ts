import { createMercadoLivreClient } from '@/lib/commerce/mercadolivre';
import { createShopeeClient } from '@/lib/commerce/shopee';

describe('marketplace clients', () => {
  it('returns explicit NOT_CONFIGURED failures without credentials', async () => {
    await expect(createMercadoLivreClient({}).getStock('sku')).rejects.toMatchObject({ code: 'NOT_CONFIGURED' });
    await expect(createShopeeClient({}).getStock('sku')).rejects.toMatchObject({ code: 'NOT_CONFIGURED' });
  });
});
