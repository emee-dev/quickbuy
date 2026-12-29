import type { Id } from "@/convex/_generated/dataModel";
import type {
	CategoryColor,
	CategorySize,
} from "@/components/categories/types";

export const CURRENCIES = ["USD", "NGN"] as const;
export type Currency = (typeof CURRENCIES)[number];
export interface ProductSize {
	value: CategorySize;
	inStock: boolean;
}
export type ProductSpec =
	| { type: "group"; id: string; label: string }
	| { label: string; value: string; groupId?: string };

export interface ProductFields {
	name: string;
	slug: string;
	categoryIds: Id<"categories">[];
	price: number;
	currency: Currency;
	discount?: string; // e.g. "25%"
	summary: string;
	description: string[];
	colors: CategoryColor[];
	sizes: ProductSize[];
	specs: ProductSpec[];
}
export interface ProductImage {
	id: Id<"_storage">;
	url: string;
}
export interface Product extends ProductFields {
	id: Id<"products">;
	rating: number;
	reviews: number;
	images: ProductImage[];
}
/** Order matters: the first image is the cover */
export type DraftImage = { key: string; url: string } & (
	| { id: Id<"_storage"> }
	| { file: File }
);
export type ProductValues = ProductFields & { images: DraftImage[] };
