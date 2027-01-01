<script lang="ts">
	// One month to pick a day from. Days still ahead cannot be picked.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import IconButton from '#lib/ui/IconButton.svelte';
	let { day = $bindable(), today }: { day: string; today: string } = $props();
	const start = (iso: string) => ({ y: Number(iso.slice(0, 4)), m: Number(iso.slice(5, 7)) - 1 });
	// Follows the picked day, and the arrows move it from there.
	let month = $derived(start(day));
	const name = $derived(new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(Date.UTC(month.y, month.m)));
	const blank = $derived((new Date(Date.UTC(month.y, month.m)).getUTCDay() + 6) % 7);
	const days = $derived(Array.from({ length: new Date(Date.UTC(month.y, month.m + 1, 0)).getUTCDate() }, (_, i) => new Date(Date.UTC(month.y, month.m, i + 1)).toISOString().slice(0, 10)));
	const last = $derived(days[days.length - 1] >= today);
	function go(by: number) {
		const d = new Date(Date.UTC(month.y, month.m + by));
		month = { y: d.getUTCFullYear(), m: d.getUTCMonth() };
	}
</script>

<div class="cal">
	<div class="month">
		<IconButton icon="chevronLeft" label={t('watch.mark.prevMonth')} size="sm" tooltip={false} onclick={() => go(-1)} />
		<strong aria-live="polite">{name}</strong>
		<IconButton icon="chevronRight" label={t('watch.mark.nextMonth')} size="sm" tooltip={false} disabled={last} onclick={() => go(1)} />
	</div>
	<div class="grid">
		{#each ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'] as d (d)}<span class="wd" aria-hidden="true">{d}</span>{/each}
		{#each Array(blank) as _, i (i)}<span></span>{/each}
		{#each days as d, i (d)}
			<button type="button" aria-pressed={d === day} aria-current={d === today ? 'date' : undefined} aria-label={`${i + 1} ${name}`} disabled={d > today} onclick={() => (day = d)}>{i + 1}</button>
		{/each}
	</div>
</div>

<style>
	.cal { padding: .25rem 1rem .75rem; }
	.month { display: flex; align-items: center; justify-content: space-between; min-height: 2.75rem; }
	strong { font: var(--t-headline); }
	.grid { display: grid; grid-template-columns: repeat(7, 1fr); justify-items: center; row-gap: .125rem; }
	.wd { padding-block: .25rem; color: var(--text-muted); font: 600 .75rem/1.3 var(--font-ui); }
	button { width: 2.25rem; height: 2.25rem; padding: 0; border: 0; border-radius: 50%; background: none; color: var(--text); font: 500 .875rem/1 var(--font-ui); font-variant-numeric: tabular-nums; cursor: pointer; }
	@media (hover: hover) { button:hover:not(:disabled) { background: var(--ctl-track); } }
	button:focus-visible { outline: none; box-shadow: var(--focus-ring); }
	button:disabled { opacity: var(--disabled-opacity); cursor: not-allowed; }
	button[aria-current] { box-shadow: inset 0 0 0 1px var(--line-strong); }
	button[aria-pressed='true'] { background: var(--ctl-bright); color: var(--ctl-bright-ink); font-weight: 600; }
	@media (max-width: 767px) { button { width: 2.75rem; height: 2.75rem; font-size: 1rem; } }
</style>
