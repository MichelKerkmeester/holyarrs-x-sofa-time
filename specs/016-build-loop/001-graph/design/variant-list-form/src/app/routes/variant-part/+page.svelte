<!--
	The variant part page for the list sheet: one form alone, chosen by ?v=now
	or ?v=A to ?v=E, drawn inline in one box with the page padding around it,
	and its other states under it, each with a small label. The box is as wide
	as the sm sheet on the real page (400px; no token holds that width). Three
	states draw as a whole sheet, the rest as small inline fragments, so no
	picture opens over the page. The people and the list come from the same
	answers the real pages read, so every form and every picture shows the
	same facts.
-->
<script lang="ts">
	import { page } from '$app/state';
	import { onMount, type Component } from 'svelte';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { fetchList, fetchPeople, type ListAnswer, type ListPerson } from '#lib/requests/personal-lists.ts';
	import Now from '#lib/variants/list-form/Now.svelte';
	import A from '#lib/variants/list-form/A.svelte';
	import B from '#lib/variants/list-form/B.svelte';
	import C from '#lib/variants/list-form/C.svelte';
	import D from '#lib/variants/list-form/D.svelte';
	import E from '#lib/variants/list-form/E.svelte';
	import type { ListFormProps } from '#lib/variants/list-form/types.ts';

	const v = $derived(page.url.searchParams.get('v') ?? 'now');
	const forms: Record<string, Component<ListFormProps>> = { now: Now, A, B, C, D, E };
	const Comp = $derived(forms[v] ?? Now);

	let people = $state<ListPerson[]>([]);
	let kids = $state<ListPerson[]>([]);
	let list = $state<ListAnswer | null>(null);
	let ready = $state(false);

	onMount(async () => {
		const [p, l] = await Promise.allSettled([fetchPeople(), fetchList('2')]);
		if (p.status === 'fulfilled') {
			people = p.value.people ?? [];
			kids = p.value.kids ?? [];
		}
		if (l.status === 'fulfilled') list = l.value;
		ready = true;
	});

	const noop = () => {};
	// The same name typed and the same people in every form and every picture.
	const typedName = 'Sunday matinee';
	const longName = 'Sunday matinee for the whole house and everyone in it';
	// The long-name state gives one adult a long made-up name, so the wrap shows.
	const longPeople = $derived(people.map((p, i) => (i === 0 ? { ...p, display_name: 'Alexandria Demo-Member' } : p)));

	const newMain = $derived<ListFormProps>({ mode: 'new', name: typedName, shared: true, people, kids, picked: [2, 3], inline: true, onname: noop, onshared: noop, onpick: noop, oncreate: noop, onclose: noop });
	const coverMain = $derived<ListFormProps>({ mode: 'cover', list: list ?? undefined, inline: true, oncover: noop, onclose: noop });
	const privateProps = $derived<ListFormProps>({ mode: 'new', name: typedName, shared: false, people, kids, picked: [], inline: true, choicesOpen: true, onname: noop, onshared: noop, onpick: noop, oncreate: noop, onclose: noop });
	const nobodyProps = $derived<ListFormProps>({ mode: 'new', name: typedName, shared: true, people, kids, picked: [], inline: true, onname: noop, onshared: noop, onpick: noop, oncreate: noop, onclose: noop });
	const kidProps = $derived<ListFormProps>({ mode: 'new', kid: true, name: typedName, inline: true, onname: noop, oncreate: noop, onclose: noop });
	const longProps = $derived<ListFormProps>({ mode: 'new', name: longName, shared: true, people: longPeople, kids, picked: [2], region: 'body', onname: noop, onshared: noop, onpick: noop, oncreate: noop });
	const busyProps = $derived<ListFormProps>({ mode: 'new', name: typedName, shared: true, people, kids, picked: [2, 3], busy: true, region: 'footer', oncreate: noop });
	const failedProps = $derived<ListFormProps>({ mode: 'new', name: typedName, shared: true, people, kids, picked: [2, 3], region: 'footer', oncreate: noop });
</script>

<svelte:head><title>{t('variant.listForm.partTitle')} · HolyArrs</title></svelte:head>

<div class="page">
	<h1 class="ptitle">{t('variant.listForm.partTitle')} <span class="letter">{v === 'now' ? 'now' : v.toUpperCase()}</span></h1>
	{#if ready && list}
		<div class="box" data-part>
			<div class="state">
				<p class="slabel">{t('requests.personalLists.newList')}</p>
				<Comp {...newMain} />
			</div>
			<div class="state">
				<p class="slabel">{t('requests.personalLists.changeCover')}</p>
				<Comp {...coverMain} />
			</div>
			<div class="state">
				<p class="slabel">{t('variant.listForm.statePrivate')}</p>
				<Comp {...privateProps} />
			</div>
			<div class="state">
				<p class="slabel">{t('variant.listForm.stateNobody')}</p>
				<Comp {...nobodyProps} />
			</div>
			<div class="state">
				<p class="slabel">{t('variant.listForm.stateKid')}</p>
				<Comp {...kidProps} />
			</div>
			<div class="state">
				<p class="slabel">{t('variant.listForm.stateLongName')}</p>
				<div class="frag"><Comp {...longProps} /></div>
			</div>
			<div class="state">
				<p class="slabel">{t('variant.listForm.stateBusy')}</p>
				<div class="frag"><Comp {...busyProps} /></div>
			</div>
			<div class="state">
				<p class="slabel">{t('variant.listForm.stateFailed')}</p>
				<div class="frag">
					<Comp {...failedProps} />
					<p class="notice bad">{t('requests.personalLists.addFailed')}</p>
				</div>
			</div>
		</div>
	{/if}
</div>

<style>
	/* The review page carries no app chrome. The phone tab bar floats over the
	   page and would paint across a drawn sheet in a tall picture. */
	:global(.ui-tabbar) {
		display: none;
	}
	.page {
		padding: var(--s-4);
	}
	.ptitle {
		margin: 0 0 var(--s-4);
		font: var(--t-title3);
		letter-spacing: var(--t-title3-track);
	}
	.letter {
		color: var(--text-muted);
		font-weight: 400;
	}
	.box {
		/* The sm sheet is 400px wide; the page padding of var(--s-4) goes around it. */
		width: min(100%, calc(400px + 2 * var(--s-4)));
		padding: var(--s-4);
		display: flex;
		flex-direction: column;
		gap: var(--s-6);
	}
	.state {
		display: flex;
		flex-direction: column;
		gap: var(--s-2);
		min-width: 0;
	}
	.slabel {
		margin: 0;
		color: var(--text-muted);
		font: var(--t-footnote);
	}
	.frag {
		border: var(--border-w) solid var(--line);
		border-radius: var(--r-card);
		background: var(--surface-1);
		padding: var(--s-4);
		display: flex;
		flex-direction: column;
		gap: var(--s-3);
	}
	/* On a phone the box takes the full width, so the drawn sheet keeps the
	   room the real bottom sheet has. */
	@media (max-width: 767px) {
		.page {
			padding: 0;
		}
		.ptitle {
			padding-inline: var(--s-4);
			padding-top: var(--s-4);
		}
		.box {
			width: 100%;
		}
	}
</style>
