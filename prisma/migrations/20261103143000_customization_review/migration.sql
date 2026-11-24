ALTER TABLE "CustomizationFile" ADD COLUMN "rejectedById" TEXT;
ALTER TABLE "CustomizationFile" ADD COLUMN "rejectedAt" TIMESTAMP(3);
ALTER TABLE "CustomizationFile" ADD COLUMN "reviewNote" TEXT;
ALTER TABLE "CustomizationFile" ADD CONSTRAINT "CustomizationFile_rejectedById_fkey" FOREIGN KEY ("rejectedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
CREATE INDEX "CustomizationFile_rejectedById_idx" ON "CustomizationFile"("rejectedById");
