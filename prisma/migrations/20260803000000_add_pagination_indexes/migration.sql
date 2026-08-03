-- Replace single-column list indexes with stable pagination indexes.
DROP INDEX "Product_categoryId_idx";
DROP INDEX "ContactMessage_createdAt_idx";

CREATE INDEX "Category_createdAt_id_idx" ON "Category"("createdAt", "id");
CREATE INDEX "Product_createdAt_id_idx" ON "Product"("createdAt", "id");
CREATE INDEX "Product_categoryId_createdAt_id_idx" ON "Product"("categoryId", "createdAt", "id");
CREATE INDEX "Service_createdAt_id_idx" ON "Service"("createdAt", "id");
CREATE INDEX "ContactMessage_createdAt_id_idx" ON "ContactMessage"("createdAt", "id");
