"use client";
import {
	useEffect,
	useRef,
	useState,
	type ChangeEvent,
	type FormEvent,
	type ReactNode,
} from "react";
import { useQuery } from "convex/react";
import { ImagePlus, X } from "lucide-react";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { CategoryColor, CategorySize } from "@/components/categories/types";
import {
	CURRENCIES,
	type Currency,
	type DraftImage,
	type Product,
	type ProductSize,
	type ProductValues,
} from "@/components/products/types";
import { SpecsEditor, toGroups, toSpecs } from "@/components/products/spec-editor";

const slugify = (s: string) =>
	s
		.normalize("NFD")
		.replace(/[\u0300-\u036f]/g, "")
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/^-|-$/g, "");

const Section = ({
	title,
	children,
}: {
	title: string;
	children: ReactNode;
}) => (
	<Card>
		<CardHeader>
			<CardTitle>{title}</CardTitle>
		</CardHeader>
		<CardContent className="space-y-5">{children}</CardContent>
	</Card>
);
const Field = ({ label, children }: { label: string; children: ReactNode }) => (
	<Label className="flex flex-col items-stretch gap-2">
		{label}
		{children}
	</Label>
);
const Chip = ({
	on,
	onClick,
	children,
}: {
	on: boolean;
	onClick: () => void;
	children: ReactNode;
}) => (
	<Button
		type="button"
		size="sm"
		variant={on ? "default" : "outline"}
		aria-pressed={on}
		onClick={onClick}
	>
		{children}
	</Button>
);

export function ProductForm({
	product,
	submitLabel,
	onSubmit,
}: {
	product?: Product;
	submitLabel: string;
	onSubmit: (values: ProductValues) => Promise<void>;
}) {
	const [f, setF] = useState(() => ({
		name: product?.name ?? "",
		slug: product?.slug ?? "",
		categoryIds: product?.categoryIds ?? [],
		price: product ? String(product.price) : "",
		currency: (product?.currency ?? "USD") as Currency,
		discount: product?.discount?.replace("%", "") ?? "",
		summary: product?.summary ?? "",
		description: product?.description.join("\n\n") ?? "",
		colors: (product?.colors ?? []) as CategoryColor[],
		sizes: (product?.sizes ?? []) as ProductSize[],
	}));
	const [groups, setGroups] = useState(() => toGroups(product?.specs));
	const [images, setImages] = useState<DraftImage[]>(() =>
		(product?.images ?? []).map((i) => ({ key: i.id, ...i })),
	);
	const [sizeDraft, setSizeDraft] = useState("");
	const [slugEdited, setSlugEdited] = useState(Boolean(product));
	const [status, setStatus] = useState<"idle" | "saving" | "saved">("idle");
	const [message, setMessage] = useState("");
	const created = status === "saved" && !product;

	const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) =>
		setF((s) => ({ ...s, [k]: v }));
	const slug = slugify(f.slug);
	const slugResult = useQuery(
		api.products.isSlugTaken,
		slug ? { slug, excludeId: product?.id } : "skip",
	);
	const taken = slugResult === true && status === "idle";

	const categories = useQuery(api.products.categoryOptions) ?? [];
	const selected = categories.filter((c) => f.categoryIds.includes(c.id));
	// Inherited from the chosen categories, plus anything already on the product
	const colorOptions = [
		...new Map(
			[
				...selected.flatMap((c) => c.colors as CategoryColor[]),
				...f.colors,
			].map((c) => [c.name, c]),
		).values(),
	];
	const sizeOptions = [
		...new Set<CategorySize>([
			...selected.flatMap((c) => c.sizes),
			...f.sizes.map((s) => s.value),
		]),
	].sort((a, b) =>
		String(a).localeCompare(String(b), undefined, { numeric: true }),
	);

	const toggleSize = (value: CategorySize) =>
		set(
			"sizes",
			f.sizes.some((s) => s.value === value)
				? f.sizes.filter((s) => s.value !== value)
				: [...f.sizes, { value, inStock: true }],
		);
	function addSize() {
		const raw = sizeDraft.trim();
		const value = Number.isFinite(Number(raw))
			? Number(raw)
			: raw.toUpperCase();
		if (raw && !f.sizes.some((s) => s.value === value))
			toggleSize(value);
		setSizeDraft("");
	}

	// Release preview URLs when the form unmounts
	const urls = useRef<string[]>([]);
	useEffect(
		() => () => urls.current.forEach((u) => URL.revokeObjectURL(u)),
		[],
	);
	function addImages(e: ChangeEvent<HTMLInputElement>) {
		const files = [...(e.target.files ?? [])];
		e.target.value = "";
		const valid = files.filter(
			(x) =>
				["image/jpeg", "image/png", "image/webp"].includes(
					x.type,
				) && x.size <= 5e6,
		);
		setMessage(
			valid.length < files.length
				? "Some files were skipped. Use JPG, PNG or WebP under 5 MB."
				: "",
		);
		const added = valid.map((file) => ({
			key: crypto.randomUUID(),
			file,
			url: URL.createObjectURL(file),
		}));
		urls.current.push(...added.map((a) => a.url));
		setImages((list) => [...list, ...added]);
	}

	const price = Number(f.price);
	const discount = Number(f.discount);

	async function submit(e: FormEvent) {
		e.preventDefault();
		const problem = !f.name.trim()
			? "Enter a name."
			: !slug || taken || slugResult === undefined
				? "Choose an available slug."
				: !f.categoryIds.length
					? "Pick at least one category."
					: !(price > 0)
						? "Enter a price above 0."
						: f.discount &&
								!(
									discount > 0 &&
									discount < 100
								)
							? "Discount must be between 0 and 100."
							: !images.length
								? "Add at least one image."
								: groups.some(
											(g) =>
												g.id &&
												!g.label.trim() &&
												g.rows
													.length,
										)
									? "Name each spec group."
									: groups.some((g) =>
												g.rows.some(
													(
														r,
													) =>
														!r.label.trim() !==
														!r.value.trim(),
												),
											)
										? "Complete or remove half-filled specs."
										: "";
		setMessage(problem);
		if (problem) return;
		setStatus("saving");
		try {
			await onSubmit({
				...f,
				name: f.name.trim(),
				slug,
				price,
				discount: f.discount ? `${discount}%` : undefined,
				description: f.description
					.split(/\n\s*\n/)
					.map((p) => p.trim())
					.filter(Boolean),
				specs: toSpecs(groups),
				images,
			});
			setStatus("saved");
			setMessage("Product saved.");
		} catch {
			setStatus("idle");
			setMessage("The product couldn’t be saved. Try again.");
		}
	}

	const money = (n: number) =>
		new Intl.NumberFormat("en", {
			style: "currency",
			currency: f.currency,
		}).format(n);

	return (
		<form
			onSubmit={submit}
			noValidate
			className="mx-auto grid max-w-5xl gap-6 px-5 pb-8 sm:px-10 lg:grid-cols-[minmax(0,1fr)_280px]"
		>
			<div className="contents lg:sticky lg:top-6 lg:col-start-2 lg:row-start-1 lg:flex lg:flex-col lg:gap-3 lg:self-start">
				<div className="mx-auto w-full max-w-xs space-y-2 lg:max-w-none">
					<label className="relative flex aspect-square cursor-pointer flex-col items-center justify-center overflow-hidden rounded-lg border bg-neutral-100 text-sm focus-within:ring-2 focus-within:ring-neutral-900">
						{images[0] ? (
							<img
								src={images[0].url}
								alt=""
								className="absolute inset-0 size-full object-cover"
							/>
						) : (
							<>
								<ImagePlus /> Add images
							</>
						)}
						<input
							type="file"
							multiple
							accept="image/jpeg,image/png,image/webp"
							aria-label="Add images"
							className="sr-only"
							onChange={addImages}
						/>
					</label>
					<div className="flex flex-wrap gap-2">
						{images.map((img, i) => (
							<div
								key={img.key}
								className="relative"
							>
								<button
									type="button"
									aria-label={`Make image ${i + 1} the cover`}
									onClick={() =>
										setImages([
											img,
											...images.filter(
												(x) =>
													x !==
													img,
											),
										])
									}
								>
									<img
										src={img.url}
										alt=""
										className={`size-14 rounded-md object-cover ${i ? "" : "ring-2 ring-neutral-900"}`}
									/>
								</button>
								<button
									type="button"
									aria-label={`Remove image ${i + 1}`}
									className="absolute -right-1 -top-1 rounded-full border bg-white p-0.5"
									onClick={() =>
										setImages(
											images.filter(
												(x) =>
													x !==
													img,
											),
										)
									}
								>
									<X size={12} />
								</button>
							</div>
						))}
					</div>
					<p className="text-xs text-muted-foreground">
						Click the large preview to add images, or a
						thumbnail to make it the cover.
					</p>
					<p className="font-semibold">
						{f.name || "Product name"}
					</p>
					{price > 0 && (
						<p>
							{money(
								discount > 0 && discount < 100
									? price *
											(1 -
												discount /
													100)
									: price,
							)}
							{discount > 0 && discount < 100 && (
								<s className="ml-2 text-sm text-muted-foreground">
									{money(price)}
								</s>
							)}
						</p>
					)}
				</div>
				<div className="order-last space-y-2">
					<Button
						type="submit"
						className="w-full"
						disabled={
							status === "saving" ||
							taken ||
							created
						}
					>
						{status === "saving"
							? "Saving…"
							: submitLabel}
					</Button>
					<p role="status" className="text-sm">
						{message}
					</p>
				</div>
			</div>

			<div className="space-y-6 lg:col-start-1 lg:row-start-1">
				<Section title="Basics">
					<Field label="Name">
						<Input
							value={f.name}
							onChange={(e) => {
								const name = e.target.value;
								setF((s) => ({
									...s,
									name,
									slug: slugEdited
										? s.slug
										: slugify(name),
								}));
							}}
						/>
					</Field>
					<Field label="Slug">
						<Input
							value={f.slug}
							aria-invalid={taken}
							onChange={(e) => {
								setSlugEdited(true);
								set("slug", e.target.value);
							}}
						/>
					</Field>
					{taken && (
						<p className="text-xs text-destructive">
							That slug is taken.
						</p>
					)}
					<div className="space-y-2">
						<p className="text-sm font-medium">
							Categories
						</p>
						<div className="flex flex-wrap gap-2">
							{categories.map((c) => (
								<Chip
									key={c.id}
									on={f.categoryIds.includes(
										c.id,
									)}
									onClick={() =>
										set(
											"categoryIds",
											f.categoryIds.includes(
												c.id,
											)
												? f.categoryIds.filter(
														(
															x,
														) =>
															x !==
															c.id,
													)
												: [
														...f.categoryIds,
														c.id,
													],
										)
									}
								>
									{c.name}
								</Chip>
							))}
						</div>
					</div>
					<div className="grid gap-3 sm:grid-cols-3">
						<Field label="Price">
							<Input
								type="number"
								min="0"
								step="0.01"
								value={f.price}
								onChange={(e) =>
									set(
										"price",
										e.target.value,
									)
								}
							/>
						</Field>
						<Field label="Currency">
							<select
								className="h-9 rounded-md border bg-transparent px-3 text-sm"
								value={f.currency}
								onChange={(e) =>
									set(
										"currency",
										e.target
											.value as Currency,
									)
								}
							>
								{CURRENCIES.map((c) => (
									<option key={c}>
										{c}
									</option>
								))}
							</select>
						</Field>
						<Field label="Discount % (optional)">
							<Input
								type="number"
								min="1"
								max="99"
								value={f.discount}
								onChange={(e) =>
									set(
										"discount",
										e.target.value,
									)
								}
							/>
						</Field>
					</div>
					<Field label="Summary">
						<Textarea
							rows={2}
							value={f.summary}
							onChange={(e) =>
								set("summary", e.target.value)
							}
						/>
					</Field>
					<Field label="Description (blank line between paragraphs)">
						<Textarea
							rows={7}
							value={f.description}
							onChange={(e) =>
								set(
									"description",
									e.target.value,
								)
							}
						/>
					</Field>
				</Section>

				<Section title="Colors and sizes">
					{!colorOptions.length && !sizeOptions.length && (
						<p className="text-sm text-muted-foreground">
							Pick a category to see its colors and
							sizes.
						</p>
					)}
					<div className="flex flex-wrap gap-2">
						{colorOptions.map((c) => {
							const on = f.colors.some(
								(x) => x.name === c.name,
							);
							return (
								<Chip
									key={c.name}
									on={on}
									onClick={() =>
										set(
											"colors",
											on
												? f.colors.filter(
														(
															x,
														) =>
															x.name !==
															c.name,
													)
												: [
														...f.colors,
														c,
													],
										)
									}
								>
									<span
										className="size-3 rounded-full border"
										style={{
											background:
												c.hex,
										}}
									/>
									{c.name}
								</Chip>
							);
						})}
					</div>
					<div className="flex flex-wrap gap-2">
						{sizeOptions.map((value) => {
							const size = f.sizes.find(
								(s) => s.value === value,
							);
							return (
								<div
									key={value}
									className="flex flex-col items-center gap-1"
								>
									<Chip
										on={Boolean(size)}
										onClick={() =>
											toggleSize(
												value,
											)
										}
									>
										{value}
									</Chip>
									{size && (
										<label className="flex items-center gap-1 text-xs">
											<input
												type="checkbox"
												checked={
													size.inStock
												}
												onChange={(
													e,
												) =>
													set(
														"sizes",
														f.sizes.map(
															(
																s,
															) =>
																s.value ===
																value
																	? {
																			...s,
																			inStock: e
																				.target
																				.checked,
																		}
																	: s,
														),
													)
												}
											/>{" "}
											In stock
										</label>
									)}
								</div>
							);
						})}
					</div>
					<div className="flex gap-2">
						<Input
							aria-label="Custom size"
							placeholder="Add a custom size"
							value={sizeDraft}
							onChange={(e) =>
								setSizeDraft(e.target.value)
							}
							onKeyDown={(e) => {
								if (e.key === "Enter") {
									e.preventDefault();
									addSize();
								}
							}}
						/>
						<Button
							type="button"
							variant="outline"
							onClick={addSize}
						>
							Add
						</Button>
					</div>
				</Section>

				<Section title="Specifications">
					<SpecsEditor
						groups={groups}
						onChange={setGroups}
					/>
				</Section>
			</div>
		</form>
	);
}
