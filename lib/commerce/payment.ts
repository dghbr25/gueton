/** Contracts for payment integrations. This module deliberately makes no network calls. */
export type PaymentStatus = "created" | "pending" | "authorized" | "paid" | "failed" | "cancelled" | "refunded";

export interface PaymentAmount {
  readonly currency: "BRL";
  readonly valueInCents: number;
}

export interface PaymentRequest {
  readonly orderId: string;
  readonly customerId?: string;
  readonly amount: PaymentAmount;
  readonly method: "pix" | "card" | "boleto";
  /** Token or provider reference only; never store raw card data. */
  readonly paymentMethodToken?: string;
}

export interface PaymentResponse {
  readonly providerPaymentId?: string;
  readonly status: PaymentStatus;
  readonly amount: PaymentAmount;
  readonly error?: { readonly code: string; readonly message: string };
}

export interface PaymentGateway {
  createPayment(request: PaymentRequest): Promise<PaymentResponse>;
  getPaymentStatus(providerPaymentId: string): Promise<PaymentResponse>;
}

export class PaymentGatewayNotConfiguredError extends Error {
  readonly code = "PAYMENT_GATEWAY_NOT_CONFIGURED";
  constructor() { super("Payment gateway is not configured for this environment."); }
}

/** Safe placeholder: it cannot claim that a payment succeeded. */
export class UnconfiguredPaymentGateway implements PaymentGateway {
  async createPayment(request: PaymentRequest): Promise<PaymentResponse> {
    return { status: "failed", amount: request.amount, error: { code: "PAYMENT_GATEWAY_NOT_CONFIGURED", message: new PaymentGatewayNotConfiguredError().message } };
  }
  async getPaymentStatus(providerPaymentId: string): Promise<PaymentResponse> {
    void providerPaymentId;
    return { status: "failed", amount: { currency: "BRL", valueInCents: 0 }, error: { code: "PAYMENT_GATEWAY_NOT_CONFIGURED", message: new PaymentGatewayNotConfiguredError().message } };
  }
}



