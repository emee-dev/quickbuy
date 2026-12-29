"use client";
import { useState } from "react";
import { Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import type { CategorySize, HexColor } from "./types";

export type ColorDraft = { key: string; name: string; hex: HexColor | "" };
export type Attributes = {
	hasSizes: boolean;
	sizes: CategorySize[];
	hasColors: boolean;
	colors: ColorDraft[];
};

export function PhysicalAttributes({
	value,
	onChange,
	sizesError,
	colorsError,
}: {
	value: Attributes;
	onChange: (next: Attributes) => void;
	sizesError?: string;
	colorsError?: string;
}) {
	const [draft, setDraft] = useState("");
	const { hasSizes, sizes, hasColors, colors } = value;
	const patch = (p: Partial<Attributes>) => onChange({ ...value, ...p });
	const updateColor = (key: string, p: Partial<ColorDraft>) =>
		patch({
			colors: colors.map((c) =>
				c.key === key ? { ...c, ...p } : c,
			),
		});

	function addSizes() {
		const next = draft
			.split(",")
			.map((s) => s.trim())
			.filter(Boolean)
			.map(
				(s): CategorySize =>
					Number.isFinite(Number(s))
						? Number(s)
						: s.toUpperCase(),
			);
		patch({ sizes: [...new Set([...sizes, ...next])] });
		setDraft("");
	}

	return (
		<Card>
			<CardHeader>
				<CardTitle>Physical attributes</CardTitle>
			</CardHeader>
			<CardContent className="space-y-5">
				<div className="flex items-center gap-2">
					<Switch
						id="has-sizes"
						checked={hasSizes}
						onCheckedChange={(v) =>
							patch({ hasSizes: v })
						}
					/>
					<Label htmlFor="has-sizes">Sizes</Label>
				</div>
				{hasSizes && (
					<div className="space-y-3">
						<div className="flex gap-2">
							<Input
								aria-label="New size"
								placeholder="39, 40 or XL"
								value={draft}
								onChange={(e) =>
									setDraft(e.target.value)
								}
								onKeyDown={(e) => {
									if (e.key === "Enter") {
										e.preventDefault();
										addSizes();
									}
								}}
							/>
							<Button
								type="button"
								variant="outline"
								onClick={addSizes}
							>
								Add
							</Button>
						</div>
						<div className="flex flex-wrap gap-2">
							{sizes.map((s) => (
								<Button
									key={s}
									type="button"
									variant="secondary"
									size="sm"
									aria-label={`Remove size ${s}`}
									onClick={() =>
										patch({
											sizes: sizes.filter(
												(x) =>
													x !==
													s,
											),
										})
									}
								>
									{s} <X />
								</Button>
							))}
						</div>
						{sizesError && (
							<p className="text-xs text-destructive">
								{sizesError}
							</p>
						)}
					</div>
				)}
				<div className="flex items-center gap-2">
					<Switch
						id="has-colors"
						checked={hasColors}
						onCheckedChange={(v) =>
							patch({ hasColors: v })
						}
					/>
					<Label htmlFor="has-colors">Colors</Label>
				</div>
				{hasColors && (
					<div className="space-y-3">
						{colors.map((c) => (
							<div
								key={c.key}
								className="flex items-center gap-2"
							>
								<Input
									type="color"
									aria-label="Pick color"
									className="w-14 shrink-0 p-1"
									value={c.hex || "#000000"}
									onChange={(e) =>
										updateColor(c.key, {
											hex: e.target
												.value as HexColor,
										})
									}
								/>
								<Input
									aria-label="Color name"
									placeholder="Navy"
									value={c.name}
									onChange={(e) =>
										updateColor(c.key, {
											name: e.target
												.value,
										})
									}
								/>
								<span className="w-20 shrink-0 text-xs text-muted-foreground">
									{c.hex || "Not picked"}
								</span>
								<Button
									type="button"
									variant="ghost"
									size="icon"
									aria-label={`Remove ${c.name || "color"}`}
									onClick={() =>
										patch({
											colors: colors.filter(
												(x) =>
													x.key !==
													c.key,
											),
										})
									}
								>
									<X />
								</Button>
							</div>
						))}
						<Button
							type="button"
							variant="outline"
							onClick={() =>
								patch({
									colors: [
										...colors,
										{
											key: `${Date.now()}`,
											name: "",
											hex: "",
										},
									],
								})
							}
						>
							<Plus /> Add color
						</Button>
						{colorsError && (
							<p className="text-xs text-destructive">
								{colorsError}
							</p>
						)}
					</div>
				)}
			</CardContent>
		</Card>
	);
}
