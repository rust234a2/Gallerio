-- CreateTable
CREATE TABLE "Work" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "submissionCode" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "track" TEXT NOT NULL,
    "authorName" TEXT NOT NULL,
    "contact" TEXT NOT NULL,
    "imagePath" TEXT NOT NULL,
    "originalFilename" TEXT NOT NULL,
    "score" INTEGER,
    "privateComment" TEXT,
    "isStarred" BOOLEAN NOT NULL DEFAULT false,
    "allowHomepageDisplay" BOOLEAN NOT NULL DEFAULT true,
    "isSelected" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Administrator" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "username" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "Work_submissionCode_key" ON "Work"("submissionCode");

-- CreateIndex
CREATE INDEX "Work_track_score_idx" ON "Work"("track", "score");

-- CreateIndex
CREATE INDEX "Work_allowHomepageDisplay_idx" ON "Work"("allowHomepageDisplay");

-- CreateIndex
CREATE INDEX "Work_isSelected_idx" ON "Work"("isSelected");

-- CreateIndex
CREATE INDEX "Work_isStarred_idx" ON "Work"("isStarred");

-- CreateIndex
CREATE UNIQUE INDEX "Administrator_username_key" ON "Administrator"("username");
