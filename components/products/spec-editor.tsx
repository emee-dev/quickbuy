"use client";
import type { ClipboardEvent } from "react";
import { ArrowDown, ArrowUp, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { ProductSpec } from "./types";

export type SpecRow = { key: string; label: string; value: string };
export type SpecGroup = { id: string; label: string; rows: SpecRow[] }; // id "" = ungrouped

const uid = () => crypto.randomUUID();
const newRow = (label = "", value = ""): SpecRow => ({ key: uid(), label, value });

export function toGroups(specs: ProductSpec[] = []): SpecGroup[] {
	const groups: SpecGroup[] = [{ id: "", label: "", rows: [] }];
	for (const s of specs) if ("type" in s) groups.push({ id: s.id, label: s.label, rows: [] });
	for (const s of specs)
		if (!("type" in s)) (groups.find((g) => g.id === (s.groupId ?? "")) ?? groups[0]).rows.push(newRow(s.label, s.value));
	return groups;
}

export const toSpecs = (groups: SpecGroup[]): ProductSpec[] =>
	groups.flatMap((g) => {
		const rows = g.rows.filter((r) => r.label.trim() && r.value.trim())
			.map((r) => ({ label: r.label.trim(), value: r.value.trim(), ...(g.id && { groupId: g.id }) }));
		return g.id && rows.length ? [{ type: "group" as const, id: g.id, label: g.label.trim() }, ...rows] : rows;
	});

export function SpecsEditor({ groups, onChange }: { groups: SpecGroup[]; onChange: (g: SpecGroup[]) => void }) {
	const setRows = (id: string, rows: SpecRow[]) => onChange(groups.map((g) => (g.id === id ? { ...g, rows } : g)));

	// Pasting several "Label: value" lines creates one row per line
	function paste(e: ClipboardEvent, g: SpecGroup, i: number) {
		const lines = e.clipboardData.getData("text").split("\n").filter((l) => l.trim());
		if (lines.length < 2) return;
		e.preventDefault();
		const added = lines.map((l) => {
			const [label, ...rest] = l.split(/[:\t]/);
			return newRow(label.trim(), rest.join(":").trim());
		});
		const kept = g.rows.filter((r, n) => n !== i || r.label || r.value);
		setRows(g.id, [...kept, ...added]);
	}

	function move(g: SpecGroup, i: number, by: number) {
		const rows = [...g.rows];
		if (!rows[i + by]) return;
		[rows[i], rows[i + by]] = [rows[i + by], rows[i]];
		setRows(g.id, rows);
	}

	return (
		<div className="space-y-4">
			<p className="text-xs text-muted-foreground">Tip: paste several “Label: value” lines into a label field to add them all.</p>
			{groups.map((g) => (
				<div key={g.id} className="space-y-2 rounded-lg border p-3">
					{g.id ? (
						<div className="flex gap-2">
							<Input aria-label="Group name" placeholder="Group name, e.g. Good to know" className="font-medium" value={g.label}
								onChange={(e) => onChange(groups.map((x) => (x.id === g.id ? { ...x, label: e.target.value } : x)))} />
							<Button type="button" variant="ghost" size="icon" aria-label="Ungroup" title="Remove group, keep its specs"
								onClick={() => onChange(groups.filter((x) => x.id !== g.id).map((x) => (x.id ? x : { ...x, rows: [...x.rows, ...g.rows] })))}><X /></Button>
						</div>
					) : <p className="text-sm font-medium">General</p>}
					{g.rows.map((r, i) => (
						<div key={r.key} className="flex flex-wrap gap-2 sm:flex-nowrap">
							{(["label", "value"] as const).map((k) => (
								<Input key={k} aria-label={`Spec ${k}`} placeholder={k === "label" ? "Weight" : "248 g"} value={r[k]}
									onPaste={k === "label" ? (e) => paste(e, g, i) : undefined}
									onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); setRows(g.id, [...g.rows, newRow()]); } }}
									onChange={(e) => setRows(g.id, g.rows.map((x) => (x.key === r.key ? { ...x, [k]: e.target.value } : x)))} />
							))}
							<Button type="button" variant="ghost" size="icon" aria-label="Move up" disabled={i === 0} onClick={() => move(g, i, -1)}><ArrowUp /></Button>
							<Button type="button" variant="ghost" size="icon" aria-label="Move down" disabled={i === g.rows.length - 1} onClick={() => move(g, i, 1)}><ArrowDown /></Button>
							<Button type="button" variant="ghost" size="icon" aria-label="Remove spec" onClick={() => setRows(g.id, g.rows.filter((x) => x.key !== r.key))}><X /></Button>
						</div>
					))}
					<Button type="button" variant="ghost" size="sm" onClick={() => setRows(g.id, [...g.rows, newRow()])}><Plus /> Add spec</Button>
				</div>
			))}
			<Button type="button" variant="outline" onClick={() => onChange([...groups, { id: uid(), label: "", rows: [newRow()] }])}><Plus /> Add group</Button>
		</div>
	);
}