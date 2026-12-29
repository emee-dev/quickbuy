"use client";

import { Breadcrumbs } from "@/components/bread-crumb";
import {
	Check,
	ChevronLeft,
	ChevronRight,
	Heart,
	RotateCcw,
	ShieldCheck,
	ShoppingBag,
	ShoppingCart,
	Star,
	Truck,
	UserRound,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

/* ---------- Types ---------- */

type ColorOption = { name: string; hex: string };
type SizeOption = { value: number; inStock: boolean };
type Spec = { label: string; value: string };

type Product = {
	id: string;
	name: string;
	categories: string[];
	rating: number;
	reviews: number;
	price: number;
	compareAt?: number;
	summary: string;
	description: string[];
	/** Asset URLs. Coloured placeholders are used when missing or empty. */
	images?: string[];
	colors: ColorOption[];
	sizes: SizeOption[];
	features: string[];
	specs: Spec[];
};

type RelatedProduct = {
	id: string;
	name: string;
	category: string;
	text: string;
	price: number;
	compareAt?: number;
	image?: string;
};

// type BagItem = { productId: string; name: string; color: string; size: number };

/* ---------- Helpers ---------- */

// "Random" colour derived from a seed, so server and client render the same
// value (Math.random() would cause a hydration mismatch in Next.js).
const colorFrom = (seed: string) => {
	const hash = [...seed].reduce(
		(h, c) => (h * 31 + c.charCodeAt(0)) >>> 0,
		7,
	);
	return `hsl(${hash % 360}, 70%, 80%)`;
};

const escapeXml = (s: string) =>
	s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const placeholder = (label: string, seed = label) =>
	"data:image/svg+xml;utf8," +
	encodeURIComponent(
		`<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800"><rect width="800" height="800" fill="${colorFrom(seed)}"/><text x="400" y="415" text-anchor="middle" font-family="sans-serif" font-size="48" fill="#444">${escapeXml(label)}</text></svg>`,
	);

const getImages = ({ images, name }: Product): string[] =>
	images?.length
		? images
		: Array.from({ length: 5 }, (_, i) =>
				placeholder(`Image ${i + 1}`, `${name}-${i}`),
			);

const currency = new Intl.NumberFormat("en-US", {
	style: "currency",
	currency: "USD",
});
const money = (n: number) => currency.format(n);

const discount = (price: number, compareAt?: number) =>
	compareAt && compareAt > price
		? Math.round((1 - price / compareAt) * 100)
		: 0;

/* ---------- Data ---------- */

const PRODUCT: Product = {
	id: "cloud-shift-runner",
	name: "Cloud Shift Runner",
	categories: ["Sneakers", "Running"],
	rating: 4.5,
	reviews: 834,
	price: 96.23,
	compareAt: 128,
	summary: "Daily road runner with breathable mesh, a single-density foam midsole, and a rubber outsole built for steady miles.",
	description: [
		"Cloud Shift Runner is built for daily mileage on roads and treadmills. The engineered mesh upper keeps weight low and airflow high, and a single-density EVA midsole delivers consistent cushion from the first mile to the last.",
		"An exposed forefoot flex groove keeps each toe-off quick, and a padded heel collar reduces friction on long efforts. Light enough for tempo days, supportive enough for easy runs.",
	],
	colors: [
		{ name: "Cherry", hex: "#fb2c36" },
		{ name: "Navy", hex: "#0f172a" },
		{ name: "White", hex: "#ffffff" },
		{ name: "Butter", hex: "#fee685" },
		{ name: "Forest", hex: "#007a55" },
	],
	sizes: [39, 40, 41, 42, 43, 44, 45].map((value) => ({
		value,
		inStock: value !== 44,
	})),
	features: [
		"Engineered mesh upper with recycled yarn",
		"Single-density EVA midsole, 8 mm drop",
		"Rubber outsole with forefoot flex groove",
		"248 g (US 9), true-to-size fit",
	],
	specs: [
		{ label: "Weight", value: "248 g (US 9)" },
		{ label: "Drop", value: "8 mm" },
		{ label: "Upper", value: "Engineered mesh" },
		{ label: "Midsole", value: "EVA" },
		{ label: "Outsole", value: "Rubber" },
	],
};

const RELATED: RelatedProduct[] = [
	{
		id: "trail-runner-z2",
		name: "Trail Runner Z2",
		category: "Trail",
		text: "Aggressive lug pattern for wet trails.",
		price: 142,
	},
	{
		id: "sport-performance-pro",
		name: "Sport Performance Pro",
		category: "Racing",
		text: "Race-day cushioning with a snug knit upper.",
		price: 155,
		compareAt: 198,
	},
	{
		id: "heritage-court-low",
		name: "Heritage Court Low",
		category: "Lifestyle",
		text: "Classic court silhouette in tumbled leather.",
		price: 118,
	},
	{
		id: "modern-street-elite",
		name: "Modern Street Elite",
		category: "Lifestyle",
		text: "Chunky midsole, all-day street comfort.",
		price: 175,
	},
	{
		id: "tempo-knit",
		name: "Tempo Knit",
		category: "Running",
		text: "Light and springy for speed days.",
		price: 134,
	},
	{
		id: "summit-grip",
		name: "Summit Grip",
		category: "Trail",
		text: "Protective toe cap for rocky routes.",
		price: 160,
	},
	{
		id: "studio-flex",
		name: "Studio Flex",
		category: "Training",
		text: "Flat, stable base for lifting.",
		price: 99,
		compareAt: 120,
	},
	{
		id: "city-slip-on",
		name: "City Slip-On",
		category: "Lifestyle",
		text: "Easy on, easy off.",
		price: 85,
	},
];

const TABS = ["Description", "Specs", "Shipping & Returns", "Reviews"] as const;
type Tab = (typeof TABS)[number];

const PERKS = [
	{ Icon: Truck, label: "Free shipping" },
	{ Icon: RotateCcw, label: "30-day returns" },
	{ Icon: ShieldCheck, label: "1-year warranty" },
];

const btn =
	"focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 focus-visible:ring-offset-2";

/* ---------- Components ---------- */

function Stars({ value }: { value: number }) {
	const row = (cls: string) =>
		[1, 2, 3, 4, 5].map((i) => (
			<Star key={i} className={`h-4 w-4 shrink-0 ${cls}`} />
		));
	return (
		<span
			className="relative inline-flex"
			role="img"
			aria-label={`${value} out of 5 stars`}
		>
			{row("text-neutral-300")}
			<span
				className="absolute inset-y-0 left-0 flex overflow-hidden"
				style={{ width: `${value * 20}%` }}
			>
				{row("fill-yellow-400 text-yellow-400")}
			</span>
		</span>
	);
}

function TabContent({ tab, product }: { tab: Tab; product: Product }) {
	switch (tab) {
		case "Description":
			return (
				<>
					{product.description.map((p) => (
						<p key={p}>{p}</p>
					))}
					<ul className="space-y-2">
						{product.features.map((f) => (
							<li key={f} className="flex gap-2">
								<Check className="mt-1 h-4 w-4 shrink-0" />
								{f}
							</li>
						))}
					</ul>
				</>
			);
		case "Specs":
			return (
				<dl className="divide-y">
					{product.specs.map(({ label, value }) => (
						<div
							key={label}
							className="flex justify-between gap-4 py-2"
						>
							<dt className="text-neutral-500">
								{label}
							</dt>
							<dd className="text-right">
								{value}
							</dd>
						</div>
					))}
				</dl>
			);
		case "Shipping & Returns":
			return <p>Free shipping. Returns accepted within 30 days.</p>;
		case "Reviews":
			return (
				<p>
					Rated {product.rating} out of 5 from{" "}
					{product.reviews} reviews.
				</p>
			);
	}
}

function Related({ products }: { products: RelatedProduct[] }) {
	const track = useRef<HTMLUListElement>(null);
	const [page, setPage] = useState({ current: 1, total: 1 });
	const [liked, setLiked] = useState<Record<string, boolean>>({});
	const GAP = 16; // matches gap-4

	const update = () => {
		const el = track.current;
		if (!el?.clientWidth) return;
		const step = el.clientWidth + GAP;
		const total = Math.max(
			1,
			Math.ceil((el.scrollWidth + GAP - 4) / step),
		);
		const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
		setPage({
			total,
			current: atEnd
				? total
				: Math.min(total, Math.round(el.scrollLeft / step) + 1),
		});
	};

	useEffect(() => {
		update();
		window.addEventListener("resize", update);
		return () => window.removeEventListener("resize", update);
	}, [products]);

	const move = (dir: -1 | 1) => {
		const el = track.current;
		el?.scrollBy({
			left: dir * (el.clientWidth + GAP),
			behavior: "smooth",
		});
	};

	const arrows = [
		{
			dir: -1 as const,
			Icon: ChevronLeft,
			label: "Previous",
			disabled: page.current === 1,
		},
		{
			dir: 1 as const,
			Icon: ChevronRight,
			label: "Next",
			disabled: page.current === page.total,
		},
	];

	return (
		<section className="mt-12 border-t pt-12">
			<div className="mb-6 flex flex-wrap items-center gap-3">
				<h2 className="text-lg font-semibold sm:text-xl">
					You May Also Like
				</h2>
				<span className="rounded-full bg-neutral-100 px-2 text-xs">
					{page.current} / {page.total}
				</span>
				<div className="ml-auto flex gap-2">
					{arrows.map(({ dir, Icon, label, disabled }) => (
						<button
							key={label}
							aria-label={label}
							disabled={disabled}
							onClick={() => move(dir)}
							className={`rounded-full border p-2 disabled:opacity-30 ${btn}`}
						>
							<Icon className="h-4 w-4" />
						</button>
					))}
				</div>
			</div>
			<ul
				ref={track}
				onScroll={update}
				className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2"
			>
				{products.map((p) => {
					const off = discount(p.price, p.compareAt);
					return (
						<li
							key={p.id}
							className="relative w-3/4 shrink-0 snap-start overflow-hidden rounded-2xl border sm:w-[calc(50%-0.5rem)] lg:w-[calc(25%-0.75rem)]"
						>
							<img
								src={
									p.image ??
									placeholder(p.name, p.id)
								}
								alt={p.name}
								className="aspect-[4/5] w-full rounded-2xl object-cover"
							/>
							{off > 0 && (
								<span className="absolute left-3 top-3 rounded-full bg-red-600 px-2 text-xs font-semibold text-white">
									-{off}%
								</span>
							)}
							<button
								aria-label={`Save ${p.name}`}
								aria-pressed={!!liked[p.id]}
								onClick={() =>
									setLiked((s) => ({
										...s,
										[p.id]: !s[p.id],
									}))
								}
								className={`absolute right-3 top-3 rounded-lg bg-white p-2 ${btn}`}
							>
								<Heart
									className={`h-4 w-4 ${liked[p.id] ? "fill-red-600 text-red-600" : ""}`}
								/>
							</button>
							<div className="p-4">
								<p className="text-xs text-neutral-500">
									{p.category}
								</p>
								<h3 className="mt-3 truncate font-medium">
									{p.name}
								</h3>
								<p className="truncate text-sm text-neutral-500">
									{p.text}
								</p>
								<p className="mt-3 flex flex-wrap gap-2 text-sm font-semibold">
									{off > 0 && (
										<s className="font-normal text-neutral-500">
											{money(
												p.compareAt!,
											)}
										</s>
									)}
									{money(p.price)}
								</p>
							</div>
						</li>
					);
				})}
			</ul>
		</section>
	);
}

type ProductPageProps = {
	product?: Product;
	related?: RelatedProduct[];
};

function ProductPage({
	product = PRODUCT,
	related = RELATED,
}: ProductPageProps) {
	const images = getImages(product);
	const [image, setImage] = useState(0);
	const [color, setColor] = useState(product.colors[0]?.name ?? "");
	const [size, setSize] = useState<number | null>(null);
	const [wished, setWished] = useState(false);
	const [tab, setTab] = useState<Tab>("Description");
	const off = discount(product.price, product.compareAt);

	const onAddToCart = () => {};

	return (
		<div className="mx-auto w-full max-w-6xl px-3 py-4 text-neutral-950 sm:px-6 sm:py-6">
			<div className="mb-4 sm:mb-8 sm:pl-2">
				<Breadcrumbs name={product.name} />
			</div>

			{/* grid-cols-1 + min-w-0 stop the thumbnail strip widening the page */}
			<div className="grid grid-cols-1 items-start gap-6 md:grid-cols-5 md:gap-8">
				<div className="flex min-w-0 flex-col-reverse gap-3 md:col-span-3 lg:flex-row">
					<div className="flex gap-2 overflow-x-auto p-1 sm:gap-3 lg:flex-col">
						{images.map((src, i) => (
							<button
								key={i}
								aria-label={`Show image ${i + 1}`}
								aria-pressed={i === image}
								onClick={() => setImage(i)}
								className={`h-14 w-14 shrink-0 overflow-hidden rounded-lg border-2 sm:h-16 sm:w-16 ${i === image ? "border-neutral-900" : "border-transparent"} ${btn}`}
							>
								<img
									src={src}
									alt=""
									className="h-full w-full object-cover"
								/>
							</button>
						))}
					</div>
					<div className="min-w-0 flex-1">
						<img
							src={images[image] ?? images[0]}
							alt={product.name}
							className="aspect-square w-full rounded-xl object-cover"
						/>
					</div>
				</div>

				<div className="min-w-0 md:col-span-2">
					<p className="text-sm text-neutral-500">
						{product.categories.join(" • ")}
					</p>
					<h1 className="mt-2 break-words text-2xl font-semibold tracking-tight sm:mt-4 sm:text-3xl">
						{product.name}
					</h1>
					<p className="mt-2 flex flex-wrap items-center gap-2 text-sm text-neutral-500">
						<Stars value={product.rating} />{" "}
						{product.rating} ({product.reviews} reviews)
					</p>
					<p className="mt-3 text-sm leading-6 text-neutral-500">
						{product.summary}
					</p>
					<div className="mt-4 flex flex-wrap items-center gap-3 border-b pb-6">
						<span className="text-2xl font-bold">
							{money(product.price)}
						</span>
						{off > 0 && (
							<>
								<s className="text-xl text-neutral-500 sm:text-2xl">
									{money(
										product.compareAt!,
									)}
								</s>
								<span className="rounded-full bg-red-600 px-2 py-1 text-xs font-semibold text-white">
									{off}% OFF
								</span>
							</>
						)}
					</div>

					<p className="mt-6 text-sm font-medium">
						Color:{" "}
						<span className="font-normal text-neutral-500">
							{color}
						</span>
					</p>
					<div className="mt-3 flex flex-wrap gap-3">
						{product.colors.map(({ name, hex }) => (
							<button
								key={name}
								aria-label={name}
								aria-pressed={color === name}
								onClick={() => setColor(name)}
								style={{ background: hex }}
								className={`h-9 w-9 rounded-full border ${color === name ? "ring-2 ring-neutral-900 ring-offset-2" : ""} ${btn}`}
							/>
						))}
					</div>

					<div className="mt-6 flex justify-between text-sm">
						<p className="font-medium">Select Size</p>
						<a href="#" className="text-neutral-500">
							Size guide
						</a>
					</div>
					<div className="mt-4 grid grid-cols-4 gap-3 sm:flex sm:flex-wrap">
						{product.sizes.map(({ value, inStock }) => (
							<button
								key={value}
								disabled={!inStock}
								aria-pressed={size === value}
								onClick={() => {
									setSize(value);
									// setMessage("");
								}}
								className={`relative h-12 rounded-lg border text-sm disabled:text-neutral-400 disabled:line-through sm:w-12 ${size === value ? "border-neutral-400 bg-neutral-200" : ""} ${btn}`}
							>
								{value}
								{size === value && (
									<Check className="absolute -right-2 -top-2 h-5 w-5 rounded-full bg-neutral-900 p-1 text-white" />
								)}
							</button>
						))}
					</div>

					<button
						onClick={onAddToCart}
						className={`mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-neutral-900 py-3 text-sm font-medium text-white ${btn}`}
					>
						<ShoppingBag className="h-4 w-4" /> Add to
						Cart
					</button>
					<button
						aria-pressed={wished}
						onClick={() => setWished(!wished)}
						className={`mt-3 flex w-full items-center justify-center gap-2 rounded-lg border py-3 text-sm font-medium ${btn}`}
					>
						<Heart
							className={`h-4 w-4 ${wished ? "fill-red-600 text-red-600" : ""}`}
						/>
						{wished ? "Wishlisted" : "Wishlist"}
					</button>

					<ul className="mt-4 grid grid-cols-3 gap-2 text-center text-xs font-medium sm:gap-3">
						{PERKS.map(({ Icon, label }) => (
							<li
								key={label}
								className="rounded-lg border border-dashed px-1 py-4"
							>
								<Icon className="mx-auto mb-2 h-4 w-4" />
								{label}
							</li>
						))}
					</ul>
				</div>
			</div>

			<div
				role="tablist"
				className="mt-12 flex overflow-x-auto border-b"
			>
				{TABS.map((t) => (
					<button
						key={t}
						role="tab"
						aria-selected={tab === t}
						onClick={() => setTab(t)}
						className={`flex-auto shrink-0 whitespace-nowrap border-b-2 px-3 py-3 text-sm font-medium sm:px-4 ${tab === t ? "border-neutral-900" : "border-transparent text-neutral-500"}`}
					>
						{t}
					</button>
				))}
			</div>
			<div
				role="tabpanel"
				className="max-w-3xl space-y-5 py-8 text-sm leading-6"
			>
				<TabContent tab={tab} product={product} />
			</div>

			<Related products={related} />
		</div>
	);
}

export default function Page() {
	return (
		<div className="min-h-screen bg-white p-2 sm:p-3">
			<div className="min-h-[calc(100vh-16px)] overflow-hidden rounded-lg border border-neutral-200">
				<header className="flex h-16 items-center justify-between gap-3 border-b border-neutral-200 px-4 sm:gap-5 sm:px-10">
					<Link
						href="/"
						className="flex min-w-0 items-center gap-2"
					>
						<ShoppingCart
							size={26}
							strokeWidth={1.7}
							className="shrink-0"
						/>
						<span className="truncate text-xl font-bold tracking-tight">
							Bestbuy
						</span>
					</Link>

					<div className="flex shrink-0 items-center gap-4">
						<button
							aria-label="Wishlist"
							className="hidden sm:block"
						>
							<Heart size={19} />
						</button>
						<button
							aria-label="Shopping cart"
							className="relative"
						>
							<ShoppingCart size={20} />
							<span className="absolute -right-2.5 -top-3 flex size-4 items-center justify-center rounded-full bg-neutral-900 text-[10px] font-bold text-white">
								3
							</span>
						</button>
						<button
							aria-label="Account"
							className="flex size-8 items-center justify-center rounded-full border border-neutral-200 bg-neutral-50"
						>
							<UserRound size={18} />
						</button>
					</div>
				</header>

				<main>
					<ProductPage />
				</main>
			</div>
		</div>
	);
}
