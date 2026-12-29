"use client";

import { Button } from "@/components/ui/button";
import {
	Camera,
	Cpu,
	FileEdit,
	Gamepad2,
	Headphones,
	Home,
	Laptop,
	Smartphone,
	Watch,
	type LucideIcon,
} from "lucide-react";
import Link from "next/link";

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

function CategoryCard({ category }: { category: Category }) {
	const { slug, name, description, reviews } = category;

	return (
		<div className="flex h-full flex-col rounded-xl border p-4 transition hover:border-neutral-400 hover:shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900">
			<div className="flex flex-wrap items-center justify-between gap-2">
				<span className="flex h-10 font-semibold items-center">
					{name}
				</span>

				<Link href={`/admin/e/category/${category.id}`}>
					<Button
						variant="outline"
						size="icon-lg"
						className="flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium"
					>
						<FileEdit className="h-3 w-3" />
					</Button>
				</Link>
			</div>

			<p className="mt-2 text-sm text-neutral-500">{description}</p>
			<Link
				href={`/admin/store/${slug}`}
				className="mt-auto flex flex-wrap items-center gap-2 pt-4 text-sm text-neutral-500"
			>
				<span className="mx-auto">
					{compact.format(reviews)} products
				</span>
			</Link>
		</div>
	);
}

export default function CategoryList({
	categories = SAMPLE,
}: {
	categories?: Category[];
}) {
	return (
		<main className="mx-auto max-w-6xl px-4 py-8 text-neutral-950 sm:px-8 sm:py-12">
			<div className="mb-8 flex text-center sm:mb-10">
				<div className="ml-auto">
					<Link href="/admin/n/category">
						<Button size="lg">Create category</Button>
					</Link>
				</div>
			</div>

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
