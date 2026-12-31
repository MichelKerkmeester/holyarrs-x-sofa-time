<!--
	Form D: on a desktop the sheet is two columns. The start column holds the
	title card and the plain statement of what the people get, the end column
	holds the people, and the send bar spans the bottom. On a phone it stacks:
	the title card, the statement above the list, then the people. Best when
	trusting what a press will do matters as much as picking.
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
	<div class="dbody">
		<div class="side">
			<div class="sidtop">
				{#if state.poster}<img class="dposter" src={state.poster} alt="" />{/if}
				<p class="dtowho">{t('profiles.recommend.toWho')}</p>
			</div>
			<p class="dnote">{t('profiles.recommend.note')}</p>
		</div>

		<div class="dpeople">
			{#if state.phase === 'loading'}
				<Skeleton width="100%" height="calc(var(--tap) + var(--s-2))" />
				<Skeleton width="100%" height="calc(var(--tap) + var(--s-2))" />
				<Skeleton width="100%" height="calc(var(--tap) + var(--s-2))" />
			{:else if state.phase === 'error'}
				<LoadError hasData={false} onretry={() => state.retry()} />
			{:else if state.phase === 'nobody'}
				<EmptyState compact icon="people" title={t('profiles.recommend.nobody')} />
			{:else}
				{#if state.changed}<p class="changed">{t('profiles.recommend.changed')}</p>{/if}
				<div class="drows">
					{#each state.people as p (p.handle)}
						{@const on = state.picked.has(p.handle)}
						<button
							type="button"
							class="drow"
							class:on
							role="checkbox"
							aria-checked={on}
							aria-label={`${p.name} ${state.statusWords(p)}`.trim()}
							disabled={state.phase === 'sending'}
							onclick={() => state.toggle(p.handle, !on)}
						>
							<span class="tick" class:on aria-hidden="true">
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
			{/if}
		</div>
	</div>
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
	<Sheet bind:open {title} size="lg" onclose={() => (open = false)} footer={state.showFooter ? foot : undefined}>
		{@render body()}
	</Sheet>
{/if}

<style>
	.dbody {
		display: grid;
		gap: var(--s-4);
	}
	/* Two columns only where the sheet is wide enough for them. */
	@media (min-width: 768px) {
		.dbody {
			grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
			gap: var(--s-5);
			align-items: start;
		}
	}
	/* The start column is one card, so the title and the promise read as a unit
	   and the column never stands half empty beside the people. */
	.side {
		display: flex;
		flex-direction: column;
		gap: var(--s-3);
		min-width: 0;
		padding: var(--s-4);
		border-radius: var(--r-card);
		background: var(--surface-2);
	}
	.sidtop {
		display: flex;
		flex-direction: column;
		gap: var(--s-3);
		min-width: 0;
	}
	.dposter {
		width: 84px;
		height: 126px;
		object-fit: cover;
		border-radius: var(--r-card);
		flex: none;
	}
	.dtowho {
		margin: 0;
		color: var(--text-muted);
		font: var(--t-callout);
	}
	.dnote {
		margin: 0;
		color: var(--text-muted);
		font: var(--t-footnote);
	}
	.dpeople {
		display: flex;
		flex-direction: column;
		gap: var(--s-2);
		min-width: 0;
	}
	.drows {
		display: flex;
		flex-direction: column;
	}
	.drow {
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
	.drow + .drow {
		border-block-start: var(--border-w) solid var(--line);
	}
	.drow.on {
		background: var(--surface-2);
	}
	.drow:hover:not(:disabled) {
		background: var(--surface-2);
	}
	.drow:focus-visible {
		outline: none;
		box-shadow: var(--focus-ring);
	}
	.drow:disabled {
		cursor: default;
		opacity: var(--disabled-opacity);
	}
	.tick {
		flex: none;
		width: 22px;
		height: 22px;
		border-radius: 50%;
		box-shadow: inset 0 0 0 calc(var(--border-w) * 2) var(--line-strong);
		display: grid;
		place-items: center;
		color: var(--on-accent);
	}
	.tick.on {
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
	.changed {
		margin: 0;
		color: var(--fail-text);
		font: var(--t-footnote);
	}
	/* On a phone the title card sits beside its words, and the note spans the
	   card under them, above the list. */
	@media (max-width: 767px) {
		.sidtop {
			flex-direction: row;
			align-items: center;
		}
		.dposter {
			width: 48px;
			height: 72px;
		}
		/* The spec words draw Cancel on a desktop and not on a phone, where the
		   send button takes the whole width instead of falling alone on its line. */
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
