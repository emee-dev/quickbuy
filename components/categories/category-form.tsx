"use client";
import {
	useEffect,
	useState,
	type ChangeEvent,
	type FormEvent,
	type ReactNode,
} from "react";
import { useQuery } from "convex/react";
import { ImageUp } from "lucide-react";
import { api } from "@/convex/_generated/api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import {
	BADGES,
	DIMENSIONS,
	type Category,
	type CategoryBadge,
	type CategoryValues,
	type Dimension,
} from "./types";
import { CropDialog, loadImage } from "./crop-dialog";
import { PhysicalAttributes, type Attributes } from "./physical-attributes";
import { parseSize } from "@/lib/utils";

const slugify = (s: string) =>
	s
		.normalize("NFD")
		.replace(/[\u0300-\u036f]/g, "")
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/^-|-$/g, "");

function Field({
	id,
	label,
	error,
	hint,
	children,
}: {
	id: string;
	label: string;
	error?: string;
	hint?: string;
	children: ReactNode;
}) {
	return (
		<div className="space-y-2">
			<Label htmlFor={id}>{label}</Label>
			{children}
			{(error || hint) && (
				<p
					className={`text-xs ${error ? "text-destructive" : "text-muted-foreground"}`}
				>
					{error || hint}
				</p>
			)}
		</div>
	);
}

export function CategoryForm({
	category,
	submitLabel,
	onSubmit,
}: {
	category?: Category;
	submitLabel: string;
	onSubmit: (values: CategoryValues) => Promise<void>;
}) {
	const [form, setForm] = useState(() => ({
		name: category?.name ?? "",
		subtitle: category?.subtitle ?? "",
		description: category?.description ?? "",
		slug: category?.slug ?? "",
		dimension: (category?.dimension ?? "600x600") as Dimension,
		shade: category?.shade ?? 20,
		badge: (category?.badge ?? "none") as CategoryBadge | "none",
	}));
	const [attributes, setAttributes] = useState<Attributes>(() => ({
		hasSizes: Boolean(category?.sizes.length),
		sizes: category?.sizes ?? [],
		hasColors: Boolean(category?.colors.length),
		colors: (category?.colors ?? []).map((c, i) => ({
			...c,
			key: `c${i}`,
		})),
	}));
	// An existing image stays a URL; only a newly cropped one has a blob
	const [image, setImage] = useState(
		category
			? {
					url: category.imageUrl,
					blob: null as Blob | null,
					dimension: category.dimension,
				}
			: null,
	);
	const [source, setSource] = useState<string | null>(null);
	const [imageError, setImageError] = useState("");
	const [slugEdited, setSlugEdited] = useState(Boolean(category));
	const [tried, setTried] = useState(false);
	const [saving, setSaving] = useState(false);
	const [saved, setSaved] = useState(false);
	const [message, setMessage] = useState("");

	const set = <K extends keyof typeof form>(
		key: K,
		value: (typeof form)[K],
	) => setForm((f) => ({ ...f, [key]: value }));
	const [width, height] = parseSize(form.dimension);
	const slug = slugify(form.slug);
	const slugResult = useQuery(
		api.categories.isSlugTaken,
		slug ? { slug, excludeId: category?.id } : "skip",
	);
	const checking = Boolean(slug) && slugResult === undefined;
	// After creating, the query sees our own new slug, so ignore it
	const created = saved && !category;
	const taken = slugResult === true && !saving && !created;

	useEffect(
		() => () => {
			if (source) URL.revokeObjectURL(source);
		},
		[source],
	);
	useEffect(
		() => () => {
			if (image?.blob) URL.revokeObjectURL(image.url);
		},
		[image],
	);

	const { hasSizes, sizes, hasColors, colors } = attributes;
	const names = colors.map((c) => c.name.trim().toLowerCase());
	const errors = {
		name: form.name.trim() ? "" : "Enter a name.",
		slug: !slug
			? "Enter a slug."
			: taken
				? "That slug is taken. Choose another."
				: "",
		image:
			image?.dimension === form.dimension
				? ""
				: `Add a ${width} × ${height} image.`,
		sizes:
			hasSizes && !sizes.length
				? "Add at least one size, or turn sizes off."
				: "",
		colors: !hasColors
			? ""
			: !colors.length ||
					colors.some((c) => !c.name.trim() || !c.hex)
				? "Add colors with both a name and a picked color."
				: new Set(names).size !== names.length
					? "Color names must be different."
					: "",
	};
	const show = (key: keyof typeof errors) => (tried ? errors[key] : "");

	async function pickFile(e: ChangeEvent<HTMLInputElement>) {
		const file = e.target.files?.[0];
		e.target.value = "";
		if (!file) return;
		setImageError("");
		if (
			!["image/jpeg", "image/png", "image/webp"].includes(
				file.type,
			) ||
			file.size > 5e6
		)
			return setImageError("Choose a JPG, PNG or WebP under 5 MB.");
		const url = URL.createObjectURL(file);
		try {
			const img = await loadImage(url);
			if (img.naturalWidth >= width && img.naturalHeight >= height)
				return setSource(url);
			setImageError(
				`Image is ${img.naturalWidth} × ${img.naturalHeight}. It must be at least ${width} × ${height}.`,
			);
		} catch {
			setImageError("That file couldn’t be read as an image.");
		}
		URL.revokeObjectURL(url);
	}

	async function submit(e: FormEvent<HTMLFormElement>) {
		e.preventDefault();
		setTried(true);
		setMessage("");
		if (!image || checking || Object.values(errors).some(Boolean))
			return setMessage("Fix the highlighted fields.");
		setSaving(true);
		try {
			await onSubmit({
				...form,
				name: form.name.trim(),
				slug,
				badge: form.badge === "none" ? null : form.badge,
				sizes: hasSizes ? sizes : [],
				colors: hasColors
					? colors.flatMap((c) =>
							c.hex
								? [
										{
											name: c.name.trim(),
											hex: c.hex,
										},
									]
								: [],
						)
					: [],
				blob: image.blob,
			});
			setSaved(true);
			setMessage("Category saved.");
		} catch {
			setMessage("The category couldn’t be saved. Try again.");
		} finally {
			setSaving(false);
		}
	}

	const imageMessage = imageError || show("image");

	return (
		<form
			onSubmit={submit}
			noValidate
			className="mx-auto grid max-w-5xl gap-6 px-5 pb-8 sm:px-10 lg:grid-cols-[minmax(0,1fr)_280px]"
		>
			{/* Mobile: preview, fields, button. Desktop: fields left, preview and button right. */}
			<div className="contents lg:sticky lg:top-6 lg:col-start-2 lg:row-start-1 lg:flex lg:flex-col lg:gap-3 lg:self-start">
				<div className="mx-auto w-full max-w-xs space-y-2 lg:max-w-none">
					<label
						className="relative block cursor-pointer overflow-hidden rounded-lg bg-neutral-200 focus-within:ring-2 focus-within:ring-neutral-900 focus-within:ring-offset-2"
						style={{
							aspectRatio: `${width} / ${height}`,
						}}
					>
						<input
							type="file"
							accept="image/jpeg,image/png,image/webp"
							aria-label={
								image
									? "Replace image"
									: "Upload image"
							}
							onChange={pickFile}
							className="sr-only"
						/>
						{image && (
							<img
								src={image.url}
								alt=""
								className="absolute inset-0 size-full object-cover"
							/>
						)}
						<span
							className="absolute inset-0 bg-black"
							style={{ opacity: form.shade / 100 }}
						/>
						{form.badge !== "none" && (
							<Badge
								variant="secondary"
								className="absolute left-3 top-3 capitalize"
							>
								{form.badge}
							</Badge>
						)}
						<span className="absolute right-3 top-3 flex items-center gap-1 rounded-md bg-white px-2 py-1 text-xs font-medium text-neutral-900">
							<ImageUp size={14} />{" "}
							{image ? "Replace" : "Upload"}
						</span>
						<span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 p-4 text-white">
							<span className="block text-xl font-bold">
								{form.name || "Category name"}
							</span>
							<span className="block text-sm">
								{form.subtitle}
							</span>
						</span>
					</label>
					<p
						className={`text-xs ${imageMessage ? "text-destructive" : "text-muted-foreground"}`}
					>
						{imageMessage ||
							`Click the preview to choose an image. At least ${width} × ${height} px, up to 5 MB.`}
					</p>
				</div>
				<div className="order-last space-y-2">
					<Button
						type="submit"
						className="w-full"
						disabled={
							saving || checking || taken || created
						}
					>
						{saving ? "Saving…" : submitLabel}
					</Button>
					<p
						role="status"
						className="text-sm text-muted-foreground"
					>
						{message}
					</p>
				</div>
			</div>

			<div className="space-y-6 lg:col-start-1 lg:row-start-1">
				<Card>
					<CardHeader>
						<CardTitle>Details</CardTitle>
					</CardHeader>
					<CardContent className="space-y-5">
						<Field
							id="name"
							label="Name"
							error={show("name")}
						>
							<Input
								id="name"
								value={form.name}
								onChange={(e) => {
									const name =
										e.target.value;
									setForm((f) => ({
										...f,
										name,
										slug: slugEdited
											? f.slug
											: slugify(
													name,
												),
									}));
								}}
							/>
						</Field>
						<Field
							id="slug"
							label="Slug"
							error={
								taken
									? errors.slug
									: show("slug")
							}
							hint={
								!slug
									? "Filled from the name"
									: checking
										? "Checking availability…"
										: created
											? `/${slug}`
											: `/${slug} is available`
							}
						>
							<Input
								id="slug"
								value={form.slug}
								aria-invalid={taken}
								onBlur={() => set("slug", slug)}
								onChange={(e) => {
									setSlugEdited(true);
									set(
										"slug",
										e.target.value,
									);
								}}
							/>
						</Field>
						<Field id="subtitle" label="Subtitle">
							<Input
								id="subtitle"
								value={form.subtitle}
								onChange={(e) =>
									set(
										"subtitle",
										e.target.value,
									)
								}
							/>
						</Field>
						<Field id="description" label="Description">
							<Textarea
								id="description"
								rows={4}
								value={form.description}
								onChange={(e) =>
									set(
										"description",
										e.target.value,
									)
								}
							/>
						</Field>
						<div className="grid gap-5 sm:grid-cols-2">
							<Field
								id="dimension"
								label="Image dimension"
							>
								<Select
									value={form.dimension}
									onValueChange={(v) => {
										if (v)
											set(
												"dimension",
												v as Dimension,
											);
										setImageError("");
									}}
								>
									<SelectTrigger
										id="dimension"
										className="w-full"
									>
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										{DIMENSIONS.map(
											(d) => (
												<SelectItem
													key={
														d
													}
													value={
														d
													}
												>
													{
														d
													}
												</SelectItem>
											),
										)}
									</SelectContent>
								</Select>
							</Field>
							<Field id="badge" label="Badge">
								<Select
									value={form.badge}
									onValueChange={(v) => {
										if (v)
											set(
												"badge",
												v as
													| CategoryBadge
													| "none",
											);
									}}
								>
									<SelectTrigger
										id="badge"
										className="w-full capitalize"
									>
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										{[
											"none",
											...BADGES,
										].map((b) => (
											<SelectItem
												key={b}
												value={
													b
												}
												className="capitalize"
											>
												{b}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</Field>
						</div>
						<Field
							id="shade"
							label={`Shade: ${form.shade}%`}
							hint="Darkens the image in the preview"
						>
							<Slider
								id="shade"
								aria-label="Shade"
								min={0}
								max={80}
								step={1}
								value={[form.shade]}
								onValueChange={(v) =>
									set(
										"shade",
										Array.isArray(v)
											? v[0]
											: (v as number),
									)
								}
							/>
						</Field>
					</CardContent>
				</Card>
				<PhysicalAttributes
					value={attributes}
					onChange={setAttributes}
					sizesError={show("sizes")}
					colorsError={show("colors")}
				/>
			</div>

			{source && (
				<CropDialog
					src={source}
					dimension={form.dimension}
					onCancel={() => setSource(null)}
					onDone={(blob) => {
						setImage({
							blob,
							url: URL.createObjectURL(blob),
							dimension: form.dimension,
						});
						setSource(null);
					}}
				/>
			)}
		</form>
	);
}
