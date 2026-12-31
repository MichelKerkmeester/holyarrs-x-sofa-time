<!--
	Form E: on a desktop the sheet docks at the inline-end edge as a tall panel,
	so the title page stays in view while choosing. The title sits at the top,
	the people scroll in the middle and the send bar stays pinned at the bottom
	with the count in its word. On a phone it is the usual bottom sheet with the
	same stacked actions. Best on a desktop when comparing with the page.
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
		{#if state.changed}<p class="changed">{t('profiles.recommend.changed')}</p>{/if}
		<div class="erows">
			{#each state.people as p (p.handle)}
				{@const on = state.picked.has(p.handle)}
				<button
					type="button"
					class="erow"
					role="checkbox"
					aria-checked={on}
					aria-label={`${p.name} ${state.statusWords(p)}`.trim()}
					disabled={state.phase === 'sending'}
					onclick={() => state.toggle(p.handle, !on)}
				>
					<span class="box" class:on aria-hidden="true">
						{#if on}<Icon name="check" size={12} />{/if}
					</span>
					<Avatar name={p.name} src={p.avatarUrl} size={36} />
					<span class="who">
						<span class="name">{p.name}</span>
						{#if state.statusWords(p)}<span class="status">{state.statusWords(p)}</span>{/if}
					</span>
				</button>
			{/each}
		</div>
		<p class="note">{t('profiles.recommend.note')}</p>
	{/if}
{/snippet}

{#snippet foot()}
	<div class="footcol">
		<span class="cancel"><Button variant="secondary" full onclick={close} disabled={state.phase === 'sending'}>{t('profiles.recommend.cancel')}</Button></span>
		<Button variant="primary" full busy={state.phase === 'sending'} disabled={state.phase === 'loading' || count === 0} onclick={() => void state.send(close)}>
			{count === 0 ? t('profiles.recommend.button') : t('profiles.recommend.send', { n: count })}
		</Button>
	</div>
{/snippet}

{#if inline}
	<Frame foot={state.showFooter ? foot : undefined}>
		<Head {title} onclose={close} closeLabel={t('ui.sheet.close')} />
		{@render body()}
	</Frame>
{:else}
	<Sheet bind:open {title} size="sm" placement="right" onclose={() => (open = false)} footer={state.showFooter ? foot : undefined}>
		{@render body()}
	</Sheet>
{/if}

<style>
	.erows {
		display: flex;
		flex-direction: column;
	}
	/* The loading stand-ins keep a gap, so they read as rows and not one block. */
	.skrows {
		display: grid;
		gap: var(--s-2);
	}
	.erow {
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
	.erow + .erow {
		border-block-start: var(--border-w) solid var(--line);
	}
	.erow:hover:not(:disabled) {
		background: var(--surface-2);
	}
	.erow:focus-visible {
		outline: none;
		box-shadow: var(--focus-ring);
	}
	.erow:disabled {
		cursor: default;
		opacity: var(--disabled-opacity);
	}
	.box {
		flex: none;
		width: 20px;
		height: 20px;
		border-radius: var(--r-sm);
		box-shadow: inset 0 0 0 calc(var(--border-w) * 2) var(--line-strong);
		display: grid;
		place-items: center;
		color: var(--on-accent);
		transition:
			background-color var(--dur-fast) var(--ease-out),
			box-shadow var(--dur-fast) var(--ease-out);
	}
	.box.on {
		background: var(--accent);
		box-shadow: none;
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
	/* The stacked bar keeps the send within thumb reach at the panel bottom. */
	.footcol {
		display: flex;
		flex-direction: column;
		gap: var(--s-2);
		width: 100%;
	}
	/* The spec words draw Cancel on a desktop and not on a phone. */
	@media (max-width: 767px) {
		.cancel {
			display: none;
		}
	}
	/* The right placement on a phone sets height auto on the dialog, which
	   fills the fixed inset instead of hugging the content, so the bottom
	   sheet would stand mostly empty. Fit the content again here. */
	@media (max-width: 767px) {
		:global(.ui-sheet.at-right) {
			height: fit-content;
		}
	}
</style>
