import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { categoryFields } from "./categories";
import { productFields } from "./products";

export default defineSchema({
	categories: defineTable({
		...categoryFields,
		imageId: v.id("_storage"),
	}).index("by_slug", ["slug"]),
	products: defineTable({
		...productFields,
		rating: v.number(),
		reviews: v.number(),
	}).index("by_slug", ["slug"]),
});
