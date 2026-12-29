"use client";

import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { useUploadImage } from "@/hooks/use-upload-image";
import { CategoryForm } from "@/components/categories/category-form";
import { CategoryShell } from "@/components/categories/shell";
import { Category } from "@/components/categories/types";
import { use } from "react";

const Page = (props: PageProps<"/admin/e/category/[categoryId]">) => {
	const params = use(props.params);

	return <EditCategory id={params.categoryId} />;
};

function EditCategory({ id }: { id?: string }) {
	const category = useQuery(
		api.categories.get,
		id?.length ? { id: id as Id<"categories"> } : "skip",
	);
	const update = useMutation(api.categories.update);
	const upload = useUploadImage();
	return (
		<CategoryShell title="Edit category">
			{category === undefined ? (
				<p className="px-10 text-center">Loading…</p>
			) : category === null ? (
				<p className="px-10 text-center">Category not found.</p>
			) : (
				<CategoryForm
					key={id}
					category={category as Category}
					submitLabel="Save changes"
					onSubmit={async ({ blob, ...fields }) => {
						await update({
							id: id as Id<"categories">,
							...fields,
							imageId: blob
								? await upload(blob)
								: undefined,
						});
					}}
				/>
			)}
		</CategoryShell>
	);
}

export default Page;
