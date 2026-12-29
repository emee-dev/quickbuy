"use client";

import {
	Breadcrumb,
	BreadcrumbItem,
	BreadcrumbList,
	BreadcrumbPage,
	BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment } from "react";

export function Breadcrumbs({ name }: { name?: string }) {
	const segments = usePathname().split("/").filter(Boolean);

	return (
		<Breadcrumb>
			{/* One line on every screen; the current page truncates */}
			<BreadcrumbList className="flex-nowrap text-sm sm:text-base">
				<BreadcrumbItem className="shrink-0">
					<Link href="/" className="hover:text-neutral-950">
						Home
					</Link>
				</BreadcrumbItem>

				{segments.map((segment, i) => {
					const href = `/${segments.slice(0, i + 1).join("/")}`;
					const isLast = i === segments.length - 1;
					// Middle levels are hidden on phones
					const hide = isLast ? "" : "hidden sm:flex";

					return (
						<Fragment key={href}>
							<BreadcrumbSeparator
								className={hide}
							/>
							<BreadcrumbItem
								className={
									isLast
										? "min-w-0"
										: `shrink-0 ${hide}`
								}
							>
								{isLast ? (
									<BreadcrumbPage className="truncate capitalize">
										{name ?? segment}
									</BreadcrumbPage>
								) : (
									<Link
										href={href}
										className="capitalize hover:text-neutral-950"
									>
										{segment.replace(
											/-/g,
											" ",
										)}
									</Link>
								)}
							</BreadcrumbItem>
						</Fragment>
					);
				})}
			</BreadcrumbList>
		</Breadcrumb>
	);
}

export function AdminBreadcrumbs({ name }: { name?: string }) {
	const segments = usePathname()
		.split("/")
		.filter(Boolean)
		// Only render the individual categories.
		.filter((t) => !["admin", "store"].includes(t));

	return (
		<Breadcrumb>
			{/* One line on every screen; the current page truncates */}
			<BreadcrumbList className="flex-nowrap text-sm sm:text-base">
				<BreadcrumbItem className="shrink-0">
					<Link
						href="/admin"
						className="hover:text-neutral-950"
					>
						Home
					</Link>
				</BreadcrumbItem>

				{segments.map((segment, i) => {
					const href = `/${segments.slice(0, i + 1).join("/")}`;
					const isLast = i === segments.length - 1;
					// Middle levels are hidden on phones
					const hide = isLast ? "" : "hidden sm:flex";

					return (
						<Fragment key={href}>
							<BreadcrumbSeparator
								className={hide}
							/>
							<BreadcrumbItem
								className={
									isLast
										? "min-w-0"
										: `shrink-0 ${hide}`
								}
							>
								{isLast ? (
									<BreadcrumbPage className="truncate capitalize">
										{name ?? segment}
									</BreadcrumbPage>
								) : (
									<Link
										href={href}
										className="capitalize hover:text-neutral-950"
									>
										{segment.replace(
											/-/g,
											" ",
										)}
									</Link>
								)}
							</BreadcrumbItem>
						</Fragment>
					);
				})}
			</BreadcrumbList>
		</Breadcrumb>
	);
}
