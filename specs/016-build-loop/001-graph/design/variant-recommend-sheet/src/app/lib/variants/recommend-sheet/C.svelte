<!--
	Form C: a plain divided list with no cards. Each row is the name with one
	quiet status line under it and a quiet tick circle at the end; a picked row
	takes a soft accent tint, so the status lines do the talking. Best when the
	status line drives the choice.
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
	<TitleContext poster={state.poster} size={32} />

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
		<div class="qlist">
			{#each state.people as p (p.handle)}
				{@const on = state.picked.has(p.handle)}
				<button
					type="button"
					class="qrow"
					class:on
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
	.qlist {
		display: flex;
		flex-direction: column;
	}
	/* The loading stand-ins keep a gap, so they read as rows and not one block. */
	.skrows {
		display: grid;
		gap: var(--s-2);
	}
	.qrow {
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
		transition: background-color var(--dur-fast) var(--ease-out);
	}
	.qrow + .qrow {
		border-block-start: var(--border-w) solid var(--line);
	}
	.qrow.on {
		background: var(--accent-soft);
	}
	.qrow:hover:not(:disabled) {
		background: var(--surface-2);
	}
	.qrow.on:hover:not(:disabled) {
		background: var(--accent-soft);
	}
	.qrow:focus-visible {
		outline: none;
		box-shadow: var(--focus-ring);
	}
	.qrow:disabled {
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
		transition:
			background-color var(--dur-fast) var(--ease-out),
			box-shadow var(--dur-fast) var(--ease-out);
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
