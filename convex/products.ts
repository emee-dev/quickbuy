import { ConvexError, v } from "convex/values";
import { mutation, query, type QueryCtx } from "./_generated/server";
import type { Id } from "./_generated/dataModel";

// TODO: add your admin auth check to create and update.
export const productFields = {
	name: v.string(),
	slug: v.string(),
	categoryIds: v.array(v.id("categories")),
	price: v.number(),
	currency: v.union(v.literal("USD"), v.literal("NGN")),
	discount: v.optional(v.string()),
	summary: v.string(),
	description: v.array(v.string()),
	colors: v.array(v.object({ name: v.string(), hex: v.string() })),
	sizes: v.array(
		v.object({
			value: v.union(v.number(), v.string()),
			inStock: v.boolean(),
		}),
	),
	specs: v.array(
		v.union(
			v.object({
				type: v.literal("group"),
				id: v.string(),
				label: v.string(),
			}),
			v.object({
				label: v.string(),
				value: v.string(),
				groupId: v.optional(v.string()),
			}),
		),
	),
	images: v.array(v.id("_storage")),
};

async function slugTaken(
	ctx: QueryCtx,
	slug: string,
	excludeId?: Id<"products">,
) {
	const found = await ctx.db
		.query("products")
		.withIndex("by_slug", (q) => q.eq("slug", slug))
		.first();
	return found !== null && found._id !== excludeId;
}

export const isSlugTaken = query({
	args: { slug: v.string(), excludeId: v.optional(v.id("products")) },
	handler: (ctx, { slug, excludeId }) => slugTaken(ctx, slug, excludeId),
});

export const categoryOptions = query({
	args: {},
	handler: async (ctx) =>
		(await ctx.db.query("categories").collect()).map(
			({ _id, name, colors, sizes }) => ({
				id: _id,
				name,
				colors,
				sizes,
			}),
		),
});

export const get = query({
	args: { id: v.id("products") },
	handler: async (ctx, { id }) => {
		const doc = await ctx.db.get(id);
		if (!doc) return null;
		const { _id, _creationTime, images, ...rest } = doc;
		return {
			...rest,
			id: _id,
			images: await Promise.all(
				images.map(async (s) => ({
					id: s,
					url: (await ctx.storage.getUrl(s)) ?? "",
				})),
			),
		};
	},
});

export const create = mutation({
	args: productFields,
	handler: async (ctx, args) => {
		if (args.price <= 0)
			throw new ConvexError("Price must be above 0.");
		if (await slugTaken(ctx, args.slug))
			throw new ConvexError("That slug is taken.");
		// Placeholders until ratings and reviews are computed
		return ctx.db.insert("products", {
			...args,
			rating: 0,
			reviews: 0,
		});
	},
});

export const update = mutation({
	args: { id: v.id("products"), ...productFields },
	handler: async (ctx, { id, discount, ...fields }) => {
		const current = await ctx.db.get(id);
		if (!current) throw new ConvexError("Product not found.");
		if (fields.price <= 0)
			throw new ConvexError("Price must be above 0.");
		if (await slugTaken(ctx, fields.slug, id))
			throw new ConvexError("That slug is taken.");
		// Passing undefined removes a cleared discount
		await ctx.db.patch(id, { ...fields, discount });
		for (const old of current.images)
			if (!fields.images.includes(old))
				await ctx.storage.delete(old);
	},
});
