/*
  Warnings:

  - Added the required column `level` to the `Class` table without a default value. This is not possible if the table is not empty.
  - Added the required column `stage` to the `Class` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "ClassLevel" AS ENUM ('PRIMARY', 'JHS');

-- AlterTable
ALTER TABLE "Class" ADD COLUMN     "level" "ClassLevel" NOT NULL,
ADD COLUMN     "stage" INTEGER NOT NULL;
