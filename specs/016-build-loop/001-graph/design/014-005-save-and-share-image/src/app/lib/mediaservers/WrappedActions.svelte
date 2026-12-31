<script lang="ts">
	// The save and share buttons of the Wrapped view. The PNG is built when the
	// view opens, so a press on Share reaches the share sheet inside the press.
	import { onDestroy } from 'svelte';
	import { t, tn } from '#lib/core/i18n/i18n.svelte.ts';
	import { sized } from '#lib/core/tmdb-image.ts';
	import { toasts } from '#lib/core/toasts.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import { busiestDayLabel } from './month.svelte.ts';
	import {
		renderWrappedPng,
		supportsFileShare,
		toWrappedImageModel,
		wrappedFilename,
		type WrappedImageLabels,
		type WrappedImagePalette,
		type WrappedImagePictures,
		type WrappedImageSource,
	} from './wrapped-image.ts';

	let { source }: { source: WrappedImageSource } = $props();

	let root = $state<HTMLDivElement>();
	let blob = $state<Blob | null>(null);
	let failed = $state(false);
	let shareFailed = $state(false);
	let shareOk = $state(false);
	let alive = true;
	let started = false;

	const busy = $derived(!blob && !failed);
	const model = $derived(toWrappedImageModel(source));

	// One picture of the app itself, or null. An address outside the app is never
	// loaded, so the canvas stays clean and the PNG can be exported.
	function ownPicture(url: string, as: 'poster' | 'large'): Promise<HTMLImageElement | null> {
		const src = sized(url, as);
		if (!src.startsWith('/')) return Promise.resolve(null);
		return new Promise((resolve) => {
			const img = new Image();
			img.onload = () => resolve(img);
			img.onerror = () => resolve(null);
			img.src = src;
		});
	}

	// The look comes from the computed tokens of the card, never from literals.
	function palette(): WrappedImagePalette {
		const cs = getComputedStyle(root as HTMLDivElement);
		const v = (name: string) => cs.getPropertyValue(name).trim();
		return {
			background: v('--surface-1'),
			surface: v('--surface-2'),
			text: v('--text'),
			muted: v('--text-muted'),
			accent: v('--accent'),
			logoBase: v('--logo-base'),
			logoRed: v('--logo-red'),
			logoGrey: v('--logo-grey'),
			logoStar: v('--logo-star'),
			font: cs.fontFamily,
		};
	}

	function labels(m: NonNullable<ReturnType<typeof toWrappedImageModel>>): WrappedImageLabels {
		return {
			mark: t('mediaservers.month.wrapped.title'),
			whose: m.whose,
			heading: m.heading,
			episodes: String(m.episodes),
			episodesWord: tn('mediaservers.month.wrapped.episodes', m.episodes),
			movies: String(m.movies),
			moviesWord: tn('mediaservers.month.wrapped.movies', m.movies),
			hours: t('mediaservers.month.wrapped.hours', { n: m.aboutHours }),
			watched: t('mediaservers.month.wrapped.watched'),
			mostWatched: t('mediaservers.month.wrapped.mostWatched').toUpperCase(),
			showName: m.topShow?.title ?? '',
			showPlays: m.topShow ? tn('mediaservers.month.wrapped.topShowPlays', m.topShow.plays) : '',
			busiestDay: t('mediaservers.month.wrapped.busiestDay').toUpperCase(),
			busiestDate: m.busiestDay ? busiestDayLabel(m.busiestDay.date) : '',
			busiestPlays: m.busiestDay ? tn('mediaservers.month.wrapped.busiestPlays', m.busiestDay.plays) : '',
			topGenre: t('mediaservers.month.wrapped.topGenre').toUpperCase(),
			genre: m.topGenre,
			hoursEstimated: t('mediaservers.month.wrapped.hoursEstimated'),
		};
	}

	async function build(): Promise<void> {
		const m = model;
		if (!m || !root) return;
		failed = false;
		shareFailed = false;
		const top = m.topShow;
		const pictures: WrappedImagePictures = {
			poster: top?.poster ? await ownPicture(top.poster, 'poster') : null,
			backdrop: m.backdrop ? await ownPicture(m.backdrop, 'large') : null,
			direction: getComputedStyle(document.documentElement).direction === 'rtl' ? 'rtl' : 'ltr',
		};
		try {
			const png = await renderWrappedPng(m, labels(m), palette(), { pictures });
			if (!alive) return;
			blob = png;
			// Mockup only: the shot steps read the kept PNG from here.
			(window as unknown as { __wrappedBlob?: Blob }).__wrappedBlob = png;
		} catch {
			if (alive) failed = true;
		}
	}

	$effect(() => {
		// The name line arrives with the profile answer, so the render waits for it.
		if (started || !source.whose || !model || !root) return;
		started = true;
		shareOk = supportsFileShare(navigator);
		void build();
	});

	onDestroy(() => {
		alive = false;
	});

	function save(): void {
		if (!blob) {
			void build();
			return;
		}
		const url = URL.createObjectURL(blob);
		const a = document.createElement('a');
		a.href = url;
		a.download = wrappedFilename(source.period);
		document.body.appendChild(a);
		a.click();
		a.remove();
		setTimeout(() => URL.revokeObjectURL(url), 0);
		toasts.push(t('mediaservers.month.wrapped.actions.saved'), 'ok');
	}

	function share(): void {
		if (!blob) {
			void build();
			return;
		}
		const file = new File([blob], wrappedFilename(source.period), { type: 'image/png' });
		try {
			// No await before this call, so the sheet sees the press itself.
			navigator.share({ files: [file] }).catch((e: unknown) => {
				if ((e as Error | null)?.name !== 'AbortError') shareFailed = true;
			});
		} catch {
			shareFailed = true;
		}
	}
</script>

{#if model}
	<div class="actions" bind:this={root}>
		{#if shareFailed}
			<p class="alert" role="alert">{t('mediaservers.month.wrapped.actions.shareFailed')}</p>
		{/if}
		{#if failed}
			<p class="alert" role="alert">{t('mediaservers.month.wrapped.actions.saveFailed')}</p>
		{/if}
		<div class="row">
			<div class="buttons">
				{#if shareOk}
					<Button variant="primary" icon="share" data-testid="wrapped-share" busy={busy} onclick={share}>
						{t('mediaservers.month.wrapped.actions.share')}
					</Button>
				{/if}
				<Button variant={shareOk ? 'secondary' : 'primary'} icon="download" data-testid="wrapped-save" busy={busy} onclick={save}>
					{t('mediaservers.month.wrapped.actions.save')}
				</Button>
			</div>
			<p class="off">{t('mediaservers.month.wrapped.actions.nameOff')}</p>
		</div>
	</div>
{/if}

<style>
	.actions {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--s-2);
		width: 100%;
	}
	.row {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--s-2);
	}
	.buttons {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: var(--s-2);
	}
	/* On the phone the line stands above the buttons, on desktop beside them. */
	.off {
		order: -1;
		margin: 0;
		font: var(--t-footnote);
		color: var(--text-muted);
	}
	.alert {
		margin: 0;
		font: var(--t-callout);
		color: var(--fail-text);
	}
	@media (min-width: 768px) {
		.row {
			flex-direction: row;
			justify-content: center;
		}
		.off {
			order: 0;
		}
	}
</style>
