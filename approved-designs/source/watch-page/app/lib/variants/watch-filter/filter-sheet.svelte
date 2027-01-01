<script lang="ts">
	// The choices on a phone: a sheet with groups that fold open. A closed heading still says what is picked in it.
	import { t, tn } from '#lib/core/i18n/i18n.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import IconButton from '#lib/ui/IconButton.svelte';
	import Sheet from '#lib/ui/Sheet.svelte';
	import type { FilterForm, FilterKey } from './filter-form.ts';
	let { groups, count, left, label, pick, clear, onopen }: FilterForm = $props();
	const id = $props.id();
	let open = $state(false);
	// Genre starts open: it is the long group, and the two short ones then frame it.
	let unfolded = $state<Record<FilterKey, boolean>>({ server: false, genre: true, list: false });
</script>

<!-- One box: the line shows every direct child, so a loose closed sheet would lie over the button. -->
<span class="box">
	<IconButton icon="sliders" {label} badge={count} tooltip={false} aria-haspopup="dialog" onclick={() => { onopen(); open = true; }} />
	<Sheet bind:open title={t('watch.filter.button')} placement="bottom">
		<div data-form>
			{#each groups as g (g.key)}
				<section>
					<h3>
						<button type="button" class="head" aria-expanded={unfolded[g.key]} aria-controls="{id}-{g.key}" onclick={() => (unfolded[g.key] = !unfolded[g.key])}>
							<span class="title">{g.name}</span>
							<span class="chosen">{g.chosen}</span>
							<Icon name="chevronDown" size={18} />
						</button>
					</h3>
					<div class="fold" class:open={unfolded[g.key]} id="{id}-{g.key}" inert={!unfolded[g.key]}>
						<div role="group" aria-label={g.name}>
							{#each g.options as o (o.value)}
								<button type="button" class="choice" aria-pressed={o.on} disabled={o.empty} onclick={() => pick(g.key, o.value)}>
									<span class="word">{o.word}</span><span class="many">{o.many}</span><span class="mark" aria-hidden="true">{#if o.on}<Icon name="check" size={14} />{/if}</span>
								</button>
							{/each}
						</div>
					</div>
				</section>
			{/each}
		</div>
		{#snippet footer()}
			<div class="foot">
				{#if count}<Button variant="plain" size="lg" onclick={clear}>{t('watch.filter.clear')}</Button>{/if}
				<Button size="lg" full onclick={() => (open = false)}>{tn('watch.filter.show', left)}</Button>
			</div>
		{/snippet}
	</Sheet>
</span>

<style>
	/* The panel has one side space, and every text in it starts on one line. */
	.box { display: inline-flex; --pad: 1rem; --text-x: 2rem; }
	.box > :global(.ui-ibtn) { color: var(--ctl-ink); }
	.box > :global(.ui-ibtn .count) { inset: 0 0 auto auto; background: var(--ctl-bright); color: var(--ctl-bright-ink); }
	.box :global(.ui-sheet header) { align-items: center; padding: .75rem var(--pad) .75rem var(--text-x); text-align: start; }
	.box :global(.ui-sheet .titles) { padding-top: 0; }
	.box :global(.ui-sheet .body) { padding: 0 var(--pad) var(--pad); }
	.box :global(.ui-sheet footer) { padding: var(--pad) var(--pad) calc(var(--pad) + env(safe-area-inset-bottom)); }
	.foot { display: flex; align-items: center; gap: .5rem; width: 100%; }
	.foot :global(.ui-btn.full) { flex: 1; }
	section + section { border-top: 1px solid var(--line); }
	h3 { margin: 0; }
	.head, .choice { display: flex; align-items: center; gap: .75rem; width: 100%; padding: .5rem 1rem; border: 0; border-radius: var(--r-card); background: none; color: var(--ctl-ink); text-align: start; cursor: pointer; }
	@media (hover: hover) { :is(.head, .choice):hover:not(:disabled) { background: var(--ctl-track); } }
	.choice:disabled { opacity: var(--disabled-opacity); cursor: not-allowed; }
	:is(.head, .choice):focus-visible { outline: none; box-shadow: inset 0 0 0 2px var(--ctl-ink); }
	.head { min-height: 3.5rem; font: var(--t-headline); }
	.head > :global(svg) { flex: none; color: var(--ctl-ink-soft); transition: rotate var(--dur) var(--ease-out); }
	.head[aria-expanded='true'] > :global(svg) { rotate: 180deg; }
	.title { flex: none; }
	.chosen { flex: 1; min-width: 0; color: var(--ctl-ink-soft); font-weight: 400; text-align: end; overflow-wrap: anywhere; }
	.fold { display: grid; grid-template-rows: 0fr; transition: grid-template-rows var(--dur) var(--ease-out); }
	.fold.open { grid-template-rows: 1fr; }
	.fold > div { min-height: 0; overflow: hidden; }
	.choice { min-height: var(--tap); font: var(--t-body); }
	.choice[aria-pressed='true'] { font-weight: 600; }
	.word { flex: 1; min-width: 0; overflow-wrap: anywhere; }
	.many { color: var(--ctl-ink-soft); font-weight: 400; font-variant-numeric: tabular-nums; }
	.mark { display: grid; place-items: center; flex: none; width: 1.375rem; height: 1.375rem; border: 2px solid var(--line-strong); border-radius: 50%; }
	.choice[aria-pressed='true'] .mark { border-color: var(--ctl-bright); background: var(--ctl-bright); color: var(--ctl-bright-ink); }
</style>
