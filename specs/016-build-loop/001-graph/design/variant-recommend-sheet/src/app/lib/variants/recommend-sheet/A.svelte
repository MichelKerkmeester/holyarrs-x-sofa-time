<!--
	Form A: the people are a grid of round faces, each with the name and the
	status line under it, so choosing feels social and immediate. A picked face
	takes an accent ring and a small tick badge; the title stays as a small
	poster and one line at the top. Best when there are a few friends and faces
	carry the choice.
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
		<div class="faces">
			{#each [1, 2, 3] as i (i)}
				<div class="face">
					<Skeleton shape="circle" />
					<Skeleton shape="line" width="70%" />
				</div>
			{/each}
		</div>
	{:else if state.phase === 'error'}
		<LoadError hasData={false} onretry={() => state.retry()} />
	{:else if state.phase === 'nobody'}
		<EmptyState compact icon="people" title={t('profiles.recommend.nobody')} />
	{:else}
		{#if state.changed}<p class="changed">{t('profiles.recommend.changed')}</p>{/if}
		<div class="faces">
			{#each state.people as p (p.handle)}
				{@const on = state.picked.has(p.handle)}
				<button
					type="button"
					class="face"
					class:on
					role="checkbox"
					aria-checked={on}
					aria-label={`${p.name} ${state.statusWords(p)}`.trim()}
					disabled={state.phase === 'sending'}
					onclick={() => state.toggle(p.handle, !on)}
				>
					<span class="av">
						<Avatar name={p.name} src={p.avatarUrl} size={56} />
						{#if on}<span class="badge" aria-hidden="true"><Icon name="check" size={10} /></span>{/if}
					</span>
					<span class="fname">{p.name}</span>
					{#if state.statusWords(p)}<span class="fstatus">{state.statusWords(p)}</span>{/if}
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
	.faces {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(96px, 1fr));
		gap: var(--s-3);
	}
	.face {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--s-2);
		min-height: var(--tap);
		padding: var(--s-3) var(--s-2);
		border: 0;
		border-radius: var(--r-card);
		background: none;
		color: var(--text);
		text-align: center;
		cursor: pointer;
	}
	button.face:hover:not(:disabled) {
		background: var(--surface-2);
	}
	button.face:focus-visible {
		outline: none;
		box-shadow: var(--focus-ring);
	}
	button.face:disabled {
		cursor: default;
		opacity: var(--disabled-opacity);
	}
	.av {
		position: relative;
		display: grid;
		place-items: center;
		border-radius: 50%;
	}
	.face.on .av {
		box-shadow:
			0 0 0 calc(var(--border-w) * 2) var(--surface-1),
			0 0 0 calc(var(--border-w) * 4) var(--accent);
	}
	.badge {
		position: absolute;
		inset-block-end: 0;
		inset-inline-end: 0;
		width: 20px;
		height: 20px;
		border-radius: 50%;
		background: var(--accent);
		color: var(--on-accent);
		display: grid;
		place-items: center;
		box-shadow: 0 0 0 calc(var(--border-w) * 2) var(--surface-1);
	}
	.fname {
		font: var(--t-subhead);
		font-weight: 600;
		overflow-wrap: anywhere;
	}
	.fstatus {
		color: var(--text-muted);
		font: var(--t-footnote);
	}
	.note {
		margin: var(--s-4) 0 0;
		color: var(--text-muted);
		font: var(--t-footnote);
	}
	.changed {
		margin: 0 0 var(--s-3);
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
