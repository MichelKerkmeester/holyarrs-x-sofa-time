<script lang="ts">
	import type { Snippet } from 'svelte';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import type { SheetView } from './types.ts';

	let { view, children }: { view: SheetView; children: Snippet } = $props();
	let row = $state<HTMLElement>();
	let dragging = $state(false);

	// The score under the pointer: ten equal steps across the row, mirrored in right-to-left.
	function scoreAt(e: PointerEvent): number {
		if (!row) return 1;
		const r = row.getBoundingClientRect();
		let ratio = (e.clientX - r.left) / r.width;
		if (getComputedStyle(row).direction === 'rtl') ratio = 1 - ratio;
		return Math.min(10, Math.max(1, Math.floor(ratio * 10) + 1));
	}

	function down(e: PointerEvent, view: SheetView) {
		if (!e.isPrimary || e.button !== 0) return;
		row?.focus({ preventScroll: true });
		row?.setPointerCapture(e.pointerId);
		dragging = true;
		view.choose(scoreAt(e));
	}

	function move(e: PointerEvent, view: SheetView) {
		if (dragging && row?.hasPointerCapture(e.pointerId)) view.choose(scoreAt(e));
	}

	// The same walk as a slider: arrows step one point, Home and End jump to the ends.
	function keys(e: KeyboardEvent, view: SheetView) {
		const rtl = getComputedStyle(e.currentTarget as HTMLElement).direction === 'rtl';
		const step = e.key === 'ArrowUp' ? 1 : e.key === 'ArrowDown' ? -1 : e.key === 'ArrowRight' ? (rtl ? -1 : 1) : e.key === 'ArrowLeft' ? (rtl ? 1 : -1) : 0;
		if (e.key === 'Home') view.choose(1);
		else if (e.key === 'End') view.choose(10);
		else if (step) view.choose(view.score === undefined ? 5 : Math.min(10, Math.max(1, view.score + step)));
		else return;
		e.preventDefault();
	}
</script>

<div
	class="scale"
	bind:this={row}
	role="slider"
	tabindex="0"
	aria-label={t('requests.ratingSheet.pickScore')}
	aria-valuemin={1}
	aria-valuemax={10}
	aria-valuenow={view.score ?? 1}
	aria-valuetext={view.score ? t('requests.ratingSheet.chosen', { n: view.score, word: t(`requests.ratingSheet.word${view.score}`) }) : t('requests.ratingSheet.pickScore')}
	onpointerdown={(e) => down(e, view)}
	onpointermove={(e) => move(e, view)}
	onlostpointercapture={() => (dragging = false)}
	onpointerup={() => (dragging = false)}
	onpointercancel={() => (dragging = false)}
	onkeydown={(e) => keys(e, view)}
>
	{@render children()}
</div>

<style>
	.scale { display: grid; grid-template-columns: repeat(10, minmax(0, 1fr)); align-items: end; min-block-size: var(--tap); cursor: pointer; touch-action: none; border-radius: var(--r-btn); user-select: none; }
	.scale:focus-visible { outline: none; box-shadow: var(--focus-ring); }
</style>
