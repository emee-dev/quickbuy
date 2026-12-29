"use client";
import { CategoryShell } from "@/components/categories/shell";
import { ProductForm } from "@/components/products/product-form";
import { api } from "@/convex/_generated/api";
import { useSaveImages } from "@/hooks/use-save-images";
import { useMutation } from "convex/react";

const Page = () => {
	return <CreateProduct />;
};

function CreateProduct() {
	const create = useMutation(api.products.create);
	const saveImages = useSaveImages();
	return (
		<CategoryShell title="New product">
			<ProductForm
				submitLabel="Create product"
				onSubmit={async ({ images, ...fields }) => {
					const id = await create({
						...fields,
						images: await saveImages(images),
					});
					// onCreated?.(id);
				}}
			/>
		</CategoryShell>
	);
}

export default Page;
