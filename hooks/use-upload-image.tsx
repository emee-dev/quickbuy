import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";

export function useUploadImage() {
	const generateUploadUrl = useMutation(api.categories.generateUploadUrl);
	return async (blob: Blob): Promise<Id<"_storage">> => {
		const res = await fetch(await generateUploadUrl(), {
			method: "POST",
			headers: { "Content-Type": blob.type },
			body: blob,
		});
		if (!res.ok) throw new Error("Image upload failed");
		return (await res.json()).storageId;
	};
}
