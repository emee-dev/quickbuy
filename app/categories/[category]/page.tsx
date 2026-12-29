"use client";
import { Breadcrumbs } from "@/components/bread-crumb";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Heart, ShoppingCart, UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const MAX_ITEMS = 6;

export interface Product {
	id: number;
	title: string;
	slug: string;
	description: string;
	price: number;
	originalPrice: number;
	rating: number;
	reviews: number;
	image: string;
}

export const products: Product[] = [
	{
		id: 1,
		title: "Wireless Headphones",
		slug: "wireless-headphones",
		description: "Premium noise-cancelling experience",
		price: 349.0,
		originalPrice: 399.0,
		rating: 5,
		reviews: 121,
		image: "/placeholder.svg",
	},
	{
		id: 2,
		title: "Smart Watch",
		slug: "smart-watch",
		description: "Health and fitness companion",
		price: 399.0,
		originalPrice: 449.0,
		rating: 5,
		reviews: 156,
		image: "/placeholder.svg",
	},
	{
		id: 3,
		title: "Laptop Pro",
		slug: "laptop-pro",
		description: "Power and performance redefined",
		price: 1299.0,
		originalPrice: 1499.0,
		rating: 5,
		reviews: 89,
		image: "/placeholder.svg",
	},
	{
		id: 4,
		title: "RGB Keyboard",
		slug: "rgb-keyboard",
		description: "Mechanical RGB backlit keyboard",
		price: 159.0,
		originalPrice: 199.0,
		rating: 5,
		reviews: 92,
		image: "/placeholder.svg",
	},
	{
		id: 5,
		title: "Gaming Monitor",
		slug: "gaming-monitor",
		description: "144Hz refresh rate display",
		price: 699.0,
		originalPrice: 799.0,
		rating: 5,
		reviews: 78,
		image: "/placeholder.svg",
	},
	{
		id: 6,
		title: "Smartphone Pro",
		slug: "smartphone-pro",
		description: "Pro camera system, ProMotion",
		price: 999.0,
		originalPrice: 1099.0,
		rating: 5,
		reviews: 245,
		image: "/placeholder.svg",
	},
];

export default function ProductPage() {
	const displayedProducts = products.slice(0, MAX_ITEMS);
	const segments = usePathname().split("/").filter(Boolean);
	const category = segments.at(-1);

	return (
		<main className="min-h-screen bg-white p-2 sm:p-3">
			<div className="min-h-[calc(100vh-16px)] overflow-hidden rounded-lg border border-neutral-200">
				<header className="flex h-16 items-center justify-between gap-5 border-b border-neutral-200 px-5 sm:px-10">
					<a
						href="/"
						className="flex shrink-0 items-center gap-2"
					>
						<ShoppingCart size={26} strokeWidth={1.7} />
						<span className="text-xl font-bold tracking-tight">
							Bestbuy
						</span>
					</a>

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

				<div className="flex min-h-svh w-full items-center justify-center">
					<div className="w-full">
						{/* <ProductCard1 products={products} /> */}
						<section className="py-12">
							<div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
								<div className="mb-6 sm:mb-8 sm:pl-2">
									<Breadcrumbs />
								</div>

								<div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:gap-6 xl:grid-cols-5 xl:grid-cols-6x">
									{displayedProducts.map(
										(product) => (
											<Card
												key={
													product.id
												}
												className="flex flex-col gap-4 overflow-hidden rounded-lg py-4 shadow-none transition-shadow duration-300 hover:shadow-md"
											>
												<Link
													href={`/categories/${category}/${product.slug}`}
												>
													<CardContent className="flex flex-1 flex-col gap-4 px-4">
														<div className="aspect-square overflow-hidden rounded-md">
															<img
																src={
																	product.image
																}
																alt={
																	product.title
																}
																className="size-full rounded-md object-contain dark:brightness-[0.95] dark:invert"
																loading="lazy"
																width={
																	400
																}
																height={
																	400
																}
															/>
														</div>

														<div className="flex flex-1 flex-col">
															<h2 className="mb-1 font-medium text-balance text-lg">
																{
																	product.title
																}
															</h2>
															<div className="mt-auto flex items-baseline gap-2">
																<p className="font-semibold">
																	$
																	{product.price.toFixed(
																		2,
																	)}
																</p>
																{product.originalPrice && (
																	<p className="text-muted-foreground text-sm line-through md:text-base xl:text-sm 2xl:text-base">
																		$
																		{product.originalPrice.toFixed(
																			2,
																		)}
																	</p>
																)}
															</div>
														</div>
													</CardContent>
												</Link>

												<CardFooter className="px-3 md:px-4 mt-auto pt-0 bg-transparent border-t-0">
													<Button
														variant="outline"
														size="sm"
														className="h-8 px-3 text-xs w-full cursor-pointer text-sm"
													>
														Add
														to
														Cart
													</Button>
												</CardFooter>
											</Card>
										),
									)}
								</div>
							</div>
						</section>
					</div>
				</div>
			</div>
		</main>
	);
}
