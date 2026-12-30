import type Konva from "konva";
import { CANVAS_BG } from "./constants";

const EXPORT_CONFIG = {
    PADDING_PX: 40,
    JPEG_QUALITY: 0.92,
    BASE_PIXEL_RATIO: 2,
    MAX_PIXEL_RATIO: 4,
    DEFAULT_FILENAME: "board",
} as const;

export function exportBoardJpeg(layer: Konva.Layer | null, rawFileName: string): boolean {
    const stage = layer?.getStage();
    if (!layer || !stage) return false;

    const contentBounds = layer.getClientRect({ skipTransform: true });
    if (!contentBounds || contentBounds.width === 0 || contentBounds.height === 0) {
        return false;
    }

    const currentScale = stage.scaleX();
    const padding = EXPORT_CONFIG.PADDING_PX;

    const captureArea = {
        x: (contentBounds.x - padding) * currentScale + stage.x(),
        y: (contentBounds.y - padding) * currentScale + stage.y(),
        width: (contentBounds.width + padding * 2) * currentScale,
        height: (contentBounds.height + padding * 2) * currentScale,
    };

    const transformer = layer.findOne("Transformer");
    transformer?.hide();

    const transparentPngUrl = stage.toDataURL({
        ...captureArea,
        pixelRatio: Math.min(
            EXPORT_CONFIG.BASE_PIXEL_RATIO / currentScale,
            EXPORT_CONFIG.MAX_PIXEL_RATIO
        ),
    });

    transformer?.show();

    const safeFileName = sanitizeFileName(rawFileName);
    convertPngToJpegAndDownload(transparentPngUrl, safeFileName);

    return true;
}

function sanitizeFileName(name: string): string {
    return name.replace(/[^\w\- ]+/g, "").trim() || EXPORT_CONFIG.DEFAULT_FILENAME;
}

function convertPngToJpegAndDownload(pngDataUrl: string, fileName: string): void {
    const image = new Image();

    image.onload = () => {
        const canvas = document.createElement("canvas");
        canvas.width = image.width;
        canvas.height = image.height;

        const context = canvas.getContext("2d");
        if (!context) return;

        context.fillStyle = CANVAS_BG;
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.drawImage(image, 0, 0);

        const downloadLink = document.createElement("a");
        downloadLink.href = canvas.toDataURL("image/jpeg", EXPORT_CONFIG.JPEG_QUALITY);
        downloadLink.download = `${fileName}.jpg`;
        downloadLink.click();
    };

    image.src = pngDataUrl;
}
