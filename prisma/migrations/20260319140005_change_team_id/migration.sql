/*
  Warnings:

  - You are about to drop the column `teamId` on the `Player` table. All the data in the column will be lost.
  - The primary key for the `Team` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `id` on the `Team` table. All the data in the column will be lost.
  - You are about to drop the column `tricode` on the `Team` table. All the data in the column will be lost.
  - Added the required column `teamCode` to the `Player` table without a default value. This is not possible if the table is not empty.
  - Added the required column `code` to the `Team` table without a default value. This is not possible if the table is not empty.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Player" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "fullName" TEXT NOT NULL,
    "photo" TEXT NOT NULL,
    "teamCode" TEXT NOT NULL,
    CONSTRAINT "Player_teamCode_fkey" FOREIGN KEY ("teamCode") REFERENCES "Team" ("code") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_Player" ("fullName", "id", "photo") SELECT "fullName", "id", "photo" FROM "Player";
DROP TABLE "Player";
ALTER TABLE "new_Player" RENAME TO "Player";
CREATE TABLE "new_Team" (
    "code" TEXT NOT NULL PRIMARY KEY,
    "fullName" TEXT NOT NULL,
    "logo" TEXT NOT NULL
);
INSERT INTO "new_Team" ("fullName", "logo") SELECT "fullName", "logo" FROM "Team";
DROP TABLE "Team";
ALTER TABLE "new_Team" RENAME TO "Team";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
