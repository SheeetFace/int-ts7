-- CreateTable
CREATE TABLE "undo_stacks" (
    "boardId" TEXT NOT NULL,
    "clientId" TEXT NOT NULL,
    "undo" JSONB NOT NULL,
    "redo" JSONB NOT NULL,

    CONSTRAINT "undo_stacks_pkey" PRIMARY KEY ("boardId","clientId")
);
