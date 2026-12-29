import type { ReactNode } from "react";

export function CategoryShell({
	title,
	children,
}: {
	title: string;
	children: ReactNode;
}) {
	return (
		<>
			<h1 className="mx-auto max-w-5xl px-5 py-6 text-2xl font-bold tracking-tight sm:px-10">
				{title}
			</h1>
			{children}
		</>
	);
}
