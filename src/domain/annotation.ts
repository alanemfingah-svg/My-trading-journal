export const ANNOTATION_FORMAT = "prompt-08-annotation-1";

export const annotationTools = ["freehand", "line", "hline", "vline", "arrow", "rect", "ellipse", "text", "marker", "highlight"] as const;
export type AnnotationTool = (typeof annotationTools)[number];

export type Mark = {
  readonly id: string;
  readonly type: AnnotationTool;
  readonly x: number;
  readonly y: number;
  readonly x2: number;
  readonly y2: number;
  readonly points?: readonly [number, number][];
  readonly color: string;
  readonly strokeWidth: number;
  readonly opacity: number;
  readonly text?: string;
  readonly label?: string;
};

export type AnnotationDocument = {
  readonly format: typeof ANNOTATION_FORMAT;
  readonly attachmentId: string;
  readonly imageWidth: number;
  readonly imageHeight: number;
  readonly marks: readonly Mark[];
};

export function emptyAnnotation(attachmentId: string, imageWidth: number, imageHeight: number): AnnotationDocument {
  return { format: ANNOTATION_FORMAT, attachmentId, imageWidth, imageHeight, marks: [] };
}

function clamp(value: number): number {
  if (value < 0) return 0;
  if (value > 1) return 1;
  return value;
}

export function createMark(input: Omit<Mark, "x" | "y" | "x2" | "y2"> & { x: number; y: number; x2: number; y2: number }): Mark {
  return {
    ...input,
    x: clamp(input.x),
    y: clamp(input.y),
    x2: clamp(input.x2),
    y2: clamp(input.y2),
    points: input.points?.map(([x, y]) => [clamp(x), clamp(y)] as [number, number]),
  };
}

export function annotationHistory(start: AnnotationDocument) {
  let current = start;
  const undoStack: AnnotationDocument[] = [];
  const redoStack: AnnotationDocument[] = [];
  function replace(next: AnnotationDocument) {
    undoStack.push(current);
    current = next;
    redoStack.length = 0;
  }
  return {
    current: () => current,
    add(mark: Mark) {
      replace({ ...current, marks: [...current.marks, mark] });
    },
    move(id: string, x: number, y: number) {
      replace({
        ...current,
        marks: current.marks.map((mark) => (mark.id === id ? { ...mark, x: clamp(x), y: clamp(y) } : mark)),
      });
    },
    resize(id: string, x2: number, y2: number) {
      replace({
        ...current,
        marks: current.marks.map((mark) => (mark.id === id ? { ...mark, x2: clamp(x2), y2: clamp(y2) } : mark)),
      });
    },
    remove(id: string) {
      replace({ ...current, marks: current.marks.filter((mark) => mark.id !== id) });
    },
    undo() {
      const previous = undoStack.pop();
      if (!previous) return false;
      redoStack.push(current);
      current = previous;
      return true;
    },
    redo() {
      const next = redoStack.pop();
      if (!next) return false;
      undoStack.push(current);
      current = next;
      return true;
    },
    reset() {
      replace({ ...current, marks: [] });
    },
  };
}

export function parseAnnotation(json: string, attachmentId: string): AnnotationDocument {
  const parsed = JSON.parse(json) as AnnotationDocument;
  if (parsed.format !== ANNOTATION_FORMAT || parsed.attachmentId !== attachmentId) {
    throw new Error("The annotation document does not belong to this image.");
  }
  return parsed;
}

export function zoomScale(current: number, direction: "in" | "out"): number {
  const next = direction === "in" ? current * 1.25 : current / 1.25;
  return Math.min(4, Math.max(1, Number(next.toFixed(2))));
}
