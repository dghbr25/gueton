import { validateIntegrationConfig } from '@/lib/commerce/config';
import { UnconfiguredPaymentGateway } from '@/lib/commerce/payment';
import { UnconfiguredShippingProvider } from '@/lib/commerce/shipping';

describe('integration configuration', () => {
  it('requires provider and credential, ignoring whitespace', () => {
    expect(validateIntegrationConfig({ PAYMENT_GATEWAY_PROVIDER: 'pix', PAYMENT_GATEWAY_API_KEY: 'x', SHIPPING_PROVIDER: ' ', SHIPPING_PROVIDER_API_KEY: 'key' } as unknown as NodeJS.ProcessEnv)).toEqual({ paymentGatewayConfigured: true, shippingProviderConfigured: false });
  });
  it('fails safely when payment and shipping are not configured', async () => {
    const payment = await new UnconfiguredPaymentGateway().createPayment({ orderId: 'o1', amount: { currency: 'BRL', valueInCents: 100 }, method: 'pix' });
    const shipping = await new UnconfiguredShippingProvider().quote({ originPostalCode: '01000-000', destination: { postalCode: '20000-000', state: 'RJ', city: 'Rio', country: 'BR' }, weightInGrams: 100, lengthInCm: 10, widthInCm: 10, heightInCm: 10 });
    expect(payment.status).toBe('failed');
    expect(payment.error?.code).toBe('PAYMENT_GATEWAY_NOT_CONFIGURED');
    expect(shipping[0]).toMatchObject({ status: 'unavailable', error: { code: 'SHIPPING_PROVIDER_NOT_CONFIGURED' } });
  });
});
