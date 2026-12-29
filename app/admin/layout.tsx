import { Button } from "@/components/ui/button";
import { ShoppingCart, UserRound } from "lucide-react";
import Link from "next/link";

const AdminLayout = ({ children }: LayoutProps<"/admin">) => {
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
							Bestbuy
						</span>
					</a>
					<div className="flex shrink-0 items-center gap-x-3">
						<Link href="/admin" className="">
							<Button
								variant="ghost"
								aria-label="Shopping cart"
							>
								Home
							</Button>{" "}
						</Link>
						<Button
							variant="outline"
							size="icon"
							aria-label="Account"
							className="rounded-full"
						>
							<UserRound />
						</Button>
					</div>
				</header>

				{children}
			</div>
		</main>
	);
};

export default AdminLayout;
