/*
  Warnings:

  - A unique constraint covering the columns `[sort_order]` on the table `product` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "product_sort_order_key" ON "product"("sort_order");
