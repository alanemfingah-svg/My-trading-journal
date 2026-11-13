export type LayoutPoint = {
  readonly id: string;
  readonly label: string;
  readonly value: string | null;
};

export type BarBox = {
  readonly id: string;
  readonly label: string;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly value: string | null;
};

export function barBoxes(points: readonly LayoutPoint[], width: number, height: number): BarBox[] {
  const numbers = points.map((point) => (point.value === null ? null : Number(point.value)));
  const finite = numbers.filter((value): value is number => value !== null && Number.isFinite(value));
  const min = Math.min(0, ...finite, 0);
  const max = Math.max(0, ...finite, 0);
  const span = max - min || 1;
  const slot = points.length === 0 ? width : width / points.length;
  const baseline = ((max - 0) / span) * height;
  return points.map((point, index) => {
    const numeric = numbers[index] ?? null;
    const magnitude = numeric === null || !Number.isFinite(numeric) ? 0 : Math.abs(numeric);
    const bar = (magnitude / span) * height;
    const above = numeric !== null && numeric >= 0;
    return {
      id: point.id,
      label: point.label,
      x: index * slot + slot * 0.15,
      y: above ? baseline - bar : baseline,
      width: Math.max(slot * 0.7, 1),
      height: bar,
      value: point.value,
    };
  });
}

export function linePoints(points: readonly LayoutPoint[], width: number, height: number): { id: string; x: number; y: number; value: string }[] {
  const drawn = points.filter((point): point is LayoutPoint & { value: string } => point.value !== null && Number.isFinite(Number(point.value)));
  if (drawn.length === 0) return [];
  const values = drawn.map((point) => Number(point.value));
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  return drawn.map((point, index) => ({
    id: point.id,
    x: drawn.length === 1 ? width / 2 : (index / (drawn.length - 1)) * width,
    y: height - ((Number(point.value) - min) / span) * height,
    value: point.value,
  }));
}

export function donutArcs(points: readonly LayoutPoint[]): { id: string; label: string; start: number; end: number; value: string }[] {
  const usable = points.filter((point) => point.value !== null && Number(point.value) > 0);
  const total = usable.reduce((sum, point) => sum + Number(point.value), 0);
  if (total <= 0) return [];
  let cursor = 0;
  return usable.map((point) => {
    const share = Number(point.value) / total;
    const start = cursor;
    cursor += share;
    return { id: point.id, label: point.label, start, end: cursor, value: point.value ?? "0" };
  });
}

export function tooltipText(label: string, value: string | null, unit: string, currency: string | null): string {
  const shown = value === null ? "absent" : value;
  const money = currency ? ` ${currency}` : "";
  return `${label}: ${shown}${money} (${unit})`;
}

export function chartSummary(title: string, points: readonly { label: string; value: string | null }[]): string {
  if (points.length === 0) return `${title}. No values.`;
  return `${title}. ${points.map((point) => `${point.label} ${point.value ?? "absent"}`).join(". ")}.`;
}
