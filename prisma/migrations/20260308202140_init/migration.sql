-- CreateTable
CREATE TABLE "Client" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "businessType" TEXT,
    "notes" TEXT
);

-- CreateTable
CREATE TABLE "Cluster" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "clientId" TEXT NOT NULL,
    CONSTRAINT "Cluster_clientId_fkey" FOREIGN KEY ("clientId") REFERENCES "Client" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Prompt" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "text" TEXT NOT NULL,
    "clusterId" TEXT NOT NULL,
    CONSTRAINT "Prompt_clusterId_fkey" FOREIGN KEY ("clusterId") REFERENCES "Cluster" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Run" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "promptId" TEXT NOT NULL,
    "date" DATETIME NOT NULL,
    "engine" TEXT NOT NULL,
    "brandMentioned" BOOLEAN NOT NULL,
    "brandOrder" INTEGER,
    "competitors" TEXT,
    "notes" TEXT,
    "visibilityScore" INTEGER NOT NULL,
    "accuracyScore" INTEGER NOT NULL,
    "competitiveScore" INTEGER NOT NULL,
    "suggestedAction" TEXT,
    CONSTRAINT "Run_promptId_fkey" FOREIGN KEY ("promptId") REFERENCES "Prompt" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
