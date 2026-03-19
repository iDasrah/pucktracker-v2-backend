-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Player" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "fullName" TEXT NOT NULL,
    "photo" TEXT NOT NULL,
    "teamCode" TEXT NOT NULL,
    "position" TEXT NOT NULL,
    CONSTRAINT "Player_teamCode_fkey" FOREIGN KEY ("teamCode") REFERENCES "Team" ("code") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_Player" ("fullName", "id", "photo", "position", "teamCode") SELECT "fullName", "id", "photo", "position", "teamCode" FROM "Player";
DROP TABLE "Player";
ALTER TABLE "new_Player" RENAME TO "Player";
CREATE TABLE "new_PlayerStats" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "last5GamesPoints" INTEGER NOT NULL,
    "last5GamesAssists" INTEGER NOT NULL,
    "last5GamesGoals" INTEGER NOT NULL,
    "seasonPoints" INTEGER NOT NULL,
    "seasonAssists" INTEGER NOT NULL,
    "seasonGoals" INTEGER NOT NULL,
    "careerPoints" INTEGER NOT NULL,
    "careerAssists" INTEGER NOT NULL,
    "careerGoals" INTEGER NOT NULL,
    "playerId" INTEGER NOT NULL,
    CONSTRAINT "PlayerStats_playerId_fkey" FOREIGN KEY ("playerId") REFERENCES "Player" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_PlayerStats" ("careerAssists", "careerGoals", "careerPoints", "id", "last5GamesAssists", "last5GamesGoals", "last5GamesPoints", "playerId", "seasonAssists", "seasonGoals", "seasonPoints") SELECT "careerAssists", "careerGoals", "careerPoints", "id", "last5GamesAssists", "last5GamesGoals", "last5GamesPoints", "playerId", "seasonAssists", "seasonGoals", "seasonPoints" FROM "PlayerStats";
DROP TABLE "PlayerStats";
ALTER TABLE "new_PlayerStats" RENAME TO "PlayerStats";
CREATE UNIQUE INDEX "PlayerStats_playerId_key" ON "PlayerStats"("playerId");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
