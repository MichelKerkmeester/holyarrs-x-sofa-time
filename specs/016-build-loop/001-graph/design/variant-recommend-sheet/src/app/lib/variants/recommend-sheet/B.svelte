<!--
	Form B: the picked people collect as chips in a strip under the head, each
	with the face, the name and a cross that unpicks, so the count is never a
	guess. The list below stays compact rows with a quiet tick at the end.
	Best when picking several people from a longer list.
-->
<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Sheet from '#lib/ui/Sheet.svelte';
	import Button from '#lib/ui/Button.svelte';
	import Avatar from '#lib/ui/Avatar.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import EmptyState from '#lib/ui/EmptyState.svelte';
	import LoadError from '#lib/ui/LoadError.svelte';
	import Skeleton from '#lib/ui/Skeleton.svelte';
	import Frame from './Frame.svelte';
	import Head from './Head.svelte';
	import TitleContext from './TitleContext.svelte';
	import { RecommendState } from './recommend-state.svelte.ts';
	import type { RecommendSheetProps } from './types.ts';

	let { open = $bindable(false), kind, tmdb, facts, inline = false, phase, changed, picked }: RecommendSheetProps = $props();

	const state = new RecommendState(() => ({ open, kind, tmdb, facts, inline, phase, changed, picked }));
	const title = $derived(t('profiles.recommend.title', { name: state.titleName }));
	const count = $derived(state.count);
	// The picked people in list order, for the chip strip.
	const pickedPeople = $derived(state.people.filter((p) => state.picked.has(p.handle)));
	const close = () => {
		if (!inline) open = false;
	};
</script>

{#snippet body()}
	<TitleContext poster={state.poster} size={36} />

	{#if state.phase === 'loading'}
		<div class="skrows">
			<Skeleton width="100%" height="calc(var(--tap) + var(--s-2))" />
			<Skeleton width="100%" height="calc(var(--tap) + var(--s-2))" />
			<Skeleton width="100%" height="calc(var(--tap) + var(--s-2))" />
		</div>
	{:else if state.phase === 'error'}
		<LoadError hasData={false} onretry={() => state.retry()} />
	{:else if state.phase === 'nobody'}
		<EmptyState compact icon="people" title={t('profiles.recommend.nobody')} />
	{:else}
		{#if pickedPeople.length > 0}
			<div class="chips" role="group" aria-label={t('profiles.recommend.toWho')}>
				{#each pickedPeople as p (p.handle)}
					<button
						type="button"
						class="chip"
						role="checkbox"
						aria-checked="true"
						aria-label={`${p.name} ${state.statusWords(p)}`.trim()}
						disabled={state.phase === 'sending'}
						onclick={() => state.toggle(p.handle, false)}
					>
						<Avatar name={p.name} src={p.avatarUrl} size={20} />
						<span class="cname">{p.name}</span>
						<Icon name="x" size={12} />
					</button>
				{/each}
			</div>
		{/if}
		{#if state.changed}<p class="changed">{t('profiles.recommend.changed')}</p>{/if}
		<div class="rows">
			{#each state.people as p (p.handle)}
				{@const on = state.picked.has(p.handle)}
				<button
					type="button"
					class="row"
					role="checkbox"
					aria-checked={on}
					aria-label={`${p.name} ${state.statusWords(p)}`.trim()}
					disabled={state.phase === 'sending'}
					onclick={() => state.toggle(p.handle, !on)}
				>
					<Avatar name={p.name} src={p.avatarUrl} size={36} />
					<span class="who">
						<span class="name">{p.name}</span>
						{#if state.statusWords(p)}<span class="status">{state.statusWords(p)}</span>{/if}
					</span>
					<span class="tick" class:on aria-hidden="true">
						{#if on}<Icon name="check" size={12} />{/if}
					</span>
				</button>
			{/each}
		</div>
		<p class="note">{t('profiles.recommend.note')}</p>
	{/if}
{/snippet}

{#snippet foot()}
	<span class="cancel"><Button variant="secondary" onclick={close} disabled={state.phase === 'sending'}>{t('profiles.recommend.cancel')}</Button></span>
	<span class="sendw">
		<Button variant="primary" busy={state.phase === 'sending'} disabled={state.phase === 'loading' || count === 0} onclick={() => void state.send(close)}>
			{count === 0 ? t('profiles.recommend.button') : t('profiles.recommend.send', { n: count })}
		</Button>
	</span>
{/snippet}

{#if inline}
	<Frame foot={state.showFooter ? foot : undefined}>
		<Head {title} onclose={close} closeLabel={t('ui.sheet.close')} />
		{@render body()}
	</Frame>
{:else}
	<Sheet bind:open {title} size="sm" onclose={() => (open = false)} footer={state.showFooter ? foot : undefined}>
		{@render body()}
	</Sheet>
{/if}

<style>
	.chips {
		display: flex;
		flex-wrap: wrap;
		gap: var(--s-2);
		margin-bottom: var(--s-3);
	}
	.chip {
		display: inline-flex;
		align-items: center;
		gap: var(--s-2);
		min-height: var(--tap);
		padding: var(--s-1) var(--s-3);
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-pill);
		background: var(--surface-2);
		color: var(--text);
		font: var(--t-footnote);
		font-weight: 600;
		cursor: pointer;
	}
	.chip:hover:not(:disabled) {
		background: var(--surface-3);
	}
	.chip:focus-visible {
		outline: none;
		box-shadow: var(--focus-ring);
	}
	.chip:disabled {
		cursor: default;
		opacity: var(--disabled-opacity);
	}
	.cname {
		overflow-wrap: anywhere;
	}
	.rows {
		display: flex;
		flex-direction: column;
	}
	/* The loading stand-ins keep a gap, so they read as rows and not one block. */
	.skrows {
		display: grid;
		gap: var(--s-2);
	}
	.row {
		display: flex;
		align-items: center;
		gap: var(--s-3);
		width: 100%;
		min-height: var(--tap);
		padding: var(--s-2) var(--s-2);
		border: 0;
		background: none;
		color: var(--text);
		text-align: start;
		cursor: pointer;
	}
	.row + .row {
		border-block-start: var(--border-w) solid var(--line);
	}
	.row:hover:not(:disabled) {
		background: var(--surface-2);
	}
	.row:focus-visible {
		outline: none;
		box-shadow: var(--focus-ring);
	}
	.row:disabled {
		cursor: default;
		opacity: var(--disabled-opacity);
	}
	.who {
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
		min-width: 0;
		flex: 1;
	}
	.name {
		font: var(--t-callout);
		font-weight: 600;
		overflow-wrap: anywhere;
	}
	.status {
		color: var(--text-muted);
		font: var(--t-footnote);
	}
	.tick {
		flex: none;
		width: 22px;
		height: 22px;
		border-radius: 50%;
		box-shadow: inset 0 0 0 calc(var(--border-w) * 2) var(--line-strong);
		display: grid;
		place-items: center;
		color: var(--accent-text);
	}
	.tick.on {
		background: var(--accent-soft);
		box-shadow: inset 0 0 0 calc(var(--border-w) * 2) var(--accent);
	}
	.note {
		margin: var(--s-3) 0 0;
		color: var(--text-muted);
		font: var(--t-footnote);
	}
	.changed {
		margin: 0 0 var(--s-2);
		color: var(--fail-text);
		font: var(--t-footnote);
	}
	/* The spec words draw Cancel on a desktop and not on a phone, where the
	   send button takes the whole width instead of falling alone on its line. */
	@media (max-width: 767px) {
		.cancel {
			display: none;
		}
		.sendw {
			width: 100%;
		}
		.sendw :global(.ui-btn) {
			width: 100%;
		}
	}
</style>
