CREATE TABLE "Category" (
  "id" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "slug" TEXT NOT NULL,
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Category_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "Category_name_key" ON "Category"("name");
CREATE UNIQUE INDEX "Category_slug_key" ON "Category"("slug");
CREATE INDEX "Category_isActive_name_idx" ON "Category"("isActive", "name");
ALTER TABLE "Product" ADD COLUMN "categoryId" TEXT;

INSERT INTO "Category" ("id", "name", "slug", "updatedAt")
SELECT md5(category), category, lower(regexp_replace(trim(category), '[^a-zA-Z0-9]+', '-', 'g')), CURRENT_TIMESTAMP
FROM "Product"
GROUP BY category;

UPDATE "Product" p
SET "categoryId" = c.id
FROM "Category" c
WHERE c.name = p.category;

CREATE INDEX "Product_categoryId_idx" ON "Product"("categoryId");
ALTER TABLE "Product" ADD CONSTRAINT "Product_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category"("id") ON DELETE SET NULL ON UPDATE CASCADE;
