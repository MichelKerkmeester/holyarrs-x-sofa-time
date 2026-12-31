<script lang="ts">
	// A part-filled ring, the craft of the Untitled UI progress circle with our
	// tokens: one track circle and one fill circle whose dash offset sets how
	// far along it is. The fill starts at twelve o'clock and grows clockwise.
	// Right to left it mirrors, so it grows from the start edge. Without a
	// label the ring is decorative and hides from the accessibility tree.
	let {
		value,
		size = 40,
		stroke = 3,
		tone = 'info',
		label,
		children
	}: {
		value: number;
		size?: number;
		stroke?: number;
		tone?: 'info' | 'wait' | 'fail' | 'ok' | 'muted';
		label?: string;
		children?: import('svelte').Snippet;
	} = $props();

	const pct = $derived(Math.max(0, Math.min(100, Number.isFinite(value) ? value : 0)));
	const r = 50 - stroke / 2;
	const toneColor = $derived(
		tone === 'muted' ? 'var(--text-faint)' : tone === 'ok' ? 'var(--ok)' : tone === 'wait' ? 'var(--wait)' : tone === 'fail' ? 'var(--fail)' : 'var(--info)'
	);
</script>

<span class="ring" style="width: {size}px; height: {size}px;">
	<svg
		viewBox="0 0 100 100"
		width={size}
		height={size}
		role={label ? 'progressbar' : undefined}
		aria-label={label}
		aria-hidden={label ? undefined : 'true'}
		aria-valuemin={label ? 0 : undefined}
		aria-valuemax={label ? 100 : undefined}
		aria-valuenow={label ? Math.round(pct) : undefined}
	>
		<circle cx="50" cy="50" {r} fill="none" stroke="var(--surface-3)" stroke-width={stroke} />
		<circle
			cx="50"
			cy="50"
			{r}
			fill="none"
			stroke={toneColor}
			stroke-width={stroke}
			stroke-linecap="round"
			pathLength="100"
			stroke-dasharray="100"
			stroke-dashoffset={100 - pct}
			transform="rotate(-90 50 50)"
			class="fill"
		/>
	</svg>
	{#if children}<span class="in">{@render children()}</span>{/if}
</span>

<style>
	.ring { position: relative; display: inline-grid; place-items: center; flex: none; }
	svg { display: block; }
	.fill { transition: stroke-dashoffset var(--dur-slow) var(--ease-out); }
	/* Right to left: the fill grows from the right, like the app's bars. */
	:global([dir='rtl']) .fill { transform: rotate(90deg) scaleX(-1); transform-box: fill-box; transform-origin: center; }
	.in { position: absolute; inset: 0; display: grid; place-items: center; }
</style>
