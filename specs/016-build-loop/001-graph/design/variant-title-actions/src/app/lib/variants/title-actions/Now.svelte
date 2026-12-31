<script lang="ts">
	// The present form of the title action row, drawn from the same props as
	// the five variants so ?v=now shows today's design beside them. Surface
	// tokens keep it readable on the plain page behind the variant box.
	import Icon from '#lib/ui/Icon.svelte';
	import type { TitleActionsProps, ActionItem } from './types.ts';

	let { items, moreLabel, phone = false }: TitleActionsProps = $props();

	const lead = $derived(items.find((i) => i.primary) ?? null);
	const rest = $derived(items.filter((i) => !i.primary && !i.overflow));
	const overflow = $derived(items.filter((i) => i.overflow));

	function cls(item: ActionItem): string {
		return ['act', item.primary ? 'lead' : 'quiet', item.on ? 'on' : '', item.busy ? 'busy' : ''].filter(Boolean).join(' ');
	}
</script>

<div class="row" class:phone role="group" aria-label={moreLabel}>
	{#if lead}
		<button type="button" class={cls(lead)} aria-pressed={lead.on || undefined} disabled={lead.disabled} onclick={lead.onclick}>
			{#if lead.busy}<span class="spin" aria-hidden="true"></span>{:else}<Icon name={lead.icon} size={18} />{/if}
			<span class="word">{lead.label}</span>
		</button>
	{/if}
	{#each rest as item (item.id)}
		{#if item.id === 'favourite' || item.id === 'follow'}
			<button type="button" class="round" class:on={item.on} aria-label={item.label} aria-pressed={item.on || undefined} disabled={item.disabled} onclick={item.onclick}>
				<Icon name={item.icon} size={18} filled={item.on} />
			</button>
		{:else}
			<button type="button" class={cls(item)} aria-pressed={item.on || undefined} disabled={item.disabled} onclick={item.onclick}>
				<Icon name={item.icon} size={18} />
				<span class="word">{item.label}</span>
			</button>
		{/if}
	{/each}
	{#if overflow.length}
		<button type="button" class="round" aria-label={moreLabel} onclick={() => {}}>
			<Icon name="more" size={18} />
		</button>
	{/if}
</div>

<style>
	.row { display: flex; flex-wrap: wrap; align-items: center; gap: var(--s-2); }
	.act {
		display: inline-flex; align-items: center; gap: var(--s-2);
		min-height: var(--tap); padding: 0 var(--s-4);
		border: var(--border-w) solid var(--line-strong); border-radius: var(--r-pill);
		background: var(--surface-2); color: var(--text);
		font: var(--t-headline); cursor: pointer;
		transition: background var(--dur-fast) var(--ease-out);
	}
	.act:hover { background: var(--surface-3); }
	.act:focus-visible { outline: none; box-shadow: var(--focus-ring); }
	.act.lead { background: var(--accent-fill); border-color: var(--accent-fill); color: var(--text-on-red); }
	.act.lead:hover { background: var(--accent-fill-hover); border-color: var(--accent-fill-hover); }
	.act.on { background: var(--accent-soft); border-color: var(--accent); color: var(--accent-text); }
	.act:disabled { opacity: var(--disabled-opacity); cursor: not-allowed; }
	.round {
		display: inline-grid; place-items: center;
		width: var(--tap); height: var(--tap); padding: 0;
		border: var(--border-w) solid var(--line-strong); border-radius: var(--r-pill);
		background: var(--surface-2); color: var(--text); cursor: pointer;
		transition: background var(--dur-fast) var(--ease-out);
	}
	.round:hover { background: var(--surface-3); }
	.round:focus-visible { outline: none; box-shadow: var(--focus-ring); }
	.round.on { background: var(--accent-soft); border-color: var(--accent); color: var(--fail); }
	.word { white-space: nowrap; }
	.spin {
		width: var(--s-5); height: var(--s-5); flex: none;
		border: calc(var(--border-w) * 2) solid var(--line-strong); border-top-color: var(--text);
		border-radius: 50%; animation: spin var(--dur) linear infinite;
	}
	.lead .spin { border-color: var(--on-art-ring); border-top-color: var(--text-on-red); }
	@keyframes spin { to { transform: rotate(360deg); } }
	@media (prefers-reduced-motion: reduce) { .spin { animation: none; } }
</style>
