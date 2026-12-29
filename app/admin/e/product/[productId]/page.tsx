"use client";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { CategoryShell } from "@/components/categories/shell";
import type { Product } from "@/components/products/types";
import { ProductForm } from "@/components/products/product-form";
import { useSaveImages } from "@/hooks/use-save-images";
import { use } from "react";

const Page = (props: PageProps<"/admin/e/product/[productId]">) => {
	const params = use(props.params);

	return <EditProduct id={params.productId} />;
};

function EditProduct({ id }: { id: string }) {
	const product = useQuery(
		api.products.get,
		id?.length ? { id: id as Id<"products"> } : "skip",
	);
	const update = useMutation(api.products.update);
	const saveImages = useSaveImages();
	return (
		<CategoryShell title="Edit product">
			{!product ? (
				<p className="px-10 text-center">
					{product === null
						? "Product not found."
						: "Loading…"}
				</p>
			) : (
				<ProductForm
					key={id}
					product={product as Product}
					submitLabel="Save changes"
					onSubmit={async ({ images, ...fields }) => {
						await update({
							id: id as Id<"products">,
							...fields,
							images: await saveImages(images),
						});
					}}
				/>
			)}
		</CategoryShell>
	);
}

export default Page;
