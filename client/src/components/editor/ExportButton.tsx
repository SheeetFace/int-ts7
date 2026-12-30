import { Download } from "lucide-react";
import { useParams } from "react-router";
import { toast } from "sonner";
import { useBoardsStore } from "../../stores/boardsStore";
import { useViewStore } from "../../stores/viewStore";
import { exportBoardJpeg } from "../../lib/exportJpeg";
import { Button } from "../ui/button";

export function ExportButton() {
  const { boardId } = useParams();
  const name = useBoardsStore((s) => s.boards.find((b) => b.id === boardId)?.name ?? "board");
  const layer = useViewStore((s) => s.layer);

  const onClick = () => {
    if (exportBoardJpeg(layer, name)) toast.success("Exported as JPEG");
    else toast("Nothing to export yet");
  };

  return (
    <Button size="icon" variant="ghost" className="shrink-0" title="Export as JPEG" onClick={onClick}>
      <Download />
    </Button>
  );
}