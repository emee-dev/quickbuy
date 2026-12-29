"use client";
import { CategoryForm } from "@/components/categories/category-form";
import { CategoryShell } from "@/components/categories/shell";
import { api } from "@/convex/_generated/api";
import { useUploadImage } from "@/hooks/use-upload-image";
import { useMutation } from "convex/react";

const Page = () => {
	return <CreateCategory />;
};

function CreateCategory() {
	const create = useMutation(api.categories.create);
	const upload = useUploadImage();
	return (
		<CategoryShell title="New category">
			<CategoryForm
				submitLabel="Create category"
				onSubmit={async ({ blob, ...fields }) => {
					if (!blob) throw new Error("Image required");
					await create({
						...fields,
						imageId: await upload(blob),
					});

					// onCreated?.(id);
				}}
			/>
		</CategoryShell>
	);
}

export default Page;
