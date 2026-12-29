import { CategoryList } from "@/components/categories-list";
import { Heart, ShoppingCart, UserRound } from "lucide-react";
import Link from "next/link";

export default function CategoriesPage() {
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

				<CategoryList />
			</div>
		</div>
	);
}
