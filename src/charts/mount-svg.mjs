import { createRequire } from "node:module";

const elements = createRequire(import.meta.url)("react-native-svg/lib/commonjs/elements.web.js");

export default elements.Svg;
export const Circle = elements.Circle;
export const Line = elements.Line;
export const Path = elements.Path;
export const Rect = elements.Rect;
export const Text = elements.Text;
