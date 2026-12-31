<!-- Variant D: quiet choices along the bottom. Who can see it rests as two quiet
	icon-and-word buttons in one row at the foot of the form, the chosen one
	marked in ink, never a red card. The household opens above them, under the
	name, and scrolls in its own area. The cover pick shows the wide picture a
	cover actually is, one card per title, the name on the art. -->
<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Sheet from '#lib/ui/Sheet.svelte';
	import Button from '#lib/ui/Button.svelte';
	import Avatar from '#lib/ui/Avatar.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import ArtPlaceholder from '#lib/ui/ArtPlaceholder.svelte';
	import Frame from './frame.svelte';
	import NameField from './name-field.svelte';
	import PersonSwitch from './person-switch.svelte';
	import CoverTick from './cover-tick.svelte';
	import type { ListFormProps } from './types.ts';
	import type { ListItem } from '#lib/requests/personal-lists.ts';

	let {
		mode,
		open = $bindable(false),
		kid = false,
		name = '',
		shared = false,
		people = [],
		kids = [],
		picked = [],
		list,
		busy = false,
		busyId = null,
		inline = false,
		region = 'all',
		onname,
		onshared,
		onpick,
		oncreate,
		oncover,
		onclose
	}: ListFormProps = $props();

	const title = $derived(mode === 'new' ? t('requests.personalLists.newList') : t('requests.personalLists.changeCover'));
	const cannotSave = $derived(mode === 'new' && !kid && shared && picked.length === 0);
	const isPicked = (id?: number) => picked.includes(id ?? -1);
	const isCurrent = (item: ListItem) => !!list?.cover_backdrop && item.backdrop === list.cover_backdrop;
	const items = $derived(list?.items ?? []);

	// The wide cards are tall, so the pick opens with the title that is the
	// cover now in view; without this the tick hides below the fold.
	let cardsEl = $state<HTMLDivElement>();
	$effect(() => {
		if (mode !== 'cover' || !cardsEl || !list) return;
		const current = cardsEl.querySelector<HTMLElement>('[aria-pressed="true"]');
		if (!current) return;
		const r = cardsEl.getBoundingClientRect();
		const c = current.getBoundingClientRect();
		cardsEl.scrollTop += c.top - r.top - (r.height - c.height) / 2;
	});
</script>

{#snippet body()}
	{#if mode === 'new'}
		<NameField value={name} {onname} />
		{#if shared && !kid}
			<div class="people">
				{#each people as p (p.id)}
					<div class="person">
						<Avatar name={p.display_name} src={p.avatar_url ?? null} size={36} />
						<span class="ptext">
							<span class="pname">{p.display_name}</span>
							<span class="psub">{t('requests.personalLists.canSeeAdd')}</span>
						</span>
						<PersonSwitch checked={isPicked(p.id)} label={p.display_name} onchange={() => onpick?.(p.id ?? 0)} />
					</div>
				{/each}
				{#each kids as k (k.display_name)}
					<div class="person">
						<Avatar name={k.display_name} src={k.avatar_url ?? null} size={36} />
						<span class="ptext">
							<span class="pname">{k.display_name}</span>
							<span class="psub">{t('requests.personalLists.kidCannot')}</span>
						</span>
						<PersonSwitch checked={false} disabled label={k.display_name} />
					</div>
				{/each}
			</div>
		{/if}
		{#if !kid}
			{#if cannotSave}<p class="hint">{t('requests.personalLists.pickOne')}</p>{/if}
			<div class="pick" role="radiogroup" aria-label={t('requests.personalLists.whoCanSee')}>
				<button class="pbtn" class:on={!shared} type="button" role="radio" aria-checked={!shared} onclick={() => onshared?.(false)}>
					<span class="prow">
						<Icon name="eyeOff" size={18} />
						<span class="plabel">{t('requests.personalLists.private')}</span>
					</span>
					<span class="psub">{t('requests.personalLists.onlyYou')}</span>
				</button>
				<button class="pbtn" class:on={shared} type="button" role="radio" aria-checked={shared} onclick={() => onshared?.(true)}>
					<span class="prow">
						<Icon name="people" size={18} />
						<span class="plabel">{t('requests.personalLists.shared')}</span>
					</span>
					<span class="psub">{t('requests.personalLists.pickedLine')}</span>
				</button>
			</div>
		{/if}
	{:else}
		<div class="cards" bind:this={cardsEl}>
			{#each items as item (item.id)}
				<button class="card" type="button" onclick={() => oncover?.(item)} disabled={busyId !== null} aria-pressed={isCurrent(item)}>
					<span class="art">
						{#if item.backdrop}<img src={item.backdrop} alt="" />{:else}<ArtPlaceholder name={item.name} shape="wide" />{/if}
						<span class="scrim" aria-hidden="true"></span>
						<span class="cname">{item.name}</span>
						{#if isCurrent(item)}<span class="badge"><CoverTick /></span>{/if}
					</span>
				</button>
			{/each}
		</div>
	{/if}
{/snippet}

{#snippet foot()}
	{#if mode === 'new'}
		<div class="foot">
			<Button variant="primary" busy={busy} disabled={cannotSave} onclick={() => oncreate?.()} data-testid="new-list-create">{t('requests.personalLists.createList')}</Button>
		</div>
	{/if}
{/snippet}

{#if region === 'body'}
	{@render body()}
{:else if region === 'footer'}
	{@render foot()}
{:else if inline}
	<Frame {title} {onclose} foot={mode === 'new' ? foot : undefined}>{@render body()}</Frame>
{:else}
	<Sheet bind:open {title} size="sm" onclose={() => onclose?.()} footer={mode === 'new' ? foot : undefined}>{@render body()}</Sheet>
{/if}

<style>
	.people {
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
		margin-top: var(--s-3);
		max-height: calc(var(--s-16) * 5);
		overflow: auto;
		overscroll-behavior: contain;
	}
	.person {
		display: flex;
		align-items: center;
		gap: var(--s-3);
		min-height: var(--tap);
		padding: var(--s-2);
		border-radius: var(--r-btn);
	}
	.ptext {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
	}
	.pname {
		font: var(--t-subhead);
		font-weight: 600;
		color: var(--text);
		overflow-wrap: anywhere;
	}
	.psub {
		font: var(--t-footnote);
		color: var(--text-muted);
		overflow-wrap: anywhere;
	}
	.hint {
		margin: var(--s-3) 0 0;
		font: var(--t-footnote);
		color: var(--text-muted);
	}
	/* The choice rests at the foot of the form: two quiet buttons, one row. */
	.pick {
		display: flex;
		gap: var(--s-2);
		margin-top: var(--s-4);
	}
	.pbtn {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: var(--s-1);
		min-height: var(--tap);
		padding: var(--s-2) var(--s-3);
		border: 0;
		border-radius: var(--r-btn);
		background: none;
		color: var(--text-muted);
		text-align: center;
		cursor: pointer;
	}
	.pbtn:hover {
		background: var(--surface-2);
	}
	.pbtn.on {
		background: var(--surface-2);
		color: var(--text);
	}
	.prow {
		display: flex;
		align-items: center;
		gap: var(--s-2);
	}
	.plabel {
		font: var(--t-subhead);
		font-weight: 600;
	}
	.pbtn .psub {
		color: var(--text-muted);
	}
	.foot {
		display: flex;
		justify-content: flex-end;
		width: 100%;
	}
	/* The cover pick: the wide picture a cover is, with the name on the art. */
	.cards {
		display: flex;
		flex-direction: column;
		gap: var(--s-3);
		max-height: calc(var(--s-16) * 7);
		overflow: auto;
		overscroll-behavior: contain;
	}
	.card {
		flex: none;
		width: 100%;
		padding: 0;
		border: 0;
		background: none;
		cursor: pointer;
	}
	.art {
		position: relative;
		display: block;
		width: 100%;
		aspect-ratio: var(--wide-ratio);
		border-radius: var(--r-card);
		overflow: hidden;
		background: var(--surface-3);
	}
	.art img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}
	.card:hover:not(:disabled) .art {
		box-shadow: 0 0 0 var(--border-w) var(--text-muted);
	}
	.scrim {
		position: absolute;
		inset-inline: 0;
		inset-block-end: 0;
		height: 55%;
		background: linear-gradient(to top, var(--on-art-scrim-mid), transparent);
	}
	.cname {
		position: absolute;
		inset-inline: var(--s-3);
		inset-block-end: var(--s-2);
		color: var(--on-art);
		font: var(--t-subhead);
		font-weight: 600;
		text-align: start;
		overflow-wrap: anywhere;
	}
	.badge {
		position: absolute;
		inset-block-start: var(--s-2);
		inset-inline-end: var(--s-2);
	}
</style>
