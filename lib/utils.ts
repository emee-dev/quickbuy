export { cn } from "cn";

import type { Dimension } from "@/components/categories/types";
export const parseSize = (d: Dimension) =>
	d.split("x").map(Number) as [number, number];

export function getInitials(names: string) {
	const segments = names.split(" ");
	const firstWord = segments?.[0]?.slice?.(0, 1);
	const secondWord = segments?.[1]?.slice?.(0, 1);

	return `${firstWord?.toUpperCase?.()}${secondWord?.toUpperCase?.()}`;
}
