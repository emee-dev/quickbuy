"use client";
import { useState } from "react";
import Cropper, { type Area, type Point } from "react-easy-crop";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { Slider } from "@/components/ui/slider";
import type { Dimension } from "./types";
import { parseSize } from "@/lib/utils";

export const loadImage = (src: string) =>
	new Promise<HTMLImageElement>((resolve, reject) => {
		const img = new Image();
		img.onload = () => resolve(img);
		img.onerror = reject;
		img.src = src;
	});

export function CropDialog({
	src,
	dimension,
	onCancel,
	onDone,
}: {
	src: string;
	dimension: Dimension;
	onCancel: () => void;
	onDone: (blob: Blob) => void;
}) {
	const [width, height] = parseSize(dimension);
	const [crop, setCrop] = useState<Point>({ x: 0, y: 0 });
	const [zoom, setZoom] = useState(1);
	const [area, setArea] = useState<Area | null>(null);
	const [error, setError] = useState("");
	const tooSmall =
		area !== null &&
		(area.width < width - 1 || area.height < height - 1);

	async function apply() {
		if (!area) return;
		try {
			const img = await loadImage(src);
			const canvas = Object.assign(
				document.createElement("canvas"),
				{ width, height },
			);
			const ctx = canvas.getContext("2d");
			if (!ctx) throw new Error("Canvas unavailable");
			ctx.fillStyle = "#fff";
			ctx.fillRect(0, 0, width, height);
			ctx.drawImage(
				img,
				area.x,
				area.y,
				area.width,
				area.height,
				0,
				0,
				width,
				height,
			);
			canvas.toBlob(
				(b) =>
					b
						? onDone(b)
						: setError(
								"The image couldn’t be cropped.",
							),
				"image/jpeg",
				0.9,
			);
		} catch {
			setError("The image couldn’t be cropped.");
		}
	}

	return (
		<Dialog
			open
			onOpenChange={(open) => {
				if (!open) onCancel();
			}}
		>
			<DialogContent className="sm:max-w-lg">
				<DialogHeader>
					<DialogTitle>
						Crop to {width} × {height}
					</DialogTitle>
				</DialogHeader>
				<div className="relative h-[50vh] bg-neutral-900">
					<Cropper
						image={src}
						crop={crop}
						zoom={zoom}
						aspect={width / height}
						onCropChange={setCrop}
						onZoomChange={setZoom}
						onCropComplete={(_, px) => setArea(px)}
					/>
				</div>
				<Slider
					aria-label="Zoom"
					min={1}
					max={3}
					step={0.01}
					value={[zoom]}
					onValueChange={(v) =>
						setZoom(
							Array.isArray(v)
								? v[0]
								: (v as number),
						)
					}
				/>
				{(tooSmall || error) && (
					<p className="text-xs text-destructive">
						{error ||
							"Zoom out. This crop is below the required resolution."}
					</p>
				)}
				<DialogFooter>
					<Button
						type="button"
						variant="outline"
						onClick={onCancel}
					>
						Cancel
					</Button>
					<Button
						type="button"
						disabled={!area || tooSmall}
						onClick={apply}
					>
						Use image
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
