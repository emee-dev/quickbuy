import { ConvexError, v } from "convex/values";
import { mutation, query, type QueryCtx } from "./_generated/server";
import type { Id } from "./_generated/dataModel";

// TODO: add your admin auth check to every mutation here.
export const categoryFields = {
	name: v.string(),
	subtitle: v.string(),
	description: v.string(),
	slug: v.string(),
	dimension: v.union(
		v.literal("600x900"),
		v.literal("600x600"),
		v.literal("600x400"),
		v.literal("600x750"),
	),
	shade: v.number(),
	badge: v.union(
		v.literal("popular"),
		v.literal("new"),
		v.literal("hot"),
		v.null(),
	),
	sizes: v.array(v.union(v.number(), v.string())),
	colors: v.array(v.object({ name: v.string(), hex: v.string() })),
};

async function slugTaken(
	ctx: QueryCtx,
	slug: string,
	excludeId?: Id<"categories">,
) {
	const found = await ctx.db
		.query("categories")
		.withIndex("by_slug", (q) => q.eq("slug", slug))
		.first();
	return found !== null && found._id !== excludeId;
}

export const isSlugTaken = query({
	args: { slug: v.string(), excludeId: v.optional(v.id("categories")) },
	handler: (ctx, { slug, excludeId }) => slugTaken(ctx, slug, excludeId),
});

export const get = query({
	args: { id: v.id("categories") },
	handler: async (ctx, { id }) => {
		const doc = await ctx.db.get(id);
		if (!doc) return null;
		const { _id, _creationTime, ...rest } = doc;

		return {
			...rest,
			id: _id,
			imageUrl: (await ctx.storage.getUrl(doc.imageId)) ?? "",
		};
	},
});

export const generateUploadUrl = mutation({
	args: {},
	handler: (ctx) => ctx.storage.generateUploadUrl(),
});

export const create = mutation({
	args: { ...categoryFields, imageId: v.id("_storage") },
	handler: async (ctx, args) => {
		if (await slugTaken(ctx, args.slug))
			throw new ConvexError("That slug is taken.");
		return ctx.db.insert("categories", args);
	},
});

export const update = mutation({
	args: {
		id: v.id("categories"),
		...categoryFields,
		imageId: v.optional(v.id("_storage")),
	},
	handler: async (ctx, { id, imageId, ...fields }) => {
		const current = await ctx.db.get(id);
		if (!current) throw new ConvexError("Category not found.");
		if (await slugTaken(ctx, fields.slug, id))
			throw new ConvexError("That slug is taken.");
		await ctx.db.patch(id, { ...fields, ...(imageId && { imageId }) });
		if (imageId) await ctx.storage.delete(current.imageId);
	},
});
