import { useState } from "react";
import { useWindowDimensions, View } from "react-native";
import Svg, { Circle, Line, Path, Rect, Text as SvgText } from "react-native-svg";

import type { ChartData } from "../analytics/series";
import { SupportingText } from "../design-system/text";
import { useTheme } from "../design-system/theme";
import { barBoxes, chartSummary, donutArcs, linePoints, tooltipText } from "./layout";


export function ChartFigure(props: { title: string; data: ChartData; kind: "bar" | "line" | "donut"; onSelect?: (id: string) => void }) {
  const theme = useTheme();
  const screen = useWindowDimensions();
  const width = Math.max(280, Math.min(screen.width - 48, 560));
  const height = 180;
  const [selected, setSelected] = useState<string | null>(null);
  const points = props.data.series.flatMap((series) => series.points);
  const summary = chartSummary(props.title, points);
  if (props.data.status === "empty" || props.data.status === "unavailable" || props.data.status === "invalid" || points.length === 0) {
    return (
      <View accessibilityLabel={`${props.title}. ${props.data.message}`}>
        <SupportingText>{props.title}</SupportingText>
        <SupportingText>{props.data.message}</SupportingText>
      </View>
    );
  }
  const visible = props.kind === "line" ? points.slice(-16) : points.slice(0, 16);
  const chosen = visible.find((point) => point.id === selected) ?? null;
  function choose(id: string) {
    setSelected(id);
    props.onSelect?.(id);
  }
  return (
    <View accessibilityLabel={summary}>
      <SupportingText>{props.title}</SupportingText>
      <SupportingText>{props.data.message}</SupportingText>
      <Svg width={width} height={height} accessibilityElementsHidden>
        {props.kind === "bar" ? barBoxes(visible, width, height).map((box, index) => box.value === null || box.height === 0 ? null : (
          <Rect key={box.id} x={box.x} y={box.y} width={box.width} height={box.height} fill={[theme.color.positive, theme.color.negative, theme.color.info, theme.color.warning, theme.color.accent, theme.color.neutral][index % 6]} onPress={() => choose(box.id)} />
        )) : null}
        {props.kind === "line" ? (
          <>
            <Line x1={0} y1={height - 1} x2={width} y2={height - 1} stroke={theme.color.border} strokeWidth={1} />
            <Path
              d={linePoints(visible, width, height).map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`).join(" ")}
              stroke={theme.color.primary}
              strokeWidth={2}
              fill="none"
            />
            {linePoints(visible, width, height).map((point) => (
              <Circle key={point.id} cx={point.x} cy={point.y} r={8} fill={theme.color.accent} onPress={() => choose(point.id)} />
            ))}
          </>
        ) : null}
        {props.kind === "donut" ? donutArcs(visible).map((arc, index) => {
          const radius = 60;
          const start = arc.start * Math.PI * 2 - Math.PI / 2;
          const end = arc.end * Math.PI * 2 - Math.PI / 2;
          const large = arc.end - arc.start > 0.5 ? 1 : 0;
          const x1 = width / 2 + Math.cos(start) * radius;
          const y1 = height / 2 + Math.sin(start) * radius;
          const x2 = width / 2 + Math.cos(end) * radius;
          const y2 = height / 2 + Math.sin(end) * radius;
          return <Path key={arc.id} d={`M ${width / 2} ${height / 2} L ${x1} ${y1} A ${radius} ${radius} 0 ${large} 1 ${x2} ${y2} Z`} fill={[theme.color.positive, theme.color.negative, theme.color.info, theme.color.warning, theme.color.accent, theme.color.neutral][index % 6]} onPress={() => choose(arc.id)} />;
        }) : null}
        <SvgText x={4} y={14} fill={theme.color.textMuted} fontSize={11}>{visible[0]?.label ?? ""}</SvgText>
      </Svg>
      <SupportingText>{chosen ? tooltipText(chosen.label, chosen.value, props.data.unit, chosen.currency) : "Touch a bar, point, or slice to read its exact value."}</SupportingText>
      {points.length > visible.length ? <SupportingText>{`Showing ${visible.length} of ${points.length}. The screen reader summary includes every value.`}</SupportingText> : null}
      <SupportingText>{summary}</SupportingText>
    </View>
  );
}
