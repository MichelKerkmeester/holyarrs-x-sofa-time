<script lang="ts">
	// Plain text tabs, shared by the variants that switch with words instead
	// of pills. Arrow keys and Home and End move between tabs, and the picked
	// tab keeps the focus so the keyboard never loses its place. The idprefix
	// keeps every tab id unique when a page draws many panels.
	let {
		options,
		value = $bindable(),
		label,
		idprefix
	}: {
		options: { value: string; label: string }[];
		value: string;
		label: string;
		idprefix: string;
	} = $props();

	let buttons: HTMLButtonElement[] = $state([]);

	function pick(v: string, focus = false) {
		value = v;
		if (focus) buttons[options.findIndex((o) => o.value === v)]?.focus();
	}

	function key(e: KeyboardEvent, i: number) {
		const n = options.length;
		const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
		if (e.key === 'Home') {
			e.preventDefault();
			pick(options[0].value, true);
			return;
		}
		if (e.key === 'End') {
			e.preventDefault();
			pick(options[n - 1].value, true);
			return;
		}
		if (!step) return;
		e.preventDefault();
		pick(options[(i + step + n) % n].value, true);
	}
</script>

<div class="tabs" role="tablist" aria-label={label}>
	{#each options as o, i (o.value)}
		<button
			bind:this={buttons[i]}
			type="button"
			role="tab"
			id="{idprefix}-tab-{o.value}"
			aria-selected={value === o.value}
			aria-controls="{idprefix}-panel"
			tabindex={value === o.value ? 0 : -1}
			onclick={() => pick(o.value)}
			onkeydown={(e) => key(e, i)}
		>
			{o.label}
		</button>
	{/each}
</div>

<style>
	.tabs { display: flex; flex-wrap: wrap; gap: 0 var(--s-4); border-block-end: var(--border-w) solid var(--line); }
	button {
		min-height: var(--tap);
		padding: 0 var(--s-1);
		border: 0;
		border-block-end: calc(var(--border-w) * 2) solid transparent;
		margin-block-end: calc(-1 * var(--border-w));
		background: none;
		color: var(--text-muted);
		font: var(--t-callout);
		font-weight: 600;
		cursor: pointer;
	}
	button:hover { color: var(--text); }
	button[aria-selected='true'] { color: var(--text); border-block-end-color: var(--text); }
	button:focus-visible { outline: none; box-shadow: var(--focus-ring); border-radius: var(--r-sm); }
</style>
