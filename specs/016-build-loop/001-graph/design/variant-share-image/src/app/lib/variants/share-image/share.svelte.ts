// The working parts every form of the share-image actions shares. The PNG is
// built when the view opens, so a press on Share reaches the share sheet inside
// the press, and both buttons wait as busy until it is ready. A save is confirmed
// with a toast, a cancelled share says nothing, a failed save or share leaves a
// short line. Demo flags draw one state on the variant page without building.
import { onDestroy } from 'svelte';
import { t, tn } from '#lib/core/i18n/i18n.svelte.ts';
import { sized } from '#lib/core/tmdb-image.ts';
import { toasts } from '#lib/core/toasts.svelte.ts';
import { busiestDayLabel } from '#lib/mediaservers/month.svelte.ts';
import {
	renderWrappedPng,
	supportsFileShare,
	toWrappedImageModel,
	wrappedFilename,
	type WrappedImageLabels,
	type WrappedImagePalette,
	type WrappedImagePictures,
	type WrappedImageSource,
} from '#lib/mediaservers/wrapped-image.ts';
import type { ShareImageDemo } from './types.ts';

export class ShareImage {
	root = $state<HTMLElement>();
	private blob = $state<Blob | null>(null);
	private buildFailed = $state(false);
	private shareErr = $state(false);
	private shareOk = $state(false);
	private alive = true;
	private started = false;
	private source: WrappedImageSource;
	private demo: ShareImageDemo | undefined;

	constructor(source: WrappedImageSource, demo?: ShareImageDemo) {
		this.source = source;
		this.demo = demo;
		$effect(() => {
			// The name line arrives with the profile answer, so the render waits for it.
			if (this.demo || this.started || !this.source.whose || !this.model || !this.root) return;
			this.started = true;
			this.shareOk = supportsFileShare(navigator);
			void this.build();
		});
		onDestroy(() => {
			this.alive = false;
		});
	}

	get model() {
		return toWrappedImageModel(this.source);
	}
	get busy() {
		return this.demo ? Boolean(this.demo.busy) : !this.blob && !this.buildFailed;
	}
	get canShare() {
		return this.demo ? !this.demo.noShare : this.shareOk;
	}
	get saveFailed() {
		return this.demo ? Boolean(this.demo.saveFailed) : this.buildFailed;
	}
	get shareFailed() {
		return this.demo ? Boolean(this.demo.shareFailed) : this.shareErr;
	}

	// One picture of the app itself, or null. An address outside the app is never
	// loaded, so the canvas stays clean and the PNG can be exported.
	private ownPicture(url: string, as: 'poster' | 'large'): Promise<HTMLImageElement | null> {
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
	private palette(): WrappedImagePalette {
		const cs = getComputedStyle(this.root as HTMLElement);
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

	private labels(m: NonNullable<ReturnType<typeof toWrappedImageModel>>): WrappedImageLabels {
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

	private async build(): Promise<void> {
		const m = this.model;
		if (!m || !this.root) return;
		this.buildFailed = false;
		this.shareErr = false;
		const top = m.topShow;
		const pictures: WrappedImagePictures = {
			poster: top?.poster ? await this.ownPicture(top.poster, 'poster') : null,
			backdrop: m.backdrop ? await this.ownPicture(m.backdrop, 'large') : null,
			direction: getComputedStyle(document.documentElement).direction === 'rtl' ? 'rtl' : 'ltr',
		};
		try {
			const png = await renderWrappedPng(m, this.labels(m), this.palette(), { pictures });
			if (!this.alive) return;
			this.blob = png;
			// Mockup only: the shot steps read the kept PNG from here.
			(window as unknown as { __wrappedBlob?: Blob }).__wrappedBlob = png;
		} catch {
			if (this.alive) this.buildFailed = true;
		}
	}

	save = (): void => {
		if (this.demo) return;
		if (!this.blob) {
			void this.build();
			return;
		}
		const url = URL.createObjectURL(this.blob);
		const a = document.createElement('a');
		a.href = url;
		a.download = wrappedFilename(this.source.period);
		document.body.appendChild(a);
		a.click();
		a.remove();
		setTimeout(() => URL.revokeObjectURL(url), 0);
		toasts.push(t('mediaservers.month.wrapped.actions.saved'), 'ok');
	};

	share = (): void => {
		if (this.demo) return;
		if (!this.blob) {
			void this.build();
			return;
		}
		const file = new File([this.blob], wrappedFilename(this.source.period), { type: 'image/png' });
		try {
			// No await before this call, so the sheet sees the press itself.
			navigator.share({ files: [file] }).catch((e: unknown) => {
				if ((e as Error | null)?.name !== 'AbortError') this.shareErr = true;
			});
		} catch {
			this.shareErr = true;
		}
	};
}
