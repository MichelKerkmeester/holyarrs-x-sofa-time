<!--
	The present recommend sheet, drawn inline for the part page so the owner can
	lay it beside the five new forms. The words, the parts and the layout are the
	present ones; only the wrapper changes, from the modal sheet to the page
	flow, and the raw values of the present file stand as tokens here. Like the
	spec words, Cancel shows on a desktop and not on a phone, where the close
	button and the drag handle close the sheet.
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
	<div class="rc-head">
		{#if state.poster}<img class="rc-poster" src={state.poster} alt="" />{/if}
		<p>{t('profiles.recommend.toWho')}</p>
	</div>

	{#if state.phase === 'loading'}
		<div class="rc-rows">
			<Skeleton width="100%" height="calc(var(--tap) + var(--s-3))" />
			<Skeleton width="100%" height="calc(var(--tap) + var(--s-3))" />
			<Skeleton width="100%" height="calc(var(--tap) + var(--s-3))" />
		</div>
	{:else if state.phase === 'error'}
		<LoadError hasData={false} onretry={() => state.retry()} />
	{:else if state.phase === 'nobody'}
		<EmptyState compact icon="people" title={t('profiles.recommend.nobody')} />
	{:else}
		{#if state.changed}<p class="rc-changed">{t('profiles.recommend.changed')}</p>{/if}
		<div class="rc-rows">
			{#each state.people as p (p.handle)}
				<label class="rc-row">
					<input
						type="checkbox"
						checked={state.picked.has(p.handle)}
						disabled={state.phase === 'sending'}
						aria-label={`${p.name} ${state.statusWords(p)}`.trim()}
						onchange={(e) => state.toggle(p.handle, e.currentTarget.checked)}
					/>
					<Avatar name={p.name} src={p.avatarUrl} size={36} label={p.name} />
					<span class="rc-who">
						<b>{p.name}</b>
						{#if state.statusWords(p)}<span class="rc-status">{state.statusWords(p)}</span>{/if}
					</span>
					<span class="rc-tick" class:on={state.picked.has(p.handle)} aria-hidden="true">
						{#if state.picked.has(p.handle)}<Icon name="check" size={14} />{/if}
					</span>
				</label>
			{/each}
		</div>
		<p class="rc-note">{t('profiles.recommend.note')}</p>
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
	.rc-head {
		display: flex;
		align-items: center;
		gap: var(--s-3);
		padding: var(--s-1) 0 var(--s-3);
	}
	.rc-poster {
		width: 48px;
		height: 72px;
		object-fit: cover;
		border-radius: var(--r-sm);
		flex: none;
	}
	.rc-head p {
		margin: 0;
		color: var(--text-muted);
		font: var(--t-footnote);
	}
	.rc-rows {
		display: grid;
		gap: var(--s-2);
	}
	.rc-row {
		position: relative;
		display: flex;
		align-items: center;
		gap: var(--s-3);
		min-height: var(--tap);
		padding: var(--s-2) var(--s-3);
		border-radius: var(--r-btn);
		background: var(--surface-1);
		box-shadow: 0 0 0 var(--border-w) var(--line);
		cursor: pointer;
	}
	.rc-row input {
		position: absolute;
		inset: 0;
		opacity: 0;
		cursor: pointer;
		margin: 0;
	}
	.rc-who {
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
		min-width: 0;
		flex: 1;
	}
	.rc-who b {
		font: var(--t-callout);
		font-weight: 600;
		overflow-wrap: anywhere;
	}
	.rc-status {
		color: var(--text-muted);
		font: var(--t-footnote);
	}
	.rc-tick {
		flex: none;
		width: 24px;
		height: 24px;
		border-radius: 50%;
		box-shadow: inset 0 0 0 calc(var(--border-w) * 2) var(--line-strong);
		display: grid;
		place-items: center;
		color: var(--on-accent);
	}
	.rc-tick.on {
		background: var(--accent);
		box-shadow: none;
	}
	.rc-note {
		color: var(--text-muted);
		font: var(--t-footnote);
		padding: var(--s-3) var(--s-1) 0;
		margin: 0;
	}
	.rc-changed {
		color: var(--fail-text);
		font: var(--t-footnote);
		padding-bottom: var(--s-2);
		margin: 0;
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
