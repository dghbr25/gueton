ALTER TABLE "CartItem"
ADD COLUMN "customization" JSONB,
ADD COLUMN "priceAdjustment" DECIMAL(12,2) NOT NULL DEFAULT 0;

DROP INDEX IF EXISTS "CartItem_cartId_variantId_key";
CREATE INDEX "CartItem_cartId_variantId_idx" ON "CartItem"("cartId", "variantId");

ALTER TABLE "OrderItem"
ADD COLUMN "customization" JSONB;
