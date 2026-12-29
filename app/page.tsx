import { Button } from "@/components/ui/button";
import {
	Check,
	ChevronRight,
	Heart,
	RefreshCw,
	Search,
	Shield,
	ShoppingCart,
	Star,
	Truck,
	UserRound,
} from "lucide-react";
import CategoryCollage from "../components/collage";
import Link from "next/link";
import Image from "next/image";

const benefits = [
	{
		label: "Premium Products",
		value: "10k+",
		icon: Check,
	},
	{
		label: "Pay on delivery",
		value: "Reliable",
		icon: Truck,
	},
	{
		label: "Secure Checkout",
		value: "100% Safe",
		icon: Shield,
	},
	{
		label: "Easy Returns",
		value: "30 Days",
		icon: RefreshCw,
	},
];

export default function StoreLandingPage() {
	return (
		<main className="min-h-screen bg-white p-2 sm:p-3">
			<div className="min-h-[calc(100vh-16px)] overflow-hidden rounded-lg border border-neutral-200">
				{/* Navigation */}
				<header className="flex h-16 items-center justify-between gap-5 border-b border-neutral-200 px-5 sm:px-10">
					<a
						href="/"
						className="flex shrink-0 items-center gap-2"
					>
						<ShoppingCart size={26} strokeWidth={1.7} />
						<span className="text-xl font-bold tracking-tight">
							Quickbuy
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

				{/* Hero */}
				<section className="mx-auto max-w-[1440px] px-5 py-12 sm:px-10 lg:px-16 lg:py-20">
					<div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-12">
						{/* Hero content - left */}
						<div className="order-1">
							<a
								href="#"
								className="mb-8 inline-flex items-center gap-2 rounded-lg bg-neutral-100 px-4 py-2 text-sm font-medium transition-colors hover:bg-neutral-200"
							>
								Summer Collection 2024
								<ChevronRight size={15} />
							</a>

							<h1 className="max-w-2xl text-5xl font-bold leading-[1.05] tracking-[-0.055em] sm:text-6xl xl:text-[72px]">
								Elevate Your Style with Our
								Latest Collection
							</h1>

							<p className="mt-7 max-w-xl text-base leading-[1.85] text-neutral-500 sm:text-lg">
								Discover handpicked fashion that
								combines comfort, quality, and
								style. Shop the season's
								must-haves with free shipping on
								orders over $50.
							</p>

							<div className="mt-7 flex flex-wrap items-center gap-4">
								<Link href="/categories">
									<Button className="inline-flex items-center gap-2 h-10 rounded-lg bg-neutral-900 px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-neutral-700">
										Shop Now
										<ChevronRight
											size={17}
										/>
									</Button>
								</Link>
							</div>

							{/* Social proof */}
							<div className="mt-12">
								<p className="text-sm text-neutral-500">
									Trusted by 15,000+
									customers across the
									country
								</p>

								<div className="mt-3 flex items-center gap-3">
									<div className="flex -space-x-2">
										{[
											"A",
											"J",
											"M",
											"S",
											"D",
										].map((name, i) => (
											<div
												key={
													name
												}
												className="flex size-9 items-center justify-center rounded-full border-2 border-white bg-neutral-200 text-xs font-bold text-neutral-700"
												style={{
													backgroundColor:
														[
															"#e5e5e5",
															"#d4d4d4",
															"#f5f5f5",
															"#a3a3a3",
															"#e5e5e5",
														][
															i
														],
												}}
											>
												{name}
											</div>
										))}
									</div>

									<span className="text-sm text-neutral-500">
										+2.5k
									</span>

									<span className="flex items-center gap-1 text-sm text-neutral-500">
										<Star
											size={15}
											fill="currentColor"
										/>
										4.9/5
									</span>
								</div>
							</div>
						</div>

						{/* Hero image - right */}
						<div className="order-2">
							<div className="group relative h-[300px] overflow-hidden rounded-2xl bg-neutral-100 shadow-sm sm:h-[400px] lg:h-[385px] xl:h-[430px]">
								<Image
									src="/landing_placeholder.avif"
									alt="Summer fashion collection"
									fill
									preload
									sizes="(max-width: 768px) 100vw, 50vw"
									className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.04]"
								/>

								{/* Subtle image overlay */}
								<div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />

								{/* Collection badge */}
								<div className="absolute bottom-5 left-5 flex items-center gap-2 rounded-full border border-white/30 bg-white/90 px-4 py-2 backdrop-blur-md">
									<span className="size-2 rounded-full bg-green-600" />
									<span className="text-xs font-semibold tracking-wide text-neutral-900">
										NEW COLLECTION
									</span>
								</div>

								{/* Decorative corner label */}
								<div className="absolute right-5 top-5 rounded-full bg-white px-3 py-2 text-xs font-semibold text-neutral-900 shadow-sm">
									SS / 2027
								</div>
							</div>

							{/* Benefits */}
							<div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
								{benefits.map(
									({
										label,
										value,
										icon: Icon,
									}) => (
										<div
											key={label}
											className="flex min-h-[145px] flex-col items-start rounded-xl border border-neutral-200 bg-white p-4 transition-colors hover:border-neutral-400"
										>
											<div className="mb-3 flex size-9 items-center justify-center rounded-full bg-neutral-100">
												<Icon
													size={
														17
													}
													strokeWidth={
														1.8
													}
												/>
											</div>

											<span className="text-xs font-medium leading-tight text-neutral-500">
												{label}
											</span>

											<span className="mt-2 text-base font-bold tracking-tight text-neutral-950">
												{value}
											</span>
										</div>
									),
								)}
							</div>
						</div>
					</div>

					{/* Search */}
					<div className="mx-auto mt-16 max-w-3xl">
						<form
							action="/search"
							method="GET"
							className="flex h-14 items-center gap-3 rounded-2xl border border-neutral-200 px-4 shadow-sm transition-shadow focus-within:ring-2 focus-within:ring-neutral-200"
						>
							<Search
								size={19}
								className="shrink-0 text-neutral-500"
							/>

							<input
								type="search"
								name="q"
								placeholder="Search for products, brands, or categories..."
								className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-neutral-400 sm:text-base"
							/>

							<button
								type="submit"
								className="rounded-lg bg-neutral-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-neutral-700"
							>
								Search
							</button>
						</form>
					</div>
				</section>
				<section>
					<CategoryCollage />
				</section>
			</div>
		</main>
	);
}
