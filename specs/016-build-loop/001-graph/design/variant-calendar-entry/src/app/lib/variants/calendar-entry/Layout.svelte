<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import IconButton from '#lib/ui/IconButton.svelte';
	import { entryHref } from '#lib/discover/calendar.ts';
	import { entryTitle } from '#lib/discover/calendar-groups.ts';
	import { seasonCount, clockTime, DEFAULT_LOOK } from '#lib/discover/calendar-captions.ts';
	import { secondLine, statusKey } from '#lib/discover/calendar-status.ts';
	import FollowWho from '#lib/discover/FollowWho.svelte';
	import CalWindow from '#lib/discover/CalWindow.svelte';
	import CalThumb from '#lib/discover/CalThumb.svelte';
	import { to } from '#lib/core/paths.ts';
	import StatusWords from './StatusWords.svelte';
	import EntryActions from './EntryActions.svelte';
	import type { CalendarEntryProps } from './types.ts';
	import type { VariantKey } from './pick.ts';

	let { form, g, today, place = 'row', look = { ...DEFAULT_LOOK, region: 'global' }, mode = 'library', onfollow, flipping = null, onchanged }: CalendarEntryProps & { form: VariantKey } = $props();

	const e = $derived(g.lead);
	const time = $derived(clockTime(e));
	const rail = $derived(form === 'E' && !!time);
	// Each dot stays with the words before it, so a wrapped line never starts with one.
	const line = $derived(secondLine(g, rail ? '' : time).replaceAll(' · ', '\u00A0· '));
	const card = $derived(place === 'card');
	const banner = $derived(form === 'B');
	const wide = $derived(banner || (form === 'D' && !card && e.kind !== 'album'));
	const season = $derived(seasonCount(g));
	const page = $derived(to(entryHref(e)));
	let open = $state(false);
	function show(ev: MouseEvent) {
		// A modified click (new tab, new window) still goes to the page.
		if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.button !== 0) return;
		ev.preventDefault();
		open = true;
	}
	const named = $derived(place !== 'card');
	const keepable = $derived(place === 'row' || (place === 'agenda' && g.day === today));
</script>

<svelte:element this={card ? 'article' : 'li'} class="entry in-{form}" data-testid="cal-item">
	<div class="box {form}" class:card class:rail class:room={!!onfollow}
		class:past={g.day < today} class:today={g.day === today && !card}
		class:album={e.kind === 'album'} class:stacked={g.entries.length > 1}
		data-state={statusKey(g, today)}>
		<a class="hit" href={page} onclick={show} aria-haspopup="dialog"
			aria-label="{entryTitle(e)}, {secondLine(g, time)}"></a>
		<div class="media">
			{#if rail}<bdi class="hour">{time}</bdi>{/if}
			<span class="pic">
				<CalThumb {e} w={banner ? 800 : card ? 500 : 300} shape={wide ? 'wide' : 'poster'} />
			</span>
		</div>
		<div class="copy">
			<span class="title">{entryTitle(e)}</span>
			<span class="sub" data-testid="cal-cap">
				{line}
				{#if mode === 'everyone' && place !== 'agenda'}
					<span class="who"><FollowWho {e} size={14} /></span>
				{/if}
			</span>
			{#if season && place !== 'agenda'}
				<span class="season" class:full={season.full} data-testid="cal-season">{season.words}</span>
			{/if}
		</div>
		{#if onfollow}
			<span class="bell">
				<IconButton icon={e.following ? 'bellOn' : 'bell'} size="sm" tipSide="below-end"
					variant={banner ? 'glass' : 'plain'}
					label={e.following ? t('discover.calListRows.unfollow', { name: e.name }) : t('discover.calListRows.follow', { name: e.name })}
					aria-pressed={!!e.following} disabled={flipping === e.title_id}
					onclick={() => onfollow(e, !e.following)} data-testid="cal-follow" />
			</span>
		{/if}
		<div class="foot">
			<StatusWords {g} {today} big={form === 'D'} onArt={banner} switchWords={card} />
			<EntryActions {g} {today} {named} allowKeep={keepable} keepFirst={place !== 'agenda'}
				tone={form === 'C' ? 'main' : 'quiet'}
				narrow={place === 'agenda' || banner ? 'window' : 'container'} {onchanged} />
		</div>
	</div>
	<CalWindow bind:open {g} {today} {look} />
</svelte:element>

<style>
	.entry { container-type: inline-size; min-inline-size: 0; list-style: none; }
	.box {
		--thumb: var(--s-16);
		--pad: var(--s-3);
		--ink: var(--text);
		--detail: var(--text-muted);
		position: relative;
		isolation: isolate;
		display: grid;
		grid-template-columns: var(--thumb) minmax(0, 1fr);
		grid-template-areas: 'pic copy' 'pic foot';
		align-content: center;
		column-gap: var(--s-3);
		row-gap: var(--s-2);
		padding: var(--pad);
		border-radius: var(--r-panel);
		overflow-wrap: anywhere;
		text-align: start;
	}
	.hit { position: absolute; inset: 0; z-index: 1; border-radius: inherit; }
	.hit:focus-visible { outline: none; box-shadow: var(--focus-ring); }
	.hit:hover ~ .copy .title { text-decoration: underline; text-underline-offset: 0.16em; }
	.media { display: contents; }
	.pic { grid-area: pic; position: relative; align-self: center; inline-size: 100%; aspect-ratio: 2/3; border-radius: var(--r-btn); }
	.album .pic { aspect-ratio: 1; }
	.past .pic { opacity: 0.78; }
	.stacked .pic::before {
		content: ''; position: absolute; inset: var(--s-2) var(--s-1) calc(-1 * var(--s-1));
		background: var(--surface-3); border-radius: inherit; box-shadow: 0 var(--s-1) 0 var(--line);
	}
	.copy { grid-area: copy; display: grid; align-self: end; gap: var(--s-1); color: var(--detail); min-inline-size: 0; }
	.room .copy { padding-inline-end: var(--tap); }
	.title { font: var(--t-headline); color: var(--ink); text-wrap: pretty; }
	.sub { font: var(--t-footnote); }
	.who { margin-inline-start: var(--s-1); }
	.season { font: var(--t-caption); }
	.full { color: var(--ok-text); }
	.bell { position: absolute; inset-block-start: var(--s-2); inset-inline-end: var(--s-2); z-index: 2; }
	.foot { grid-area: foot; display: flex; flex-wrap: wrap; align-items: center; align-self: start; gap: var(--s-2); }
	.foot :global(.sw) { flex: 1 1 8em; }
	.foot :global(.ea:not(:has(.ui-btn))) { display: none; }
	.box[data-state='notkept'] { --state: var(--wait-text); }
	.box[data-state='problem'] { --state: var(--fail-text); }
	.box[data-state='getting'], .box[data-state='searching'] { --state: var(--info-text); }
	.box[data-state='have'] { --state: var(--ok-text); }
	.box:not(.B) .foot :global(.sw) { color: var(--state, var(--text-muted)); }
	.foot :global(.sw .ring) { border-color: currentColor; }
	.foot :global(.sw:not([data-status='upcoming']) svg) { color: currentColor; }
	@media (max-width: 767px), (pointer: coarse) {
		.bell :global(.ui-ibtn), .foot :global(.ui-btn) { min-inline-size: var(--tap); min-block-size: var(--tap); }
	}

	/* A shared edge lets the eye follow the names down a busy day. */
	.A { padding-inline: var(--s-1); border-radius: var(--r-sm); }
	.A .bell { inset-inline-end: 0; }
	.A:not(.card)::after {
		content: ''; position: absolute; inset-block-end: 0; inset-inline: calc(var(--thumb) + var(--s-4)) 0;
		border-block-end: var(--border-w) solid var(--line);
	}
	.A.today, .E.today { background: color-mix(in srgb, var(--accent-fill) 6%, var(--bg)); }
	@container (min-width: 700px) {
		.A:not(.card) {
			grid-template-columns: var(--thumb) minmax(0, 1fr) minmax(0, 48%);
			grid-template-areas: 'pic copy foot'; align-items: center;
		}
		.A.room { padding-inline-end: var(--s-12); }
		.A .copy, .A .foot { align-self: center; padding-inline-end: 0; }
		.A:not(.card) .bell { inset-block-start: 50%; transform: translateY(-50%); }
		.A .foot { justify-content: flex-end; }
		.A .foot :global(.sw) { flex: 0 1 auto; }
	}

	/* Keep the subject visible above the caption on a narrow banner. */
	.B {
		--ink: var(--on-art);
		--detail: var(--on-art-soft);
		--pad: var(--s-4);
		--toward: to right;
		grid-template-columns: minmax(0, 1fr);
		grid-template-areas: 'copy' 'foot';
		align-content: end;
		min-block-size: clamp(12rem, 54cqi, 16rem);
		padding-block-start: var(--s-16);
		background: var(--on-art-ink);
	}
	.B:dir(rtl) { --toward: to left; }
	.B .pic { position: absolute; grid-area: auto; inset: 0; aspect-ratio: auto; block-size: 100%; border-radius: inherit; z-index: -1; }
	.B .pic::after {
		content: ''; position: absolute; inset: 0; border-radius: inherit;
		background: linear-gradient(to top, var(--shade), color-mix(in srgb, var(--shade) 72%, transparent) 52%, transparent 94%);
	}
	li.entry.in-B .box { block-size: 100%; }
	.B.room .copy { padding-inline-end: 0; }
	/* The wrapper draws no box, yet the picture takes its corners through it. */
	.B .media { border-radius: inherit; }
	.B.stacked .pic::before { display: none; }
	.B .title, .C .title { font: var(--t-title3); letter-spacing: var(--t-title3-track); }
	.B .full { color: var(--ok-on-art); }
	.B .bell :global(.ui-ibtn.glass) { color: var(--on-art); background: color-mix(in srgb, var(--shade) 66%, transparent); }
	.B .bell :global(.ui-ibtn.glass:hover) { background: var(--on-art-ink); }
	.B .foot :global(.sw[data-status='notkept']) { color: var(--wait-on-art); font-weight: 600; }
	.B .foot :global(.sw[data-status='problem']) { color: var(--fail-on-art); }
	.B.today { outline: var(--border-w) solid var(--accent-fill); }
	@container (min-width: 570px) {
		.B { min-block-size: 12rem; padding: var(--s-5); align-content: center; }
		.B .pic::after { background: linear-gradient(var(--toward), var(--shade), color-mix(in srgb, var(--shade) 76%, transparent) 48%, transparent 95%); }
		.B .copy { max-inline-size: 60%; }
		.B .title { font: var(--t-title2); }
		.B .foot :global(.sw) { flex: 0 1 48%; }
		.B .foot { justify-content: space-between; }
	}

	/* A full poster occupies one side of the panel. */
	.C, .D { background: var(--surface-1); box-shadow: var(--shadow-card); outline: var(--border-w) solid var(--line); }
	.C.today, .D.today { outline-color: color-mix(in srgb, var(--accent-fill) 55%, transparent); }
	.C { --thumb: clamp(5rem, 29cqi, 7rem); column-gap: var(--s-4); row-gap: var(--s-3); }
	.C .pic { border-radius: var(--r-card); box-shadow: var(--shadow-card); }
	.C .copy { gap: var(--s-2); }
	.C .foot :global(.sw) { flex: 1 1 6em; font-weight: 600; }
	.C.card .foot { flex-direction: column; align-items: flex-start; }
	.C.card .foot :global(.sw) { flex: none; max-inline-size: 100%; }
	@container (min-width: 610px) {
		.C { --pad: var(--s-4); column-gap: var(--s-5); }
		.C .title { font: var(--t-title2); }
		.C:not(.card) .foot { justify-content: space-between; }
	}

	/* A separate band gives the status the same starting point in every row. */
	.D {
		--thumb: clamp(5rem, 28cqi, 9rem);
		grid-template-areas: 'pic copy' 'foot foot';
		row-gap: var(--pad);
		padding-block-end: 0;
	}
	.D:not(.album):not(.card) .pic { aspect-ratio: 16/10; }
	.D .copy { align-self: center; }
	.D .foot {
		padding: var(--s-3) var(--pad);
		margin-inline: calc(-1 * var(--pad));
		border-block-start: var(--border-w) solid var(--line);
		border-end-start-radius: inherit;
		border-end-end-radius: inherit;
		background: color-mix(in srgb, var(--state, var(--text-muted)) 8%, var(--surface-1));
	}
	.D .foot :global(.sw) { align-items: center; color: var(--state, var(--text)); }
	.D .foot :global(.ui-btn) { background: var(--surface-1); box-shadow: inset 0 0 0 var(--border-w) var(--line); }
	.D .foot :global(.ui-btn:hover) { background: var(--surface-3); }

	/* Every row keeps the same columns, so a release without a time lines up too. */
	.E { --thumb: var(--s-16); border-radius: var(--r-btn); }
	.E:not(.card) { column-gap: var(--s-4); }
	.hour { grid-area: hour; font: var(--t-subhead); font-weight: 700; font-variant-numeric: tabular-nums; color: var(--accent-text); text-align: center; }
	.E:not(.card)::before {
		content: ''; position: absolute; inset-block: var(--s-3);
		inset-inline-start: calc(var(--pad) + var(--thumb) + var(--s-2));
		border-inline-start: var(--border-w) solid var(--line-strong);
	}
	@container (max-width: 519px) {
		.E:not(.card) .pic { inline-size: var(--s-12); justify-self: center; }
		.E.rail:not(.card) .media { display: grid; grid-area: pic; grid-template-areas: 'hour' 'pic'; gap: var(--s-2); align-self: start; }
	}
	@container (min-width: 520px) {
		.E:not(.card) {
			grid-template-columns: 6rem var(--thumb) minmax(0, 1fr);
			grid-template-areas: 'hour pic copy' 'hour pic foot';
		}
		.E:not(.card)::before { inset-inline-start: calc(var(--pad) + 6rem + var(--s-2)); }
		.E.rail:not(.card) .hour { align-self: center; font: var(--t-title3); }
		.E .foot { gap: var(--s-4); }
	}

	/* Cards keep their portrait proportions even in a wide day column. */
	.box.card:not(.B) { grid-template-columns: minmax(0, 1fr); grid-template-areas: 'pic' 'copy' 'foot'; }
	.box.card .copy { padding-inline-end: 0; }
	.card:not(.B):not(.C) .bell :global(.ui-ibtn) {
		background: color-mix(in srgb, var(--shade) 72%, transparent); color: var(--on-art);
	}
	.C.card { padding: var(--s-2) var(--s-2) var(--s-4); }
	.C.card.room .copy { min-block-size: var(--tap); align-content: start; }
	.C.card.room .title { padding-inline-end: var(--tap); }
	.C.card .bell { grid-area: copy; inset-block-start: 0; inset-inline-end: 0; }
	.E.card.rail { grid-template-areas: 'hour' 'pic' 'copy' 'foot'; }
	.E.card.rail .pic { inline-size: 100%; margin: 0; }
	.E.card.rail .hour { text-align: start; padding-inline-end: var(--tap); min-block-size: var(--tap); display: flex; align-items: center; }
	.E.card.rail .copy { min-block-size: 0; }
	.B.card { min-block-size: 130cqi; padding-block-start: max(45cqi, var(--s-16)); }
	.card .foot :global(.ea), .card .foot :global(.ui-btn) { inline-size: 100%; }
	@container (max-width: 290px) {
		.box:not(.card):not(.B) { --thumb: var(--s-12); --pad: var(--s-2); column-gap: var(--s-2); }
		.C .title, .B .title { font: var(--t-headline); }
		.E:not(.card)::before { display: none; }
	}
</style>
