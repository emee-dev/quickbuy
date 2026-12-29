import type { Id } from "@/convex/_generated/dataModel";

export const DIMENSIONS = ["600x900", "600x600", "600x400", "600x750"] as const;
export const BADGES = ["popular", "new", "hot"] as const;
export type Dimension = (typeof DIMENSIONS)[number];
export type CategoryBadge = (typeof BADGES)[number];
export type HexColor = `#${string}`;
export type CategorySize = number | string;
export interface CategoryColor {
	name: string;
	hex: HexColor;
}

export interface CategoryFields {
	name: string;
	subtitle: string;
	description: string;
	slug: string;
	dimension: Dimension;
	shade: number;
	badge: CategoryBadge | null;
	sizes: CategorySize[];
	colors: CategoryColor[];
}
export interface Category extends CategoryFields {
	id: Id<"categories">;
	imageId: Id<"_storage">;
	imageUrl: string;
}
/** blob is null when the existing image is unchanged */
export type CategoryValues = CategoryFields & { blob: Blob | null };
