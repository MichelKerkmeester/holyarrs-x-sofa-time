<script lang="ts">
	// The part page for the rating prompt: one form alone in a box, chosen by
	// ?v=now or ?v=A to ?v=E, with the states that matter drawn inline under
	// it, each with a small label. The facts are made up and stay the same for
	// every form; now shows the present component with the same data. The names
	// and posters come from the demo server, and data-posters-done tells the
	// picture tool the read settled.
	import { page } from '$app/state';
	import { onMount, type Component } from 'svelte';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { api } from '#lib/core/api.ts';
	import Now from '#lib/variants/rating-prompt/Now.svelte';
	import A from '#lib/variants/rating-prompt/A.svelte';
	import B from '#lib/variants/rating-prompt/B.svelte';
	import C from '#lib/variants/rating-prompt/C.svelte';
	import D from '#lib/variants/rating-prompt/D.svelte';
	import E from '#lib/variants/rating-prompt/E.svelte';
	import { movieProps, seasonProps, type Meta } from '#lib/variants/rating-prompt/specimens.ts';
	import type { RatingPromptProps } from '#lib/variants/rating-prompt/types.ts';

	const forms: Record<string, Component<RatingPromptProps>> = { now: Now, A, B, C, D, E };
	const key = $derived(page.url.searchParams.get('v') ?? 'now');
	const Variant = $derived(forms[key] ?? Now);

	let phone = $state(false);
	$effect(() => {
		const mq = matchMedia('(max-width: 767px)');
		const set = () => (phone = mq.matches);
		set();
		mq.addEventListener('change', set);
		return () => mq.removeEventListener('change', set);
	});

	const empty: Meta = { name: '', poster: null };
	let movie = $state<Meta>(empty);
	let show = $state<Meta>(empty);
	let postersDone = $state(false);
	// The demo server names its pictures over plain http, and Poster draws only
	// https or root-relative sources, so the address goes protocol-relative,
	// the same form the present mockup's answers carry.
	const norm = (u: string | undefined) => (u ? u.replace(/^https?:/, '') : null);
	onMount(() => {
		(async () => {
			try {
				const r = await api.get<{ name?: string; poster?: string }>('/metadata/movie/900021');
				movie = { name: r.name ?? '', poster: norm(r.poster) };
			} catch {
				// The form draws without a poster.
			}
			try {
				const r = await api.get<{ name?: string; poster?: string }>('/metadata/show/800002');
				show = { name: r.name ?? '', poster: norm(r.poster) };
			} catch {
				// The form draws without a poster.
			}
		})().finally(() => (postersDone = true));
	});

	// One dataset for every form: the movie question as people meet it, a score
	// chosen, a finished season with a score and a typed note, the reading
	// shapes, a failed read, a save in flight and a failed save.
	const main = $derived(movieProps(movie, { phone }));
	const chosen = $derived(movieProps(movie, { phone, score: 8 }));
	const noted = $derived(seasonProps(show, { phone, score: 8, note: t('variantparts.rating.note') }));
	const reading = $derived(movieProps(movie, { phone, reading: true }));
	const readFailed = $derived(movieProps(movie, { phone, readFailed: true }));
	const saving = $derived(movieProps(movie, { phone, score: 9, busy: true }));
	const saveFailed = $derived(movieProps(movie, { phone, score: 7, saveFailed: true, detail: t('variantparts.rating.serverBusy') }));
</script>

<svelte:head><title>rating-prompt variants · HolyArrs</title></svelte:head>

<div class="wrap">
	<div class="box" class:wide={key === 'C'} class:art={key === 'E'} data-part data-posters-done={postersDone}>
		<div class="main">
			<h2 class="caption">{t('variantparts.rating.main')}</h2>
			<Variant {...main} />
		</div>

		<section class="state">
			<h2 class="caption">{t('variantparts.rating.chosen')}</h2>
			<Variant {...chosen} />
		</section>

		<section class="state">
			<h2 class="caption">{t('variantparts.rating.noted')}</h2>
			<Variant {...noted} />
		</section>

		<section class="state">
			<h2 class="caption">{t('variantparts.rating.reading')}</h2>
			<Variant {...reading} />
		</section>

		<section class="state">
			<h2 class="caption">{t('variantparts.rating.readFailed')}</h2>
			<Variant {...readFailed} />
		</section>

		<section class="state">
			<h2 class="caption">{t('variantparts.rating.saving')}</h2>
			<Variant {...saving} />
		</section>

		<section class="state">
			<h2 class="caption">{t('variantparts.rating.saveFailed')}</h2>
			<Variant {...saveFailed} />
		</section>
	</div>
</div>

<style>
	.wrap { padding: var(--s-4); }
	/* The box is as wide as the place of the form on the real page: the small
	   dialog of the sheet forms, the wide window of the art form, and the page
	   column of the inline card. On a phone every place fills the width. */
	.box { margin-inline: auto; padding: var(--s-4); border: var(--border-w) solid var(--line); border-radius: var(--r-panel); background: var(--bg); }
	.main { margin-block-end: var(--s-6); }
	.state { margin-block-end: var(--s-6); padding-block-start: var(--s-5); border-block-start: var(--border-w) solid var(--line); }
	.state:last-child { margin-block-end: 0; }
	.caption { margin: 0 0 var(--s-3); color: var(--text-muted); font: var(--t-footnote); font-weight: 600; text-transform: uppercase; }
	@media (min-width: 768px) {
		.box { max-width: 400px; }
		.box.wide { max-width: 940px; }
		.box.art { max-width: 560px; }
	}
</style>
