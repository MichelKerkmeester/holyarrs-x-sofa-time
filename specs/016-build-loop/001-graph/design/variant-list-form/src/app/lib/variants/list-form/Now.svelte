<!--
	The present component, redrawn for the variant part page: the real
	NewListSheet and CoverSheet open the real Sheet part as an overlay, which a
	cropped picture cannot capture, so this copy draws the same two moments
	inline, driven by the shared props. Its markup keeps the present files'
	own look on purpose, faults included (the failure-coloured hint, the red
	choice cards, the cut cover names), so the now picture shows the present
	form exactly as it is today.
-->
<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Sheet from '#lib/ui/Sheet.svelte';
	import Button from '#lib/ui/Button.svelte';
	import Avatar from '#lib/ui/Avatar.svelte';
	import Icon from '#lib/ui/Icon.svelte';
	import ArtPlaceholder from '#lib/ui/ArtPlaceholder.svelte';
	import Field from '#lib/ui/Field.svelte';
	import Frame from './frame.svelte';
	import PersonSwitch from './person-switch.svelte';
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
	let uid = $props.id();
</script>

{#snippet body()}
	{#if mode === 'new'}
		<Field id="{uid}-name" label={t('requests.personalLists.nameLabel')}>
			<input id="{uid}-name" class="pinput" type="text" autocomplete="off" data-testid="new-list-name" value={name} oninput={(e) => onname?.(e.currentTarget.value)} />
		</Field>
		{#if !kid}
			<div class="who">
				<span class="wholabel">{t('requests.personalLists.whoCanSee')}</span>
				<div class="choices" role="radiogroup" aria-label={t('requests.personalLists.whoCanSee')}>
					<button class="choice" class:on={!shared} type="button" role="radio" aria-checked={!shared} onclick={() => onshared?.(false)}>
						<span class="radio" aria-hidden="true"></span>
						<span class="ctext">
							<span class="clabel">{t('requests.personalLists.private')}</span>
							<span class="csub">{t('requests.personalLists.onlyYou')}</span>
						</span>
					</button>
					<button class="choice" class:on={shared} type="button" role="radio" aria-checked={shared} onclick={() => onshared?.(true)}>
						<span class="radio" aria-hidden="true"></span>
						<span class="ctext">
							<span class="clabel">{t('requests.personalLists.shared')}</span>
							<span class="csub">{t('requests.personalLists.pickedLine')}</span>
						</span>
					</button>
				</div>
			</div>
			{#if shared}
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
				{#if cannotSave}<p class="hint">{t('requests.personalLists.pickOne')}</p>{/if}
			{/if}
		{/if}
	{:else}
		<div class="rows">
			{#each items as item (item.id)}
				<button class="row" type="button" onclick={() => oncover?.(item)} disabled={busyId !== null} aria-pressed={isCurrent(item)}>
					<span class="poster">
						{#if item.poster}<img src={item.poster} alt="" />{:else}<ArtPlaceholder name={item.name} shape="poster" />{/if}
					</span>
					<span class="name">{item.name}</span>
					{#if isCurrent(item)}<span class="check" aria-hidden="true"><Icon name="check" size={16} /></span>{/if}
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
	/* The present input look, kept as the present file draws it. */
	.pinput {
		width: 100%;
		box-sizing: border-box;
		height: var(--tap);
		padding: 0 var(--s-3);
		border: var(--border-w) solid var(--line-strong);
		border-radius: var(--r-btn);
		background: var(--surface-1);
		color: var(--text);
		font: var(--t-callout);
	}
	.pinput:focus-visible {
		outline: none;
		box-shadow: var(--focus-ring);
	}
	.who {
		margin-top: var(--s-4);
	}
	.wholabel {
		display: block;
		margin-bottom: var(--s-2);
		font: var(--t-footnote);
		color: var(--text-muted);
	}
	.choices {
		display: flex;
		flex-direction: column;
		gap: var(--s-2);
	}
	.choice {
		display: flex;
		align-items: center;
		gap: var(--s-3);
		width: 100%;
		min-height: var(--tap);
		padding: var(--s-2) var(--s-3);
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-btn);
		background: var(--surface-1);
		color: var(--text);
		text-align: start;
		cursor: pointer;
	}
	.choice.on {
		border-color: var(--accent-fill);
		background: color-mix(in srgb, var(--accent-fill) 8%, transparent);
	}
	.radio {
		flex: none;
		width: var(--s-5);
		height: var(--s-5);
		border: var(--border-w) solid var(--line-strong);
		border-radius: 50%;
		display: grid;
		place-items: center;
	}
	.choice.on .radio {
		border-color: var(--accent-fill);
	}
	.choice.on .radio::after {
		content: '';
		width: var(--s-3);
		height: var(--s-3);
		border-radius: 50%;
		background: var(--accent-fill);
	}
	.ctext {
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
	}
	.clabel {
		font: var(--t-subhead);
		font-weight: 600;
	}
	.csub {
		font: var(--t-footnote);
		color: var(--text-muted);
	}
	.people {
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
		margin-top: var(--s-3);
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
	}
	.psub {
		font: var(--t-footnote);
		color: var(--text-muted);
	}
	/* The present hint wears the failure colour; the variants answer that. */
	.hint {
		margin: var(--s-2) 0 0;
		font: var(--t-footnote);
		color: var(--fail-text);
	}
	.foot {
		display: flex;
		justify-content: flex-end;
		width: 100%;
	}
	.rows {
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
		max-height: 60dvh;
		overflow: auto;
	}
	.row {
		flex: none;
		display: flex;
		align-items: center;
		gap: var(--s-3);
		width: 100%;
		min-height: var(--tap);
		padding: var(--s-2);
		border: 0;
		border-radius: var(--r-btn);
		background: none;
		color: var(--text);
		text-align: start;
		cursor: pointer;
	}
	.row:hover {
		background: var(--surface-2);
	}
	.poster {
		position: relative;
		flex: none;
		width: var(--s-10);
		aspect-ratio: var(--poster-ratio);
		border-radius: var(--r-sm);
		overflow: hidden;
		background: var(--surface-3);
	}
	.poster img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}
	/* The present cover row cuts a long name; the variants let it wrap. */
	.name {
		flex: 1;
		min-width: 0;
		font: var(--t-subhead);
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.check {
		display: grid;
		place-items: center;
		width: var(--s-6);
		height: var(--s-6);
		border-radius: 50%;
		background: var(--mark-have);
		color: var(--mark-ink);
	}
</style>
