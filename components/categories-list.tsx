import {
	Camera,
	Cpu,
	Gamepad2,
	Headphones,
	Home,
	Laptop,
	Package,
	ShoppingBag,
	Smartphone,
	Users,
	Watch,
	type LucideIcon,
} from "lucide-react";
import Link from "next/link";

/* ---------- Types and data ---------- */

const ICONS = {
	phone: Smartphone,
	laptop: Laptop,
	audio: Headphones,
	camera: Camera,
	watch: Watch,
	home: Home,
	gaming: Gamepad2,
	chip: Cpu,
} satisfies Record<string, LucideIcon>;

type IconName = keyof typeof ICONS;

type Category = {
	id: string;
	/** URL segment: /categories/{slug} */
	slug: string;
	icon: IconName;
	name: string;
	description: string;
	products: number;
	reviews: number;
	/** Up to three reviewer avatar URLs */
	avatars?: string[];
};

const SAMPLE: Category[] = [
	{
		id: "smartphones",
		slug: "smartphones",
		icon: "phone",
		name: "Smartphones",
		description:
			"Latest models with cutting-edge technology and features",
		products: 24,
		reviews: 12500,
	},
	{
		id: "laptops",
		slug: "laptops",
		icon: "laptop",
		name: "Laptops",
		description: "High-performance laptops for work and entertainment",
		products: 32,
		reviews: 15200,
	},
	{
		id: "audio",
		slug: "audio",
		icon: "audio",
		name: "Audio",
		description: "Immersive sound experiences with premium audio gear",
		products: 18,
		reviews: 8900,
	},
	{
		id: "cameras",
		slug: "cameras",
		icon: "camera",
		name: "Cameras",
		description:
			"Capture life's moments with professional photography gear",
		products: 45,
		reviews: 20100,
	},
	{
		id: "wearables",
		slug: "wearables",
		icon: "watch",
		name: "Wearables",
		description:
			"Smartwatches and fitness trackers for an active lifestyle",
		products: 28,
		reviews: 10300,
	},
	{
		id: "smart-home",
		slug: "smart-home",
		icon: "home",
		name: "Smart Home",
		description:
			"Automate and control your living space with smart devices",
		products: 21,
		reviews: 7800,
	},
	{
		id: "gaming",
		slug: "gaming",
		icon: "gaming",
		name: "Gaming",
		description: "Next-gen gaming consoles and accessories for gamers",
		products: 30,
		reviews: 14200,
	},
	{
		id: "accessories",
		slug: "accessories",
		icon: "chip",
		name: "Accessories",
		description:
			"Essential add-ons to enhance your devices and lifestyle",
		products: 26,
		reviews: 11700,
	},
];

const compact = new Intl.NumberFormat("en", {
	notation: "compact",
	maximumFractionDigits: 1,
});

/* ---------- Components ---------- */

function CategoryCard({ category }: { category: Category }) {
	const {
		slug,
		icon,
		name,
		description,
		products,
		reviews,
		avatars = [],
	} = category;
	// The fallback covers unknown icon names coming from an API
	const Icon = ICONS[icon] ?? Package;

	return (
		<Link
			href={`/categories/${slug}`}
			className="flex h-full flex-col rounded-xl border p-4 transition hover:border-neutral-400 hover:shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
		>
			<div className="flex flex-wrap items-center justify-between gap-2">
				<span className="flex h-10 w-10 items-center justify-center rounded-lg bg-neutral-100">
					<Icon className="h-5 w-5" />
				</span>
				<span className="flex items-center gap-1 rounded-md bg-neutral-50 px-2 py-1 text-xs font-medium">
					<ShoppingBag className="h-3 w-3" /> {products}{" "}
					{products === 1 ? "Product" : "Products"}
				</span>
			</div>
			<h2 className="mt-4 font-semibold">{name}</h2>
			<p className="mt-2 text-sm text-neutral-500">{description}</p>
			<div className="mt-auto flex flex-wrap items-center gap-2 pt-4 text-sm text-neutral-500">
				<div className="flex -space-x-2" aria-hidden="true">
					{[0, 1, 2].map((i) =>
						avatars[i] ? (
							<img
								key={i}
								src={avatars[i]}
								alt=""
								className="h-6 w-6 rounded-full border-2 border-white object-cover"
							/>
						) : (
							<span
								key={i}
								className="h-6 w-6 rounded-full border-2 border-white bg-neutral-300"
							/>
						),
					)}
				</div>
				<Users className="h-4 w-4" />
				<span>{compact.format(reviews)} reviews</span>
			</div>
		</Link>
	);
}

export function CategoryList({
	categories = SAMPLE,
}: {
	categories?: Category[];
}) {
	return (
		<main className="mx-auto max-w-6xl px-4 py-8 text-neutral-950 sm:px-8 sm:py-12">
			<header className="mb-8 text-center sm:mb-10">
				<h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
					Shop by Category
				</h1>
				<p className="mt-3 text-neutral-500">
					Browse our wide selection of products across
					various categories
				</p>
			</header>

			{categories.length === 0 ? (
				<p className="text-center text-neutral-500">
					No categories yet.
				</p>
			) : (
				<ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
					{categories.map((category) => (
						<li key={category.id} className="min-w-0">
							<CategoryCard category={category} />
						</li>
					))}
				</ul>
			)}
		</main>
	);
}
