<script lang="ts" module>
	// Animated status glyphs, one per request state.
	export type StatusKey = 'pending' | 'upcoming' | 'searching' | 'downloading' | 'importing' | 'processing' | 'ready' | 'failed' | 'declined';
	type Glyph = { fill?: string; d: string; move?: string; mark?: string };
	// fill is the faint backing shape, d the outline, move the part that animates, mark the check that draws in.
	// The shapes are Phosphor Icons, the same set as Icon.svelte.
	const CIRCLE = 'M224,128a96,96,0,1,1-96-96A96,96,0,0,1,224,128Z';
	const glyphs: Record<StatusKey, Glyph> = {
		pending: { fill: CIRCLE, d: 'M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216Zm64-88a8,8,0,0,1-8,8H128a8,8,0,0,1-8-8V72a8,8,0,0,1,16,0v48h48A8,8,0,0,1,192,128Z' },
		upcoming: { fill: 'M216,48V88H40V48a8,8,0,0,1,8-8H208A8,8,0,0,1,216,48Z', d: 'M208,32H184V24a8,8,0,0,0-16,0v8H88V24a8,8,0,0,0-16,0v8H48A16,16,0,0,0,32,48V208a16,16,0,0,0,16,16H208a16,16,0,0,0,16-16V48A16,16,0,0,0,208,32ZM72,48v8a8,8,0,0,0,16,0V48h80v8a8,8,0,0,0,16,0V48h24V80H48V48ZM208,208H48V96H208V208Z' },
		searching: { fill: 'M192,112a80,80,0,1,1-80-80A80,80,0,0,1,192,112Z', d: '', move: 'M229.66,218.34,179.6,168.28a88.21,88.21,0,1,0-11.32,11.31l50.06,50.07a8,8,0,0,0,11.32-11.32ZM40,112a72,72,0,1,1,72,72A72.08,72.08,0,0,1,40,112Z' },
		downloading: { fill: 'M40,144H216v64H40Z', d: 'M224,144v64a8,8,0,0,1-8,8H40a8,8,0,0,1-8-8V144a8,8,0,0,1,16,0v56H208V144a8,8,0,0,1,16,0Z', move: 'M122.34,149.66a8,8,0,0,0,11.32,0l40-40a8,8,0,0,0-11.32-11.32L136,124.69V32a8,8,0,0,0-16,0v92.69L93.66,98.34a8,8,0,0,0-11.32,11.32Z' },
		importing: { fill: 'M128,129.09V232a8,8,0,0,1-3.84-1l-88-48.18a8,8,0,0,1-4.16-7V80.18a8,8,0,0,1,.7-3.25Z', d: 'M223.68,66.15,135.68,18a15.88,15.88,0,0,0-15.36,0l-88,48.17a16,16,0,0,0-8.32,14v95.64a16,16,0,0,0,8.32,14l88,48.17a15.88,15.88,0,0,0,15.36,0l88-48.17a16,16,0,0,0,8.32-14V80.18A16,16,0,0,0,223.68,66.15ZM128,32l80.34,44-29.77,16.3-80.35-44ZM128,120,47.66,76l33.9-18.56,80.34,44ZM40,90l80,43.78v85.79L40,175.82Zm176,85.78h0l-80,43.79V133.82l32-17.51V152a8,8,0,0,0,16,0V107.55L216,90v85.77Z' },
		processing: { d: '', move: 'M232,128a104,104,0,0,1-208,0c0-41,23.81-78.36,60.66-95.27a8,8,0,0,1,6.68,14.54C60.15,61.59,40,93.27,40,128a88,88,0,0,0,176,0c0-34.73-20.15-66.41-51.34-80.73a8,8,0,0,1,6.68-14.54C208.19,49.64,232,87,232,128Z' },
		ready: { fill: CIRCLE, d: 'M232,128A104,104,0,1,1,128,24,104.11,104.11,0,0,1,232,128Zm-16,0a88,88,0,1,0-88,88A88.1,88.1,0,0,0,216,128Z', mark: 'M173.66,98.34a8,8,0,0,1,0,11.32l-56,56a8,8,0,0,1-11.32,0l-24-24a8,8,0,0,1,11.32-11.32L112,148.69l50.34-50.35A8,8,0,0,1,173.66,98.34Z' },
		failed: { fill: CIRCLE, d: 'M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216Zm-8-80V80a8,8,0,0,1,16,0v56a8,8,0,0,1-16,0Zm20,36a12,12,0,1,1-12-12A12,12,0,0,1,140,172Z' },
		declined: { fill: CIRCLE, d: 'M165.66,101.66,139.31,128l26.35,26.34a8,8,0,0,1-11.32,11.32L128,139.31l-26.34,26.35a8,8,0,0,1-11.32-11.32L116.69,128,90.34,101.66a8,8,0,0,1,11.32-11.32L128,116.69l26.34-26.35a8,8,0,0,1,11.32,11.32ZM232,128A104,104,0,1,1,128,24,104.11,104.11,0,0,1,232,128Zm-16,0a88,88,0,1,0-88,88A88.1,88.1,0,0,0,216,128Z' }
	};
	// Unknown words fall back to the busy spinner rather than a blank icon.
	export function statusKey(word: string): StatusKey {
		const w = word.split(' · ')[0].trim().toLowerCase();
		return (w in glyphs ? w : 'processing') as StatusKey;
	}
</script>

<script lang="ts">
	let { status, size = 16, motion = true }: { status: StatusKey; size?: number; motion?: boolean } = $props();
	const g = $derived(glyphs[status]);
</script>

<svg class="si si-{status}" class:si-motion={motion} width="{size / 16}rem" height="{size / 16}rem" viewBox="0 0 256 256" fill="currentColor" stroke="currentColor" stroke-width="8" stroke-linejoin="round" aria-hidden="true">
	{#if g.fill}<path class="si-fill" class:si-move={status === 'searching'} d={g.fill} stroke="none" />{/if}
	{#if g.d}<path d={g.d} />{/if}
	{#if g.move}<path class="si-move" d={g.move} />{/if}
	{#if g.mark}<path class="si-mark" d={g.mark} />{/if}
</svg>

<style>
	.si { display: block; flex: none; overflow: visible; }
	.si-fill { opacity: 0.2; }
	/* view-box origin lets the glyph part spin around the icon centre */
	.si-move { transform-box: view-box; transform-origin: 128px 128px; }
	/* motion only for people who have not asked to reduce it */
	@media (prefers-reduced-motion: no-preference) {
		.si-motion.si-downloading .si-move { animation: si-nudge 1.6s cubic-bezier(0.45, 0, 0.55, 1) infinite; }
		.si-motion.si-searching .si-move { transform-origin: 112px 112px; animation: si-sweep 2.4s ease-in-out infinite; }
		.si-motion.si-processing .si-move { animation: si-spin 1.6s linear infinite; }
		.si-motion.si-ready .si-mark { clip-path: inset(0 100% 0 0); animation: si-draw 520ms cubic-bezier(0.22, 1, 0.36, 1) 120ms forwards; }
	}
	@keyframes si-nudge { 0%, 100% { transform: translateY(-10px); } 50% { transform: translateY(16px); } }
	@keyframes si-sweep { 0%, 100% { transform: translate(-10px, 0) rotate(-8deg); } 50% { transform: translate(10px, 5px) rotate(8deg); } }
	@keyframes si-spin { to { transform: rotate(360deg); } }
	@keyframes si-draw { to { clip-path: inset(0); } }
</style>
