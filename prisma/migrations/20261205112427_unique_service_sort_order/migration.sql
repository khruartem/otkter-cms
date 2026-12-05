/*
  Warnings:

  - A unique constraint covering the columns `[sort_order]` on the table `service` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "service_sort_order_key" ON "service"("sort_order");
