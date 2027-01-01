<!-- Modal dialog that adapts to a centered box, bottom sheet, drawer or side panel. -->
<script lang="ts" module>
	// One history entry for the sheet step on screen, so Back (browser, Android) goes back a step instead of leaving the page.
	// Sheets swap in one go (a step closes as the list opens), so the entry is synced once per tick: pushed, swapped or dropped.
	let want: string | null = null;
	let have: string | null = null;
	let queued = false;
	function sync() {
		if (queued) return;
		queued = true;
		setTimeout(() => {
			queued = false;
			if (want === have) return;
			if (want && !have) pushState('', { sheetStep: want });
			else if (want && have) replaceState('', { sheetStep: want });
			else history.back();
			have = want;
		});
	}
</script>

<script lang="ts">
	import { beforeNavigate, goto, pushState, replaceState } from '$app/navigation';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { untrack, type Snippet } from 'svelte';
	import IconButton from './IconButton.svelte';
	import Isolated from './Isolated.svelte';
	import { reducedMotion } from '../core/motion.ts';
	import { DUR, EASE } from '../core/transitions.ts';
	import { dragOffset, dragShuts, dragSpeed, dragStarts, type Spot } from './sheet-drag.ts';
	import { backdropPress } from './sheet-backdrop.ts';
	import { dimStatusBar } from './sheet-status-bar.ts';
	import { answer, ask } from './ask.svelte.ts';

	let {
		open = $bindable(false),
		title,
		description,
		size = 'md',
		placement = 'auto',
		hideTitle = false,
		steady = false,
		keepTyped = false,
		closeLabel = t('ui.sheet.close'),
		children,
		footer,
		onclose,
		onback,
		backLabel = t('frame.top.back'),
		dialog = $bindable()
	}: {
		open?: boolean;
		title: string;
		description?: string;
		size?: 'sm' | 'md' | 'lg' | 'xl';
		placement?: 'auto' | 'center' | 'bottom' | 'top' | 'side' | 'right' | 'full' | 'drawer';
		hideTitle?: boolean;
		/** Keeps one height on desktop so filtering the content never moves the box. */
		steady?: boolean;
		/** For a centred form: Escape, a press outside, the close button, a link or Back asks first once something was changed. */
		keepTyped?: boolean;
		closeLabel?: string;
		children: Snippet;
		footer?: Snippet;
		onclose?: () => void;
		/** A step inside a flow: a back arrow left of the title, Backspace and Back return to the step before. Escape still closes. */
		onback?: () => void;
		backLabel?: string;
		dialog?: HTMLDialogElement;
	} = $props();

	const id = $props.id();
	$effect(() => {
		if (open && onback) want = id;
		else if (want === id) want = null;
		else return;
		sync();
	});
	function popped() {
		if (!open || have !== id) return;
		have = want = null;
		onback?.();
	}
	function back() {
		if (have === id) return history.back();
		onback?.();
	}
	function keys(e: KeyboardEvent) {
		if (!onback || e.key !== 'Backspace' || e.defaultPrevented) return;
		const el = e.target as HTMLElement | null;
		if (el?.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"])')) return;
		e.preventDefault();
		back();
	}
	let closing = $state(false);
	let typed = false;
	let questioned = false;
	// A picked tile is one press to do again, so it does not count.
	function noteTyped(e: Event) {
		if ((e.target as HTMLInputElement).type !== 'radio') typed = true;
	}
	async function leave() {
		if (keepTyped && typed) {
			questioned = true;
			const yes = await ask(t('ui.saveBar.leaveWithoutSaving'), { yes: t('ui.saveBar.leaveWithoutSaving2'), no: t('ui.saveBar.stay'), danger: true });
			questioned = false;
			if (!yes) return;
		}
		open = false;
	}
	// A link in the form, or Back, asks too before it leaves the page.
	if (untrack(() => keepTyped))
		beforeNavigate((nav) => {
			if (!open || !typed) return;
			nav.cancel();
			const url = nav.willUnload ? undefined : nav.to?.url;
			if (url) void leave().then(() => (open ? undefined : goto(url)));
		});
	// Fallback timer so the dialog closes even if the exit animation never ends.
	let shutTimer: ReturnType<typeof setTimeout> | undefined;

	// Keeps the native dialog in step with `open`, including a reopen mid-close.
	$effect(() => {
		if (!dialog) return;
		if (open && closing) {
			clearTimeout(shutTimer);
			closing = false;
		} else if (open && !dialog.open) {
			closing = typed = false;
			dialog.showModal();
		} else if (!open && dialog.open && !closing) {
			// Saved meanwhile: nothing is left to ask about.
			if (questioned) answer(null);
			shut();
		}
	});

	$effect(() => {
		if (open && dialog && matchMedia('(max-width: 767px)').matches) return dimStatusBar(dialog);
	});

	// Plays the exit animation first, unless motion is reduced.
	function shut() {
		if (!dialog?.open) return;
		if (reducedMotion()) return finish();
		closing = true;
		clearTimeout(shutTimer);
		shutTimer = setTimeout(finish, 160);
	}
	function finish() {
		clearTimeout(shutTimer);
		closing = false;
		if (open) return;
		dialog?.close();
	}
	function closed() {
		// The close event arrives a moment after close(); a sheet reopened in between (one question right after another) stays open.
		if (dialog?.open) return;
		closing = false;
		drag = null;
		// The browser lets a page hold back only one Escape (or Back) in a row, then closes the dialog itself: put it back and ask.
		if (open && keepTyped && typed) {
			dialog?.showModal();
			return void leave();
		}
		if (dialog) dialog.style.transform = dialog.style.transition = '';
		if (open) open = false;
		onclose?.();
	}
	// Escape closes through `open` so the exit animation runs. A file picker's Cancel also fires 'cancel' on its input,
	// which bubbles up here: only the dialog's own cancel (Escape) closes it.
	function cancel(e: Event) {
		if (e.target !== dialog || !e.cancelable) return;
		e.preventDefault();
		void leave();
	}
	// Phones show a grab handle on bottom sheets. A finger can pull the sheet down from the handle, the title row or the
	// content once that is at its top. It follows the finger, closes past 30% of the height or on a flick, and springs back otherwise.
	/** The least height in px of the strip at the top that always drags, also with a mouse. */
	const HEAD = 64;
	/** A finger that moves less than this (px) is still a tap. */
	const TAP = 5;
	let drag: { id: number; x: number; y: number; h: number; head: boolean; at: Element; live: boolean; spots: Spot[] } | null = null;
	let dragged = false;
	const handled = () => (placement === 'auto' || placement === 'bottom' || placement === 'drawer') && typeof matchMedia === 'function' && matchMedia('(max-width: 767px)').matches;
	function atTop(from: Element) {
		for (let el: Element | null = from; el && el !== dialog; el = el.parentElement) if (el.scrollTop > 0) return false;
		return true;
	}
	function dragStart(e: PointerEvent) {
		if (!e.isPrimary) return;
		dragged = false;
		const inner = e.currentTarget as HTMLElement;
		const at = e.target as Element;
		if (!dialog || closing || e.button !== 0 || !handled()) return;
		if (at.closest('input:not([type="checkbox"], [type="radio"]), select, textarea, [contenteditable]:not([contenteditable="false"]), [role="slider"]')) return;
		const top = inner.getBoundingClientRect().top;
		const head = e.clientY <= Math.max(inner.querySelector('header')?.getBoundingClientRect().bottom ?? top, top + HEAD);
		if (!head && e.pointerType === 'mouse') return;
		drag = { id: e.pointerId, x: e.clientX, y: e.clientY, h: dialog.getBoundingClientRect().height, head, at, live: false, spots: [] };
	}
	function dragMove(e: PointerEvent) {
		if (!drag || e.pointerId !== drag.id || !dialog) return;
		if (!drag.live) {
			const dx = e.clientX - drag.x;
			const dy = e.clientY - drag.y;
			if (Math.hypot(dx, dy) < TAP) return;
			if (!dragStarts(dx, dy, drag.head, atTop(drag.at))) return void (drag = null);
			drag.live = dragged = true;
			// Counts from here, so the sheet does not jump by the distance of a tap.
			drag.y = e.clientY;
			(e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
			dialog.style.transition = 'none';
		}
		drag.spots = [...drag.spots.slice(-15), { y: e.clientY, t: e.timeStamp }];
		dialog.style.transform = `translateY(${dragOffset(e.clientY - drag.y)}px)`;
	}
	function dragEnd(e: PointerEvent) {
		if (!drag || e.pointerId !== drag.id) return;
		const was = drag;
		drag = null;
		if (!was.live || !dialog) return;
		// The click that follows a drag comes at once. A later one is meant.
		setTimeout(() => (dragged = false), 50);
		const shut = e.type === 'pointerup' && dragShuts(e.clientY - was.y, was.h, dragSpeed(was.spots, { y: e.clientY, t: e.timeStamp }));
		// Closing carries on from where the finger let go (the exit animation starts at the current spot).
		if (shut && !(keepTyped && typed)) return void (open = false);
		dialog.style.transition = reducedMotion() ? 'none' : `transform ${DUR.base}ms ${EASE.out}`;
		dialog.style.transform = '';
		if (shut) void leave();
	}
	// A browser takes a move over the content for scrolling and then stops telling where the finger is.
	// Only a listener that is not passive can keep the move for the sheet.
	function holdTouch(node: HTMLElement) {
		const move = (e: TouchEvent) => {
			const f = e.touches[0];
			if (!drag || !f || e.touches.length > 1 || !e.cancelable) return;
			if (drag.live || dragStarts(f.clientX - drag.x, f.clientY - drag.y, drag.head, atTop(drag.at))) e.preventDefault();
		};
		node.addEventListener('touchmove', move, { passive: false });
		return { destroy: () => node.removeEventListener('touchmove', move) };
	}
	// The row under the finger must not take the end of a drag for a tap.
	function afterDrag(e: MouseEvent) {
		if (!dragged) return;
		dragged = false;
		e.preventDefault();
		e.stopPropagation();
	}
	// A click on the dialog box itself means the backdrop was hit, but only when the press started there too (sheet-backdrop.ts).
	const outside = backdropPress(() => dialog);
	function backdrop(e: MouseEvent) {
		if (outside.click(e.target)) void leave();
	}
</script>

<svelte:window onpopstate={onback ? popped : undefined} />

<dialog
	bind:this={dialog}
	class="ui-sheet {size} at-{placement}"
	class:closing
	class:steady
	aria-labelledby="{id}-t"
	aria-describedby={description ? `${id}-d` : undefined}
	onclose={closed}
	oncancel={cancel}
	oninput={keepTyped ? noteTyped : undefined}
	onpointerdown={(e) => outside.down(e.target)}
	onpointerup={(e) => outside.up(e.target)}
	onpointercancel={() => outside.up(null)}
	onclick={backdrop}
	onkeydown={keys}
>
	<!-- The whole sheet is a drag surface for touch; Escape and the close button do the same from the keyboard. -->
	<!-- svelte-ignore a11y_click_events_have_key_events -->
	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<div class="inner" onpointerdown={dragStart} onpointermove={dragMove} onpointerup={dragEnd} onpointercancel={dragEnd} use:holdTouch onclickcapture={afterDrag}>
		<header class:sr={hideTitle}>
			{#if onback && !hideTitle}<span class="back"><IconButton icon="chevronLeft" label={backLabel} variant="tinted" size="sm" tooltip={false} onclick={back} data-testid="sheet-back" /></span>{/if}
			<div class="titles">
				<h2 id="{id}-t" class:sr-only={hideTitle}><Isolated text={title} /></h2>
				{#if description}<p id="{id}-d" class:sr-only={hideTitle}>{description}</p>{/if}
			</div>
			{#if !hideTitle}<span class="shut"><IconButton icon="x" label={closeLabel} variant="tinted" size="sm" tooltip={false} onclick={leave} /></span>{/if}
		</header>
		<div class="body">{@render children()}</div>
		{#if footer}<footer>{@render footer()}</footer>{/if}
	</div>
</dialog>

<style>
	.ui-sheet {
		width: min(var(--w), calc(100vw - 32px)); max-width: none; max-height: min(86dvh, 820px);
		margin: auto; padding: 0; border: 0; border-radius: var(--r-modal);
		background: var(--surface-1); color: var(--text); box-shadow: var(--shadow-modal); overflow: hidden;
	}
	.sm { --w: 400px; }
	.md { --w: 560px; }
	.lg { --w: 820px; }
	.xl { --w: 1180px; }
	.inner { display: flex; flex-direction: column; max-height: inherit; }
	@media (min-width: 768px) { .steady.at-auto, .steady.at-center { height: min(86dvh, 820px); } .steady .inner { height: 100%; } }
	header { display: flex; align-items: flex-start; gap: 12px; padding: 18px 18px 8px 22px; }
	header.sr { padding: 0; }
	.shut { display: flex; flex: none; }
	.back { flex: none; margin-inline-start: -6px; }
	:global([dir='rtl']) .back :global(svg) { transform: scaleX(-1); }
	.titles { flex: 1; min-width: 0; padding-top: 4px; }
	h2 { font: var(--t-title3); letter-spacing: var(--t-title3-track); }
	p { margin-top: 4px; color: var(--text-muted); font: var(--t-callout); }
	.body { padding: 8px 22px 22px; overflow: auto; overscroll-behavior: contain; }
	@media (pointer: coarse), (max-width: 600px) { footer :global(.ui-btn) { min-height: 44px; } }
	/* No line above the buttons. A long list fades out under them, so no row looks cut off. */
	footer::before { content: ''; position: absolute; inset-inline: 0; inset-block-end: 100%; height: 1.25rem; background: linear-gradient(to top, var(--surface-1), transparent); pointer-events: none; }
	footer { position: relative; display: flex; justify-content: flex-end; flex-wrap: wrap; gap: 8px; padding: 14px 22px calc(18px + env(safe-area-inset-bottom)); }
	.ui-sheet::backdrop { background: var(--scrim); }
	.ui-sheet[open] { animation: sheet-in var(--dur) var(--ease-spring) both; }
	.ui-sheet[open]::backdrop { animation: fade-in var(--dur-fast) var(--ease-out) both; }
	.ui-sheet.closing { animation: sheet-out var(--dur-fast) var(--ease-in) both; }
	.ui-sheet.closing::backdrop { animation: fade-out var(--dur-fast) var(--ease-out) both; }
	/* Phones turn most placements into bottom sheets with a grab handle. */
	.at-top, .at-full { margin-top: min(12vh, 120px); }
	@keyframes sheet-in { from { opacity: 0; transform: scale(.96); } }
	@keyframes sheet-out { to { opacity: 0; transform: scale(.97); } }
	@keyframes fade-in { from { opacity: 0; } }
	@keyframes fade-out { to { opacity: 0; } }
	@keyframes rise-in { from { transform: translateY(100%); } }
	@keyframes sink-out { to { transform: translateY(100%); } }
	.at-drawer { width: min(1040px, calc(100vw - 32px)); max-height: min(72dvh, 640px); margin: auto auto 0; border-radius: var(--r-modal) var(--r-modal) 0 0; }
	.at-drawer[open] { animation: rise-in var(--dur) var(--ease-out) both; }
	.at-drawer.closing { animation: sink-out var(--dur-fast) var(--ease-in) both; }
	@media (max-width: 767px) {
		.at-drawer { width: 100%; max-height: 92dvh; }
		.at-drawer .inner::before { content: ''; align-self: center; width: 36px; height: 5px; margin-top: 8px; border-radius: calc(3px * var(--radius-scale, 1)); background: var(--line-strong); }
		.at-auto, .at-bottom {
			width: 100%; max-height: 92dvh; margin: auto 0 0; border-radius: var(--r-modal) var(--r-modal) 0 0;
		}
		.at-auto[open], .at-bottom[open] { animation: rise-in var(--dur) var(--ease-out) both; }
		.at-auto.closing, .at-bottom.closing { animation: sink-out var(--dur-fast) var(--ease-in) both; }
		.at-auto > .inner, .at-bottom > .inner, .at-drawer > .inner { touch-action: none; }
		.at-auto .inner::before, .at-bottom .inner::before { content: ''; align-self: center; width: 36px; height: 5px; margin-top: 8px; border-radius: calc(3px * var(--radius-scale, 1)); background: var(--line-strong); }
		:is(.at-auto, .at-bottom, .at-drawer) header { user-select: none; -webkit-user-select: none; }
		/* The handle closes these sheets. The button stays for screen readers, which cannot drag. */
		:is(.at-auto, .at-bottom, .at-drawer) .shut { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
		.at-top { margin-top: 12px; }
		.at-auto .body:last-child, .at-bottom .body:last-child, .at-right .body:last-child { padding-bottom: calc(22px + env(safe-area-inset-bottom)); }
		.at-full { width: 100%; height: 100dvh; max-height: 100dvh; margin: 0; border-radius: 0; padding-top: env(safe-area-inset-top); }
		.at-full .inner { height: 100%; }
		.at-full .body { flex: 1; display: flex; flex-direction: column; }
	}
	.at-side { margin-block: 0; margin-inline: 0 auto; height: 100dvh; max-height: 100dvh; width: min(300px, 86vw); border-radius: 0 var(--r-panel) var(--r-panel) 0; }
	.at-side[open] { animation: slide-in var(--dur) var(--ease-out) both; }
	.at-side.closing { animation: slide-out var(--dur-fast) var(--ease-in) both; }
	@keyframes slide-in { from { transform: translateX(calc(-100% * var(--dir, 1))); } }
	@keyframes slide-out { to { transform: translateX(calc(-100% * var(--dir, 1))); } }
	.at-right { margin-block: 0; margin-inline: auto 0; height: 100dvh; max-height: 100dvh; width: min(var(--w), 100vw); border-radius: var(--r-panel) 0 0 var(--r-panel); }
	.at-right .inner { height: 100%; }
	.at-right[open] { animation: slide-from-right var(--dur) var(--ease-out) both; }
	.at-right.closing { animation: slide-to-right var(--dur-fast) var(--ease-in) both; }
	:global([dir='rtl']) .at-side { border-radius: var(--r-panel) 0 0 var(--r-panel); }
	@media (min-width: 768px) { :global([dir='rtl']) .at-right { border-radius: 0 var(--r-panel) var(--r-panel) 0; } }
	@keyframes slide-from-right { from { transform: translateX(calc(100% * var(--dir, 1))); } }
	@keyframes slide-to-right { to { transform: translateX(calc(100% * var(--dir, 1))); } }
	@media (max-width: 767px) {
		.at-right { width: 100vw; height: auto; max-height: 92dvh; margin: auto 0 0; border-radius: var(--r-modal) var(--r-modal) 0 0; }
		.at-right[open] { animation: rise-in var(--dur) var(--ease-out) both; }
		.at-right.closing { animation: sink-out var(--dur-fast) var(--ease-in) both; }
	}
</style>
