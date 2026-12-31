<script lang="ts">
	// The variant part page: one person-actions form alone, chosen by ?v=now or
	// ?v=A to ?v=E. The box with data-part holds the component as people meet
	// it: three lists of people, the single place on a profile, and the states
	// that matter, each under a small label. The sheets draw inline, in the
	// flow, never over the page. The shoot tool crops to data-part.
	import { page } from '$app/state';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Avatar from '#lib/ui/Avatar.svelte';
	import Now from '#lib/variants/person-actions/Now.svelte';
	import A from '#lib/variants/person-actions/A.svelte';
	import B from '#lib/variants/person-actions/B.svelte';
	import C from '#lib/variants/person-actions/C.svelte';
	import D from '#lib/variants/person-actions/D.svelte';
	import E from '#lib/variants/person-actions/E.svelte';
	import BlockSheet from '#lib/variants/person-actions/BlockSheet.svelte';
	import ReportSheet from '#lib/variants/person-actions/ReportSheet.svelte';
	import { personName, type FollowState, type Person, type PersonActionsProps } from '#lib/variants/person-actions/types.ts';

	const v = $derived(page.url.searchParams.get('v') ?? 'now');
	const Comp = $derived(v === 'A' ? A : v === 'B' ? B : v === 'C' ? C : v === 'D' ? D : v === 'E' ? E : Now);
	// C and E take the full width of the header, like on the real page.
	const wide = $derived(v === 'C' || v === 'E');

	// Made-up accounts, the same people in every picture.
	const P: Record<string, Person> = {
		nightowl: { user_id: 12, display_name: 'Night Owl', handle: 'nightowl', avatar_url: null, bio: 'Films and shows, mostly at night.' },
		puck: { user_id: 13, display_name: 'Puck', handle: 'puck', avatar_url: null },
		river: { user_id: 14, display_name: 'River', handle: 'river', avatar_url: null },
		ada: { user_id: 15, display_name: 'Ada', handle: 'ada', avatar_url: null },
		milo: { user_id: 16, display_name: 'Milo', handle: 'milo', avatar_url: null },
		gus: { user_id: 17, display_name: 'Gus', handle: 'gus', avatar_url: null },
		long: { user_id: 18, display_name: 'Alexandra Catherine Nightingale', handle: 'alexandra-nightingale', avatar_url: null }
	};

	interface Row {
		person: Person;
		state: FollowState;
		blocked?: boolean;
		canAct?: boolean;
	}

	// Three lists with different titles. The Followers list carries a long
	// name; the Following list carries a viewer who may not act; the Blocked
	// list carries the one way back.
	const lists: { title: string; rows: Row[] }[] = [
		{
			title: t('profiles.requests.followers'),
			rows: [
				{ person: P.river, state: 'none' },
				{ person: P.ada, state: 'approved' },
				{ person: P.milo, state: 'pending' },
				{ person: P.long, state: 'none' }
			]
		},
		{
			title: t('profiles.follow.following'),
			rows: [
				{ person: P.nightowl, state: 'approved' },
				{ person: P.puck, state: 'none', canAct: false }
			]
		},
		{
			title: t('profiles.requests.blocked'),
			rows: [{ person: P.gus, state: 'none', blocked: true }]
		}
	];

	// The states that matter, each under a small label. The block and report
	// sheets draw inline as still panels.
	const states: { label: string; props: PersonActionsProps }[] = [
		{ label: t('profiles.follow.requested'), props: { person: P.river, state: 'pending', place: 'header' } },
		{ label: t('profiles.follow.following'), props: { person: P.river, state: 'approved', place: 'header' } },
		{ label: t('profiles.variant.labelDeclined'), props: { person: P.river, state: 'declined', place: 'header' } },
		{ label: t('profiles.variant.labelBusy'), props: { person: P.river, state: 'none', busy: true, place: 'header' } }
	];
</script>

<div class="box" class:stacked={v === 'B' || v === 'C' || v === 'D' || v === 'E'} data-part>
	<h1 class="title">{t('profiles.variant.title')}</h1>

	{#each lists as list (list.title)}
		<section class="group">
			<h2 class="cap">{list.title}</h2>
			<div class="prows">
				{#each list.rows as row (row.person.user_id)}
					<div class="prow">
						<Avatar name={personName(row.person)} src={row.person.avatar_url} size={40} label={personName(row.person)} />
						<span class="who">
							<b>{personName(row.person)}</b>
							<span class="handle">@{row.person.handle}</span>
						</span>
						<span class="act">
							<Comp person={row.person} state={row.state} blocked={row.blocked} canAct={row.canAct} place="row" expanded={v === 'C' && row.person.user_id === 16} />
						</span>
					</div>
				{/each}
			</div>
		</section>
	{/each}

	<section class="group">
		<h2 class="cap">{t('profiles.variant.single')}</h2>
		<div class="single">
			<div class="minihead">
				<Avatar name={personName(P.nightowl)} src={P.nightowl.avatar_url} size={64} label={personName(P.nightowl)} />
				<span class="who">
					<h3 class="name">{personName(P.nightowl)}</h3>
					<span class="handle">@{P.nightowl.handle}</span>
					<span class="bio">{P.nightowl.bio}</span>
					<span class="counts">
						<span>{t('profiles.follow.followersCount', { n: 12 })}</span>
						<span>{t('profiles.follow.followingCount', { n: 4 })}</span>
					</span>
				</span>
				{#if !wide}
					<span class="actsingle end">
						<Comp person={P.nightowl} state="none" place="header" />
					</span>
				{/if}
			</div>
			{#if wide}
				<Comp person={P.nightowl} state="none" place="header" />
			{/if}
		</div>
	</section>

	{#each states as s (s.label)}
		<section class="group narrow">
			<h2 class="cap">{s.label}</h2>
			<span class="actsingle">
				<Comp {...s.props} />
			</span>
		</section>
	{/each}

	<section class="group narrow">
		<h2 class="cap">{t('profiles.variant.labelBlockSheet')}</h2>
		<BlockSheet person={P.river} inline />
	</section>

	<section class="group narrow">
		<h2 class="cap">{t('profiles.variant.labelReportSheet')}</h2>
		<ReportSheet person={P.river} inline picked="spam" />
	</section>
</div>

<style>
	.box {
		padding: var(--s-4);
		display: flex;
		flex-direction: column;
		gap: var(--s-6);
		max-width: 960px;
		margin: 0 auto;
		min-width: 0;
	}
	.title { font: var(--t-title2); letter-spacing: var(--t-title2-track); }
	.group { display: flex; flex-direction: column; gap: var(--s-3); min-width: 0; }
	.cap {
		color: var(--text-muted);
		font: var(--t-footnote);
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: var(--tracking-body);
	}
	.prows { display: flex; flex-direction: column; gap: var(--s-2); max-width: 460px; min-width: 0; }
	.prow {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--s-3);
		padding: var(--s-2) var(--s-3);
		border-radius: var(--r-btn);
		background: var(--surface-1);
		box-shadow: inset 0 0 0 var(--border-w) var(--line);
		min-width: 0;
	}
	.who { display: flex; flex-direction: column; gap: var(--s-1); flex: 1 1 140px; min-width: 0; }
	.who b { font: var(--t-callout); font-weight: 600; overflow-wrap: anywhere; }
	.handle { color: var(--text-muted); font: var(--t-footnote); overflow-wrap: anywhere; }
	.act { display: flex; justify-content: flex-end; flex: 1 1 auto; min-width: 0; }
	/* B, C, D and E are wider than a row beside a name, so their rows carry the
		control on a second line under the person, at every width. */
	.stacked .act { flex: 1 1 100%; justify-content: flex-start; }
	.single { display: flex; flex-direction: column; gap: var(--s-3); min-width: 0; }
	.minihead { display: flex; flex-wrap: wrap; align-items: center; gap: var(--s-4); min-width: 0; }
	.minihead .who { flex: 1 1 auto; }
	.name { font: var(--t-title2); letter-spacing: var(--t-title2-track); overflow-wrap: anywhere; }
	.bio { color: var(--text-muted); font: var(--t-callout); overflow-wrap: anywhere; }
	.counts { display: flex; flex-wrap: wrap; gap: var(--s-4); color: var(--text-muted); font: var(--t-callout); }
	.actsingle { display: flex; justify-content: flex-start; min-width: 0; }
	.actsingle.end { margin-inline-start: auto; }
	.narrow { max-width: 460px; }
	@media (max-width: 767px) {
		.prows, .narrow { max-width: none; }
		/* Phone rows carry the action on its own line under the person, the
			way the requests page draws its rows, so every row keeps one rhythm. */
		.act { flex: 1 1 100%; justify-content: flex-start; }
		.actsingle.end { margin-inline-start: 0; }
	}
</style>
