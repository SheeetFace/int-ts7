import type { Board } from "../../types/canvas";
import { Button } from "../ui/button";
import { BoardCard } from "./BoardCard";
import { BoardsEmptyState } from "./BoardsEmptyState";

interface Props {
    boards: Board[];
    loading: boolean;
    error: boolean;
    query: string;
    onRetry: () => void;
    onClearQuery: () => void;
    onCreate: (name: string) => void;
    onOpen: (id: string) => void;
    onRename: (board: Board) => void;
    onDelete: (board: Board) => void;
}

export function BoardsGrid({
    boards,
    loading,
    error,
    query,
    onRetry,
    onClearQuery,
    onCreate,
    onOpen,
    onRename,
    onDelete,
}: Props) {
    if (loading) {
        return (
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {[0, 1, 2].map((i) => (
                    <div key={i} className="h-36 animate-pulse rounded-none rounded-tr-2xl rounded-bl-2xl border border-border bg-card/50" />
                ))}
            </div>
        );
    }

    if (error) {
        return (
            <div className="relative mt-6 flex flex-col items-center gap-2 rounded-none rounded-tl-2xl rounded-br-2xl border border-dashed border-border bg-card/20 pt-20 pb-24 text-center">
                <p className="text-sm text-muted-foreground">Couldn't reach the server.</p>
                <Button
                    variant="outline"
                    onClick={onRetry}
                    className="absolute bottom-0 left-1/2 -translate-x-1/2 rounded-t-md rounded-b-none border-b-0 px-5"
                >
                    Retry
                </Button>
            </div>
        );
    }

    if (boards.length === 0) {
        return <BoardsEmptyState query={query} onClear={onClearQuery} onCreate={onCreate} />;
    }

    return (
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {boards.map((board) => (
                <BoardCard
                    key={board.id}
                    board={board}
                    onOpen={() => onOpen(board.id)}
                    onRename={() => onRename(board)}
                    onDelete={() => onDelete(board)}
                />
            ))}
        </div>
    );
}
