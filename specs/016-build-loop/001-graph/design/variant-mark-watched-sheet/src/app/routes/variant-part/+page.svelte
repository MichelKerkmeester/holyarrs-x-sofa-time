<script lang="ts">
	// The part page for the mark-watched sheet: one form alone in a box,
	// chosen by ?v=now or ?v=A to ?v=E, with the states that matter drawn
	// inline under it, each with a small label. The facts are made up and
	// stay the same for every form; now shows the present component with the
	// same data. The names and posters come from the demo server, and
	// data-posters-done tells the picture tool the read settled.
	import { page } from '$app/state';
	import { onMount, type Component } from 'svelte';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { api } from '#lib/core/api.ts';
	import Toast from '../(frame)/Toast.svelte';
	import Now from '#lib/variants/mark-watched-sheet/Now.svelte';
	import A from '#lib/variants/mark-watched-sheet/A.svelte';
	import B from '#lib/variants/mark-watched-sheet/B.svelte';
	import C from '#lib/variants/mark-watched-sheet/C.svelte';
	import D from '#lib/variants/mark-watched-sheet/D.svelte';
	import E from '#lib/variants/mark-watched-sheet/E.svelte';
	import Demo from '#lib/variants/mark-watched-sheet/Demo.svelte';
	import { movieProps, showProps, type Meta } from '#lib/variants/mark-watched-sheet/specimens.ts';
	import type { MarkSheetProps } from '#lib/variants/mark-watched-sheet/types.ts';

	const forms: Record<string, Component<MarkSheetProps>> = { now: Now, A, B, C, D, E };
	const key = $derived(page.url.searchParams.get('v') ?? 'now');
	const Variant = $derived(forms[key] ?? Now);

	// The present form shows the poster and name only on a phone, like the
	// sheet it stands in; the five forms always show them.
	let phone = $state(false);
	$effect(() => {
		const mq = matchMedia('(max-width: 767px)');
		const set = () => (phone = mq.matches);
		set();
		mq.addEventListener('change', set);
		return () => mq.removeEventListener('change', set);
	});

	const empty: Meta = { name: '', poster: null };
	let showMeta = $state<Meta>(empty);
	let movieMeta = $state<Meta>(empty);
	let postersDone = $state(false);
	onMount(() => {
		(async () => {
			try {
				const r = await api.get<{ name?: string; poster?: string }>('/metadata/show/800004');
				showMeta = { name: r.name ?? '', poster: r.poster ?? null };
			} catch {
				// The sheet draws without a poster.
			}
			try {
				const r = await api.get<{ name?: string; poster?: string }>('/metadata/movie/900027');
				movieMeta = { name: r.name ?? '', poster: r.poster ?? null };
			} catch {
				// The sheet draws without a poster.
			}
		})().finally(() => (postersDone = true));
	});

	const noop = () => {};
	// The close X belongs to the phone sheet; the desktop panel closes on an
	// outside press, so the forms draw it only on a phone.
	const main = $derived(showProps(showMeta, { phone, closable: phone }));
	const film = $derived(movieProps(movieMeta, { phone, closable: phone }));
	// One season mark half done: the release row saves, three of the seven
	// episodes of the season are written.
	const saving = $derived(
		showProps(showMeta, {
			phone,
			closable: phone,
			selectedId: 'season',
			busy: 'release',
			savingLine: t('discover.titleWatched.saving', { done: 3, total: 7 })
		})
	);
	const loading = $derived(showProps(showMeta, { phone, closable: phone, loading: true }));
	const failedText = $derived(t('discover.titleWatched.partial', { n: 3, total: 7 }));
	const doneText = $derived(t('discover.titleWatched.markedNext', { season: 2, episode: 4, nextSeason: 2, nextEpisode: 5 }));
	const undoLabel = $derived(t('discover.titleWatched.undo'));
</script>

<svelte:head><title>mark-watched-sheet variants · HolyArrs</title></svelte:head>

<div class="wrap">
	<div class="box" data-part data-posters-done={postersDone}>
		<div class="main">
			<Demo props={main} form={Variant} />
		</div>

		<section class="state">
			<h2 class="caption">{t('variantparts.mark.film')}</h2>
			<Demo props={film} form={Variant} />
		</section>

		<section class="state">
			<h2 class="caption">{t('variantparts.mark.saving')}</h2>
			<Demo props={saving} form={Variant} />
		</section>

		<section class="state">
			<h2 class="caption">{t('variantparts.mark.loading')}</h2>
			<Demo props={loading} form={Variant} />
		</section>

		<section class="state">
			<h2 class="caption">{t('variantparts.mark.failed')}</h2>
			<Toast text={failedText} tone="warn" action={{ label: undoLabel, run: noop }} />
		</section>

		<section class="state">
			<h2 class="caption">{t('variantparts.mark.done')}</h2>
			<Toast text={doneText} tone="ok" action={{ label: undoLabel, run: noop }} />
		</section>
	</div>
</div>

<style>
	.wrap { padding: var(--s-4); }
	/* The box is as wide as the place of the sheet on the real page: the
	   phone sheet, and the 360 panel of the desktop popover. */
	.box { max-width: 400px; margin-inline: auto; padding: var(--s-4); border: var(--border-w) solid var(--line); border-radius: var(--r-panel); background: var(--bg); }
	@media (min-width: 768px) { .box { max-width: 360px; } }
	.main { margin-block-end: var(--s-6); }
	.state { margin-block-end: var(--s-6); padding-block-start: var(--s-5); border-block-start: var(--border-w) solid var(--line); }
	.state:last-child { margin-block-end: 0; }
	.caption { margin: 0 0 var(--s-3); color: var(--text-muted); font: var(--t-footnote); font-weight: 600; text-transform: uppercase; }
</style>
