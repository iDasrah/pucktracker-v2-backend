/*
  Warnings:

  - Added the required column `position` to the `Player` table without a default value. This is not possible if the table is not empty.

*/
-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Player" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "fullName" TEXT NOT NULL,
    "photo" TEXT NOT NULL,
    "teamCode" TEXT NOT NULL,
    "position" TEXT NOT NULL,
    CONSTRAINT "Player_teamCode_fkey" FOREIGN KEY ("teamCode") REFERENCES "Team" ("code") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_Player" ("fullName", "id", "photo", "teamCode") SELECT "fullName", "id", "photo", "teamCode" FROM "Player";
DROP TABLE "Player";
ALTER TABLE "new_Player" RENAME TO "Player";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
