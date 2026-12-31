// The Wrapped card as a PNG the person can save or share. The model copies only
// the shown fields, so a server name or address never reaches the picture.
import type { MonthSummary } from './month.svelte.ts';

export type WrappedImageSource = {
	period: string;
	whose: string;
	heading: string;
	summary: MonthSummary | null;
	estimated: boolean;
};

export type WrappedImageSummary = {
	episodes: number;
	movies: number;
	aboutHours: number;
	topShow: { title: string; plays: number; poster: string; backdrop: string } | null;
	busiestDay: { date: string; plays: number } | null;
	topGenre: string;
};

export type WrappedImageModel = {
	period: string;
	whose: string;
	heading: string;
	episodes: number;
	movies: number;
	aboutHours: number;
	estimated: boolean;
	topShow: { title: string; plays: number; poster: string } | null;
	backdrop: string;
	busiestDay: { date: string; plays: number } | null;
	topGenre: string;
};

// Every drawn line, already formatted in the app's language.
export type WrappedImageLabels = {
	mark: string;
	whose: string;
	heading: string;
	episodes: string;
	episodesWord: string;
	movies: string;
	moviesWord: string;
	hours: string;
	watched: string;
	mostWatched: string;
	showName: string;
	showPlays: string;
	busiestDay: string;
	busiestDate: string;
	busiestPlays: string;
	topGenre: string;
	genre: string;
	hoursEstimated: string;
};

// The look, read from the computed tokens of the card. No colour is written here.
export type WrappedImagePalette = {
	background: string;
	surface: string;
	text: string;
	muted: string;
	accent: string;
	logoBase: string;
	logoRed: string;
	logoGrey: string;
	logoStar: string;
	font: string;
};

export type WrappedImagePictures = {
	poster: HTMLImageElement | null;
	backdrop: HTMLImageElement | null;
	direction: 'ltr' | 'rtl';
};

export type WrappedImageSize = { width: number; height: number };

// Copies only the whitelisted fields. Anything else in the source stays out.
export function toWrappedImageModel(source: WrappedImageSource): WrappedImageModel | null {
	const s = source.summary;
	if (!s) return null;
	const top = s.top_show;
	return {
		period: source.period,
		whose: source.whose,
		heading: source.heading,
		episodes: s.episodes,
		movies: s.movies,
		aboutHours: s.about_hours,
		estimated: source.estimated,
		topShow: top ? { title: top.title, plays: top.plays, poster: top.poster } : null,
		backdrop: top?.backdrop ?? '',
		busiestDay: s.busiest_day ? { date: s.busiest_day.date, plays: s.busiest_day.plays } : null,
		topGenre: s.top_genre,
	};
}

export function wrappedFilename(period: string): string {
	if (/^\d{4}-\d{2}$/.test(period)) return `wrapped-${period}.png`;
	if (/^\d{4}$/.test(period)) return `wrapped-${period}.png`;
	return 'wrapped.png';
}

// Sharing a file needs both the share sheet and a yes for a PNG file.
export function supportsFileShare(nav: Navigator | undefined): boolean {
	if (!nav || !nav.share || !nav.canShare) return false;
	try {
		return nav.canShare({ files: [new File([''], 'wrapped.png', { type: 'image/png' })] }) === true;
	} catch {
		return false;
	}
}

// Adds an alpha to a computed colour. Hex and rgb() forms are parsed, since a
// custom property keeps the form it was written in. Anything else passes through.
function withAlpha(color: string, alpha: number): string {
	const c = color.trim();
	const hex = /^#([0-9a-f]{3,8})$/i.exec(c);
	if (hex) {
		let h = hex[1];
		if (h.length === 3 || h.length === 4) h = [...h].map((ch) => ch + ch).join('');
		const n = parseInt(h.slice(0, 6), 16);
		const a = h.length >= 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1;
		return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${Math.round(alpha * a * 1000) / 1000})`;
	}
	const m = /^rgba?\(([^)]+)\)$/.exec(c);
	if (!m) return c;
	const parts = m[1].split(/[\s,/]+/).filter(Boolean);
	if (parts.length < 3) return c;
	return `rgba(${parts[0]}, ${parts[1]}, ${parts[2]}, ${alpha})`;
}

// Cuts a line that exceeds the width, with an ellipsis at the end.
function fit(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
	if (ctx.measureText(text).width <= maxWidth) return text;
	let lo = 0;
	let hi = text.length;
	while (lo < hi) {
		const mid = Math.ceil((lo + hi) / 2);
		if (ctx.measureText(text.slice(0, mid) + '…').width <= maxWidth) lo = mid;
		else hi = mid - 1;
	}
	return text.slice(0, lo) + '…';
}

// A long name takes two lines, because nobody can open the saved image to read
// the rest. Each line still cuts with an ellipsis when it alone exceeds.
function fitTwoLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
	if (ctx.measureText(text).width <= maxWidth) return [text];
	const words = text.split(' ');
	let line = '';
	let i = 0;
	for (; i < words.length; i++) {
		const next = line ? `${line} ${words[i]}` : words[i];
		if (line && ctx.measureText(next).width > maxWidth) break;
		line = next;
	}
	const rest = words.slice(i).join(' ');
	return rest ? [fit(ctx, line, maxWidth), fit(ctx, rest, maxWidth)] : [fit(ctx, line, maxWidth)];
}

function font(ctx: CanvasRenderingContext2D, palette: WrappedImagePalette, weight: number, size: number): void {
	ctx.font = `${weight} ${size}px ${palette.font}`;
}

// Draws the mark from the SVG paths of BrandMark.svelte, in the logo colours.
function drawMark(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, palette: WrappedImagePalette): void {
	ctx.save();
	ctx.translate(x, y);
	ctx.scale(size / 100, size / 100);
	const clip = new Path2D();
	clip.roundRect(17.5, 17.5, 65, 65, 4);
	ctx.save();
	ctx.translate(50, 50);
	ctx.rotate(Math.PI / 4);
	ctx.translate(-50, -50);
	ctx.clip(clip);
	ctx.fillStyle = palette.logoBase;
	ctx.fillRect(0, 0, 100, 100);
	const wave = new Path2D('M50 0C42 18 46 32 58 41C70 50 66 70 54 100L110 100L110 0Z');
	ctx.fillStyle = palette.logoRed;
	ctx.fill(wave);
	ctx.save();
	ctx.translate(50, 50);
	ctx.rotate(Math.PI);
	ctx.translate(-50, -50);
	ctx.fillStyle = palette.logoGrey;
	ctx.fill(wave);
	ctx.restore();
	ctx.restore();
	ctx.fillStyle = palette.logoStar;
	ctx.fill(new Path2D('M50 26.8Q54.5 44.3 72 48.8Q54.5 53.3 50 70.8Q45.5 53.3 28 48.8Q45.5 44.3 50 26.8Z'));
	ctx.restore();
}

// Cover-fits a picture into a box, cropped at the middle.
function cover(ctx: CanvasRenderingContext2D, img: HTMLImageElement, x: number, y: number, w: number, h: number): void {
	const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
	const dw = img.naturalWidth * scale;
	const dh = img.naturalHeight * scale;
	ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
}

export function drawWrappedImage(
	ctx: CanvasRenderingContext2D,
	model: WrappedImageModel,
	labels: WrappedImageLabels,
	palette: WrappedImagePalette,
	pictures: WrappedImagePictures,
	size: WrappedImageSize = { width: 1080, height: 1350 },
): void {
	const W = size.width;
	const H = size.height;
	const rtl = pictures.direction === 'rtl';
	// The words keep their own shaping. Only the anchors mirror, so a line like
	// "23 h" never reorders its number and its word.
	ctx.textAlign = rtl ? 'right' : 'left';
	// A left-anchored x in left-to-right reads as its mirror in right-to-left.
	const tx = (x: number) => (rtl ? W - x : x);
	const mx = (x: number, w: number) => (rtl ? W - x - w : x);
	const EDGE = 72;
	const CONTENT = W - EDGE * 2;

	ctx.clearRect(0, 0, W, H);
	ctx.fillStyle = palette.background;
	ctx.fillRect(0, 0, W, H);
	if (pictures.backdrop) {
		cover(ctx, pictures.backdrop, 0, 0, W, H);
		// The shade of the concept card: solid at the start edge and clear at the
		// end, so every line sits on quiet ground and the art stays visible.
		const shade = ctx.createLinearGradient(rtl ? W : 0, 0, rtl ? W * 0.08 : W * 0.92, 0);
		shade.addColorStop(0, withAlpha(palette.background, 0.95));
		shade.addColorStop(0.674, withAlpha(palette.background, 0.92));
		shade.addColorStop(1, withAlpha(palette.background, 0));
		ctx.fillStyle = shade;
		ctx.fillRect(0, 0, W, H);
	}

	// The mark and the word.
	drawMark(ctx, mx(EDGE, 64), EDGE, 64, palette);
	font(ctx, palette, 600, 38);
	ctx.fillStyle = palette.text;
	ctx.fillText(labels.mark, tx(EDGE + 64 + 20), EDGE + 45);

	// The name line and the month.
	font(ctx, palette, 600, 40);
	ctx.fillStyle = palette.accent;
	ctx.fillText(fit(ctx, labels.whose, CONTENT), tx(EDGE), 208);
	font(ctx, palette, 700, 96);
	ctx.fillStyle = palette.text;
	ctx.fillText(fit(ctx, labels.heading, CONTENT), tx(EDGE), 312);

	// Three numbers in three equal columns.
	const col = CONTENT / 3;
	const numbers: [string, string][] = [
		[labels.episodes, labels.episodesWord],
		[labels.movies, labels.moviesWord],
		[labels.hours, labels.watched],
	];
	numbers.forEach(([value, word], i) => {
		const x = EDGE + i * col;
		font(ctx, palette, 700, 64);
		ctx.fillStyle = palette.text;
		ctx.fillText(fit(ctx, value, col - 16), tx(x), 430);
		font(ctx, palette, 500, 28);
		ctx.fillStyle = palette.muted;
		ctx.fillText(fit(ctx, word, col - 16), tx(x), 472);
	});

	const tile = (x: number, y: number, w: number, h: number) => {
		ctx.fillStyle = withAlpha(palette.surface, 0.88);
		ctx.beginPath();
		ctx.roundRect(mx(x, w), y, w, h, 24);
		ctx.fill();
	};
	const label = (text: string, x: number, y: number, maxWidth: number) => {
		font(ctx, palette, 500, 26);
		ctx.fillStyle = palette.muted;
		ctx.letterSpacing = '2px';
		ctx.fillText(fit(ctx, text, maxWidth), tx(x), y);
		ctx.letterSpacing = '0px';
	};

	// The most watched tile, full width, with the poster at the start side.
	if (model.topShow) {
		const y = 520;
		const h = 340;
		tile(EDGE, y, CONTENT, h);
		const pad = 28;
		const posterW = 180;
		const posterH = 270;
		const posterX = EDGE + pad;
		const posterY = y + (h - posterH) / 2;
		if (pictures.poster) {
			ctx.save();
			ctx.beginPath();
			ctx.roundRect(mx(posterX, posterW), posterY, posterW, posterH, 12);
			ctx.clip();
			cover(ctx, pictures.poster, mx(posterX, posterW), posterY, posterW, posterH);
			ctx.restore();
		} else {
			// A missing picture leaves a plain ground, not a hole.
			ctx.fillStyle = withAlpha(palette.muted, 0.18);
			ctx.beginPath();
			ctx.roundRect(mx(posterX, posterW), posterY, posterW, posterH, 12);
			ctx.fill();
		}
		const textX = posterX + posterW + 28;
		const textW = CONTENT - (textX - EDGE) - pad;
		label(labels.mostWatched, textX, y + 96, textW);
		font(ctx, palette, 600, 60);
		ctx.fillStyle = palette.text;
		const nameLines = fitTwoLines(ctx, labels.showName, textW);
		nameLines.forEach((line, i) => ctx.fillText(line, tx(textX), y + 164 + i * 68));
		font(ctx, palette, 400, 30);
		ctx.fillStyle = palette.muted;
		// The plays line follows the name, one line lower when the name took two.
		ctx.fillText(fit(ctx, labels.showPlays, textW), tx(textX), y + 220 + (nameLines.length - 1) * 68);
	}

	// Two equal tiles for the busiest day and the top genre. A missing fact
	// leaves its place empty and the other tile keeps its place.
	const halfY = 890;
	const halfH = 230;
	const halfW = (CONTENT - 24) / 2;
	if (model.busiestDay) {
		tile(EDGE, halfY, halfW, halfH);
		label(labels.busiestDay, EDGE + 28, halfY + 62, halfW - 56);
		font(ctx, palette, 600, 44);
		ctx.fillStyle = palette.text;
		ctx.fillText(fit(ctx, labels.busiestDate, halfW - 56), tx(EDGE + 28), halfY + 130);
		font(ctx, palette, 400, 28);
		ctx.fillStyle = palette.muted;
		ctx.fillText(fit(ctx, labels.busiestPlays, halfW - 56), tx(EDGE + 28), halfY + 180);
	}
	if (model.topGenre) {
		const x = EDGE + halfW + 24;
		tile(x, halfY, halfW, halfH);
		label(labels.topGenre, x + 28, halfY + 62, halfW - 56);
		font(ctx, palette, 600, 44);
		ctx.fillStyle = palette.text;
		ctx.fillText(fit(ctx, labels.genre, halfW - 56), tx(x + 28), halfY + 130);
	}

	if (model.estimated) {
		font(ctx, palette, 400, 26);
		ctx.fillStyle = palette.muted;
		ctx.textAlign = 'center';
		ctx.fillText(fit(ctx, labels.hoursEstimated, CONTENT), W / 2, H - EDGE - 14);
		ctx.textAlign = rtl ? 'right' : 'left';
	}
}

export type WrappedImageOptions = {
	createCanvas?: () => HTMLCanvasElement;
	pictures?: WrappedImagePictures;
};

// Builds the 1080 by 1350 PNG. Rejects when the canvas or the blob fails.
export async function renderWrappedPng(
	model: WrappedImageModel,
	labels: WrappedImageLabels,
	palette: WrappedImagePalette,
	options: WrappedImageOptions = {},
): Promise<Blob> {
	const canvas = options.createCanvas ? options.createCanvas() : document.createElement('canvas');
	canvas.width = 1080;
	canvas.height = 1350;
	const ctx = canvas.getContext('2d');
	if (!ctx) throw new Error('no canvas context');
	await document.fonts.ready;
	const pictures = options.pictures ?? { poster: null, backdrop: null, direction: 'ltr' };
	drawWrappedImage(ctx, model, labels, palette, pictures, { width: canvas.width, height: canvas.height });
	const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
	if (!blob) throw new Error('the canvas gave no PNG');
	return blob;
}
