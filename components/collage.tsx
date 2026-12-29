"use client";

import { useLayoutEffect, useRef, useState } from "react";
import {
	ArrowUpRight,
	Heart,
	Trophy,
	Sparkles,
	Flame,
	type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export type BadgeType = "popular" | "new" | "hot";

export type Category = {
	id: string;
	name: string;
	subtitle: string;
	/** "WIDTHxHEIGHT", e.g. "600x900". Invalid or missing means square. */
	dimension?: string;
	likes?: number;
	badge?: { type: BadgeType; label: string };
	image?: string;
	href?: string;
};

type Column = { height: number; items: Category[] };

type CategoriesProps = {
	items?: Category[];
	loading?: boolean;
	error?: Error | string | null;
	itemsPerColumn?: number;
	autoSort?: boolean;
};

/* ---------- Constants ---------- */

const GAP = 12; // matches gap-3
const MIN_RATIO = 0.65; // height / width: keeps text from being squashed
const MAX_RATIO = 1.75; // stops one tall upload from taking over the page

const BADGE_ICONS: Record<BadgeType, LucideIcon> = {
	popular: Trophy,
	new: Sparkles,
	hot: Flame,
};

const svgUrl = (svg: string) =>
	`data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;

const FALLBACK = svgUrl(
	'<svg xmlns="http://www.w3.org/2000/svg" width="600" height="600"><rect width="600" height="600" fill="#3f3f46"/></svg>',
);

const likesFormat = new Intl.NumberFormat("en", { notation: "compact" });

/* ---------- Layout ---------- */

// "600x900" -> 1.5. Missing or invalid values become a square.
export function getRatio(dimension?: string): number {
	const match = /^\s*(\d+)\s*[x×]\s*(\d+)\s*$/i.exec(dimension ?? "");
	const w = Number(match?.[1] ?? 1);
	const h = Number(match?.[2] ?? 1);
	if (!w || !h) return 1;
	return Math.min(MAX_RATIO, Math.max(MIN_RATIO, h / w));
}

const emptyColumns = (count: number): Column[] =>
	Array.from({ length: count }, () => ({ height: 0, items: [] }));

// Adds the item to the shortest column (leftmost wins a tie).
function addToShortest(columns: Column[], item: Category, columnWidth: number) {
	const target = columns.reduce((a, b) => (b.height < a.height ? b : a));
	target.items.push(item);
	target.height += getRatio(item.dimension) * columnWidth + GAP;
}

// Keeps your ranking order.
export function buildColumns(
	items: Category[],
	count: number,
	columnWidth: number,
): Category[][] {
	const columns = emptyColumns(count);
	items.forEach((item) => {
		addToShortest(columns, item, columnWidth);
	});
	return columns.map((c) => c.items);
}

// Balances column heights and staggers tall and short cards. The first `limit`
// items are arranged on their own, so they stay put after "Show all".
export function arrangeColumns(
	items: Category[],
	count: number,
	columnWidth: number,
	limit: number = items.length,
): Category[][] {
	if (count === 1) return [items]; // one column: keep your ranking
	const columns = emptyColumns(count);

	for (const batch of [items.slice(0, limit), items.slice(limit)]) {
		const starts = columns.map((c) => c.items.length);
		// Tallest first into the shortest column; equal sizes keep their order
		[...batch]
			.sort((a, b) => getRatio(b.dimension) - getRatio(a.dimension))
			.forEach((item) => {
				addToShortest(columns, item, columnWidth);
			});
		// Flip every other column (heights stay the same)
		columns.forEach((c, i) => {
			if (i % 2)
				c.items.push(...c.items.splice(starts[i]).reverse());
		});
	}
	return columns.map((c) => c.items);
}

/* ---------- Components ---------- */

function useWidth() {
	const ref = useRef<HTMLDivElement>(null);
	const [width, setWidth] = useState(0);
	useLayoutEffect(() => {
		const el = ref.current;
		if (!el) return;
		setWidth(el.clientWidth);
		const observer = new ResizeObserver(([entry]) =>
			setWidth(entry.contentRect.width),
		);
		observer.observe(el);
		return () => observer.disconnect();
	}, []);
	return [ref, width] as const;
}

function Card({ item }: { item: Category }) {
	// The fallback covers unknown badge types coming from an API
	const Icon = (item.badge && BADGE_ICONS[item.badge.type]) ?? Sparkles;
	return (
		<Link
			href={`/categories/${item.id}`}
			style={{ aspectRatio: `1 / ${getRatio(item.dimension)}` }}
			className="group relative block w-full overflow-hidden rounded-lg bg-neutral-900 text-white focus:outline-none focus-visible:ring-4 focus-visible:ring-neutral-400"
		>
			<img
				src={item.image || FALLBACK}
				onError={(e) => {
					if (e.currentTarget.src !== FALLBACK)
						e.currentTarget.src = FALLBACK;
				}}
				alt=""
				loading="lazy"
				className="absolute inset-0 h-full w-full object-cover grayscale transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none"
			/>
			<div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
			{item.badge && (
				<span className="absolute left-4 top-4 flex items-center gap-1 rounded bg-white px-2 py-1 text-xs font-medium text-neutral-900">
					<Icon className="h-3 w-3" /> {item.badge.label}
				</span>
			)}
			<span className="absolute right-4 top-4 rounded-full bg-white/30 p-1">
				<ArrowUpRight className="h-4 w-4" />
			</span>
			<div className="absolute inset-x-0 bottom-0 p-4">
				<h3 className="truncate text-lg font-bold">
					{item.name}
				</h3>
				<div className="mt-1 flex justify-between gap-3 text-xs text-neutral-200">
					<p className="truncate">{item.subtitle}</p>
					{item.likes != null && (
						<span className="flex shrink-0 items-center gap-1">
							<Heart className="h-3 w-3" />
							{likesFormat.format(item.likes)} likes
						</span>
					)}
				</div>
			</div>
		</Link>
	);
}

function Categories({
	items = [],
	loading = false,
	error = null,
	itemsPerColumn = 2,
	autoSort = true,
}: CategoriesProps) {
	const [ref, width] = useWidth();
	const [showAll, _] = useState(false);

	const count = width >= 860 ? 3 : width >= 540 ? 2 : 1;
	const columnWidth = (width - GAP * (count - 1)) / count;
	const limit = count * itemsPerColumn;
	const visible = showAll ? items : items.slice(0, limit);
	const arrange = autoSort ? arrangeColumns : buildColumns;

	return (
		<section className="mx-auto max-w-5xl px-5 py-10">
			<header className="mb-10 text-center">
				<span className="rounded-full border px-3 py-1 text-xs font-medium">
					Explore Categories
				</span>
				<h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
					Curated Collections
				</h2>
				<p className="mt-3 text-sm text-neutral-500">
					Discover our handpicked categories, each offering
					a unique blend of products and experiences
				</p>
			</header>

			<div ref={ref}>
				{error ? (
					<p
						role="alert"
						className="text-center text-sm text-red-600"
					>
						Categories couldn&apos;t load. Refresh the
						page to try again.
					</p>
				) : loading ? (
					<div
						className="flex gap-3"
						role="status"
						aria-label="Loading categories"
					>
						{Array.from({ length: count }, (_, i) => (
							<div
								key={i}
								className="h-72 flex-1 animate-pulse rounded-lg bg-neutral-200"
							/>
						))}
					</div>
				) : items.length === 0 ? (
					<p className="text-center text-sm text-neutral-500">
						No categories yet.
					</p>
				) : (
					<div className="flex items-start gap-3">
						{arrange(
							visible,
							count,
							columnWidth,
							limit,
						).map((column, i) => (
							<div
								key={i}
								className="flex min-w-0 flex-1 flex-col gap-3"
							>
								{column.map((item) => (
									<Card
										key={item.id}
										item={item}
									/>
								))}
							</div>
						))}
					</div>
				)}
			</div>

			{!loading && !error && items.length > limit && (
				<div className="mt-8 text-center">
					<Link href="/categories">
						<Button
							variant="outline"
							className="inline-flex cursor-pointer items-center gap-2 h-10 rounded-lg bg-neutral-900x px-5 py-3.5 text-sm font-semibold text-whitex transition-colors hover:bg-neutral-700x"
						>
							{showAll ? "Show less" : `Show more`}
						</Button>
					</Link>
				</div>
			)}
		</section>
	);
}

// Self-contained gray image that shows the requested size
function placeholder(dimension: string, shade: number): string {
	const [w, h] = dimension.split("x");
	return svgUrl(
		`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="100%" height="100%" fill="hsl(0 0% ${shade}%)"/><text x="50%" y="50%" text-anchor="middle" font-family="sans-serif" font-size="40" fill="white">${dimension}</text></svg>`,
	);
}

const DATA: (Category & { dimension: string; shade: number })[] = [
	{
		id: "photography",
		name: "Photography",
		subtitle: "Professional camera gear",
		dimension: "600x900",
		likes: 2400,
		badge: { type: "popular", label: "Most Popular" },
		shade: 30,
	},
	{
		id: "modern-art",
		name: "Modern Art",
		subtitle: "Contemporary pieces",
		dimension: "600x600",
		likes: 3200,
		badge: { type: "new", label: "Featured" },
		shade: 45,
	},
	{
		id: "handcrafted",
		name: "Handcrafted",
		subtitle: "Artisan-made products",
		dimension: "600x400",
		likes: 2800,
		badge: { type: "new", label: "New" },
		shade: 35,
	},
	{
		id: "vintage-tech",
		name: "Vintage Tech",
		subtitle: "Classic gadgets & devices",
		dimension: "600x600",
		likes: 3900,
		badge: { type: "popular", label: "Popular" },
		shade: 25,
	},
	{
		id: "retro-gaming",
		name: "Retro Gaming",
		subtitle: "Classic consoles & games",
		dimension: "600x900",
		likes: 4500,
		badge: { type: "hot", label: "Hot Category" },
		shade: 40,
	},
	{
		id: "vinyl-music",
		name: "Vinyl & Music",
		subtitle: "Vintage record collection",
		dimension: "600x400",
		likes: 1800,
		badge: { type: "hot", label: "Trending Now" },
		shade: 28,
	},
	{
		id: "home-decor",
		name: "Home Decor",
		subtitle: "Pieces for every room",
		dimension: "600x750",
		likes: 1500,
		badge: { type: "new", label: "New" },
		shade: 38,
	},
	// 200x600 is capped at MAX_RATIO
	{
		id: "outdoors",
		name: "Outdoors",
		subtitle: "Gear for the trail",
		dimension: "200x600",
		likes: 990,
		badge: { type: "popular", label: "Popular" },
		shade: 32,
	},
];

const ITEMS: Category[] = DATA.map(({ shade, ...item }) => ({
	...item,
	image: placeholder(item.dimension, shade),
}));

export default function CategoryCollage() {
	return <Categories items={ITEMS} autoSort={false} />;
}
