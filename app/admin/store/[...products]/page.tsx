"use client";

import {
	columnFilteringFeature,
	columnVisibilityFeature,
	createColumnHelper,
	createFilteredRowModel,
	createSortedRowModel,
	filterFn_equalsString,
	globalFilteringFeature,
	rowSelectionFeature,
	rowSortingFeature,
	sortFn_alphanumeric,
	sortFn_basic,
	sortFn_text,
	tableFeatures,
	useTable,
	type Column,
	type ColumnFiltersState,
	type RowSelectionState,
	type SortingState,
} from "@tanstack/react-table";
import {
	ArrowUpDown,
	ExternalLink,
	FileEdit,
	Search,
	Star,
} from "lucide-react";
import { useState } from "react";

import { AdminBreadcrumbs } from "@/components/bread-crumb";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import { cn, getInitials } from "@/lib/utils";
import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export type Product = {
	id: string;
	name: string;
	brand: string;
	category: "Audio" | "Laptops" | "Smartphones" | "Tablets";
	image: string;
	details: string;
	price: number;
	rating: number;
	reviews: number;
	stock: "In Stock" | "Low Stock" | "Out of Stock";
};

// Sample data. Replace with your API data and put your images in /public/products.
const sampleProducts: Product[] = [
	{
		id: "1",
		name: "AirPods Pro (3rd gen)",
		brand: "Apple",
		category: "Audio",
		image: "/products/airpods-pro.jpg",
		details: "Active Noise Cancellation, USB-C",
		price: 249.99,
		rating: 4.6,
		reviews: 523,
		stock: "In Stock",
	},
	{
		id: "2",
		name: "Dell XPS 13 Plus",
		brand: "Dell",
		category: "Laptops",
		image: "/products/dell-xps-13.jpg",
		details: "Intel i7, 16GB RAM, 1TB SSD",
		price: 1299.99,
		rating: 4.6,
		reviews: 89,
		stock: "In Stock",
	},
	{
		id: "3",
		name: "MacBook Pro 14-inch",
		brand: "Apple",
		category: "Laptops",
		image: "/products/macbook-pro-14.jpg",
		details: "M3 Pro, 18GB RAM, 512GB SSD",
		price: 1999.99,
		rating: 4.8,
		reviews: 156,
		stock: "In Stock",
	},
	{
		id: "4",
		name: "Samsung Galaxy S24 Ultra",
		brand: "Samsung",
		category: "Smartphones",
		image: "/products/galaxy-s24.jpg",
		details: "Snapdragon 8 Gen 3, 256GB",
		price: 1199.99,
		rating: 4.7,
		reviews: 312,
		stock: "Out of Stock",
	},
	{
		id: "5",
		name: "Samsung Galaxy Tab S9",
		brand: "Samsung",
		category: "Tablets",
		image: "/products/galaxy-tab-s9.jpg",
		details: "Snapdragon 8 Gen 2, 12GB RAM",
		price: 799.99,
		rating: 4.5,
		reviews: 167,
		stock: "In Stock",
	},
	{
		id: "6",
		name: "iPad Pro 12.9-inch",
		brand: "Apple",
		category: "Tablets",
		image: "/products/ipad-pro.jpg",
		details: "M2, 8GB RAM, 256GB",
		price: 1099.99,
		rating: 4.7,
		reviews: 234,
		stock: "Low Stock",
	},
	{
		id: "7",
		name: "iPhone 15 Pro",
		brand: "Apple",
		category: "Smartphones",
		image: "/products/iphone-15-pro.jpg",
		details: "A17 Pro, 128GB, Titanium",
		price: 999.99,
		rating: 4.9,
		reviews: 445,
		stock: "In Stock",
	},
];

// v9: register only the features this table uses. Keep this outside the component.
const features = tableFeatures({
	columnFilteringFeature,
	globalFilteringFeature,
	rowSortingFeature,
	rowSelectionFeature,
	columnVisibilityFeature,
	filteredRowModel: createFilteredRowModel(),
	sortedRowModel: createSortedRowModel(),
});

type MyCol = Column<typeof features, Product, unknown>;

const columnHelper = createColumnHelper<typeof features, Product>();
const columns = columnHelper.columns([
	columnHelper.display({
		id: "select",
		enableSorting: false,
		header: ({ table }) => (
			<Checkbox
				aria-label="Select all products"
				checked={
					table.getIsAllRowsSelected() ||
					table.getIsSomeRowsSelected()
				}
				onCheckedChange={(v) =>
					table.toggleAllRowsSelected(!!v)
				}
			/>
		),
		cell: ({ row }) => (
			<Checkbox
				aria-label={`Select ${row.original.name}`}
				checked={row.getIsSelected()}
				onCheckedChange={(v) => row.toggleSelected(!!v)}
			/>
		),
	}),
	columnHelper.accessor("name", {
		header: "Product",
		sortFn: sortFn_text,
		cell: ({ row }) => {
			const item = row.original;
			return (
				<div className="flex items-center gap-4">
					<Avatar>
						<AvatarImage
							src={
								item?.image ??
								"/placeholder.svg"
							}
							alt={`Alt for ${item.name}`}
							className="grayscale size-14 shrink-0 rounded-md bg-neutral-100 object-cover"
						/>
						<AvatarFallback>
							{getInitials(item.name)}
						</AvatarFallback>
					</Avatar>

					<div>
						<Link href={`/admin/e/product/${item.id}`}>
							<p className="font-medium">
								{item.name}
							</p>
							<p className="text-muted-foreground">
								{item.brand} • {item.category}
							</p>
						</Link>
					</div>
				</div>
			);
		},
	}),
	columnHelper.accessor("category", { filterFn: filterFn_equalsString }),
	columnHelper.accessor("details", {
		sortFn: sortFn_alphanumeric,
		header: ({ column }) => (
			<SortHeader column={column as MyCol} title="Details" />
		),
		cell: ({ row }) => (
			<span className="text-muted-foreground">
				{row.original.details}
			</span>
		),
	}),
	columnHelper.accessor("price", {
		sortFn: sortFn_basic,
		header: ({ column }) => (
			<SortHeader column={column as MyCol} title="Price" />
		),
		cell: ({ row }) => (
			<span className="font-semibold tabular-nums">
				${row.original.price.toFixed(2)}
			</span>
		),
	}),
	columnHelper.accessor("rating", {
		sortFn: sortFn_basic,
		header: ({ column }) => (
			<SortHeader column={column as MyCol} title="Rating" />
		),
		cell: ({ row: { original: p } }) => (
			<div className="flex items-center gap-2.5">
				<div className="flex" aria-hidden>
					{[1, 2, 3, 4, 5].map((n) => (
						<Star
							key={n}
							className={cn(
								"size-3.5",
								n <= Math.floor(p.rating) &&
									"fill-current",
							)}
						/>
					))}
				</div>
				<span className="text-muted-foreground">
					{p.rating} ({p.reviews})
				</span>
			</div>
		),
	}),
	columnHelper.accessor("stock", {
		sortFn: sortFn_basic,
		header: () => <div className="text-center">Stock</div>,
		cell: ({ row }) => (
			<div className="text-center">
				<Badge
					variant="outline"
					className={cn(
						"rounded-full px-2.5 py-1",
						stockStyles[row.original.stock],
					)}
				>
					{row.original.stock}
				</Badge>
			</div>
		),
	}),
	columnHelper.display({
		id: "actions",
		header: () => <div className="text-center">Actions</div>,
		cell: () => {
			return (
				<div className="flex justify-center gap-1">
					<Button size="icon" variant="outline">
						<ExternalLink />
					</Button>
				</div>
			);
		},
	}),
]);

const stockStyles: Record<Product["stock"], string> = {
	"In Stock": "border-transparent bg-neutral-100 text-neutral-900",
	"Low Stock": "border-neutral-200 bg-white text-neutral-900",
	"Out of Stock": "border-transparent bg-red-100 text-red-700",
};

function SortHeader({ column, title }: { column: MyCol; title: string }) {
	return (
		<Button
			variant="ghost"
			className="-ml-3 h-8 px-3"
			onClick={column.getToggleSortingHandler()}
		>
			{title}
			<ArrowUpDown className="ml-1 size-4" />
		</Button>
	);
}

type Props = {
	products?: Product[];
};

export default function ProductListTable({ products = sampleProducts }: Props) {
	const [sorting, setSorting] = useState<SortingState>([
		{ id: "name", desc: false },
	]);
	const [search, setSearch] = useState("");
	const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>(
		[],
	);
	const [rowSelection, setRowSelection] = useState<RowSelectionState>({});

	const table = useTable({
		features,
		data: products,
		columns,
		state: {
			sorting,
			globalFilter: search,
			columnFilters,
			rowSelection,
		},
		initialState: { columnVisibility: { category: false } },
		getRowId: (p) => p.id,
		onSortingChange: setSorting,
		onGlobalFilterChange: setSearch,
		onColumnFiltersChange: setColumnFilters,
		onRowSelectionChange: setRowSelection,
		globalFilterFn: (row, _columnId, value: string) =>
			`${row.original.name} ${row.original.brand}`
				.toLowerCase()
				.includes(value.trim().toLowerCase()),
	});

	const rows = table.getRowModel().rows;
	const sort = sorting[0];

	return (
		<div className="space-y-7 p-5 sm:px-10">
			<div className="sm:hidden">
				<div className="mb-6 sm:mt-6 sm:mb-12 sm:pl-2">
					<AdminBreadcrumbs />
				</div>

				<div className="flex flex-col gap-5 sm:flex-row">
					<div className="ml-auto flex items-center gap-x-2.5">
						<div className="relative w-full max-w-xlx">
							<Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
							<Input
								aria-label="Search products"
								placeholder="Search products or brands..."
								className="pl-9 h-9"
								value={search}
								onChange={(e) =>
									setSearch(e.target.value)
								}
							/>
						</div>
						<Button size="lg">Create product</Button>
					</div>
				</div>
			</div>

			<div className="hidden  mb-6 sm:mt-6 sm:mb-12 sm:pl-2 sm:flex items-center">
				<AdminBreadcrumbs />
				<div className="ml-auto flex items-center gap-x-2.5">
					<div className="relative w-full max-w-xlx">
						<Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
						<Input
							aria-label="Search products"
							placeholder="Search products or brands..."
							className="pl-9 h-9"
							value={search}
							onChange={(e) =>
								setSearch(e.target.value)
							}
						/>
					</div>
					<Link href="/admin/n/product">
						<Button size="lg">Create product</Button>
					</Link>
				</div>
			</div>
			{/*
			 */}

			<div className="overflow-hidden rounded-lg border">
				<Table className="min-w-[1100px]">
					<TableHeader>
						{table.getHeaderGroups().map((group) => (
							<TableRow key={group.id}>
								{group.headers.map((header) => (
									<TableHead
										key={header.id}
										className="h-12 px-5"
									>
										<table.FlexRender
											header={
												header
											}
										/>
									</TableHead>
								))}
							</TableRow>
						))}
					</TableHeader>
					<TableBody>
						{rows.length ? (
							rows.map((row) => (
								<TableRow
									key={row.id}
									data-state={
										row.getIsSelected()
											? "selected"
											: undefined
									}
								>
									{row
										.getVisibleCells()
										.map((cell) => (
											<TableCell
												key={
													cell.id
												}
												className="px-5 py-2.5"
											>
												<table.FlexRender
													cell={
														cell
													}
												/>
											</TableCell>
										))}
								</TableRow>
							))
						) : (
							<TableRow>
								<TableCell
									colSpan={
										table.getVisibleLeafColumns()
											.length
									}
									className="h-24 text-center text-muted-foreground"
								>
									No products match. Try
									another search or
									category.
								</TableCell>
							</TableRow>
						)}
					</TableBody>
				</Table>
			</div>

			<div className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground">
				<p>
					Showing {rows.length} of {products.length}{" "}
					products
				</p>
				<div className="flex items-center gap-5">
					{sort && (
						<p>
							Sort by: {sort.id} (
							{sort.desc ? "desc" : "asc"})
						</p>
					)}
				</div>
			</div>
		</div>
	);
}
