import type { Href } from "expo-router";

import { pathForDestination } from "./destinations";

export function hrefForDestination(id: string): Href {
  return pathForDestination(id) as Href;
}
