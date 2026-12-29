import { useUploadImage } from "./use-upload-image";
import type { DraftImage } from "@/components/products/types";

/** Uploads new files and returns storage IDs in display order */
export function useSaveImages() {
	const upload = useUploadImage();
	return (images: DraftImage[]) =>
		Promise.all(images.map((i) => ("id" in i ? i.id : upload(i.file))));
}
