<script lang="ts">
	// The phone bar carries the hero row's first action. Once the labelled row
	// leaves the screen above, the same watched, lists and favourite controls join it.
	import { onMount, type Snippet } from 'svelte';

	let {
		anchor = '[data-title-actions]',
		titleKey,
		label,
		main,
		watched,
		lists,
		favourite
	}: {
		anchor?: string;
		titleKey: string;
		label: string;
		main: Snippet;
		watched?: Snippet;
		lists?: Snippet;
		favourite?: Snippet;
	} = $props();

	let past = $state(false);
	let bar = $state<HTMLElement>();

	$effect(() => {
		void titleKey;
		past = false;
		const el = document.querySelector(anchor);
		if (!el) return;
		const io = new IntersectionObserver(([e]) => (past = !e.isIntersecting && e.boundingClientRect.top < 0), { threshold: 0 });
		io.observe(el);
		return () => io.disconnect();
	});

	// The shell attribute hides the tab bar and moves toasts above this bar.
	// The scroll padding keeps a focused control clear of it.
	onMount(() => {
		const shell = document.querySelector('.ui-shell');
		const root = document.documentElement;
		shell?.setAttribute('data-title-phone-bar', '');
		root.setAttribute('data-title-phone-bar', '');
		const mq = matchMedia('(max-width: 767px)');
		const pad = () => {
			const h = bar?.offsetHeight ?? 0;
			root.style.setProperty('--title-bar-h', `${h}px`);
			root.style.scrollPaddingBottom = mq.matches ? `${h}px` : '';
		};
		pad();
		mq.addEventListener('change', pad);
		return () => {
			shell?.removeAttribute('data-title-phone-bar');
			root.removeAttribute('data-title-phone-bar');
			root.style.removeProperty('--title-bar-h');
			root.style.scrollPaddingBottom = '';
			mq.removeEventListener('change', pad);
		};
	});
</script>

<nav class="tpbar" aria-label={label} data-testid="title-phone-bar" bind:this={bar}>
	<div class="tpbar-row">
		<div class="tpbar-main">{@render main()}</div>
		{#if past && (watched || lists || favourite)}
			<div class="tpbar-capsule">
				{#if watched}<span class="tpbar-seg">{@render watched()}</span>{/if}
				{#if lists}<span class="tpbar-seg">{@render lists()}</span>{/if}
				{#if favourite}<span class="tpbar-seg">{@render favourite()}</span>{/if}
			</div>
		{/if}
	</div>
</nav>

<style>
	.tpbar { display: none; }
	@media (max-width: 767px) {
		.tpbar {
			display: block; position: fixed; z-index: 35; inset: auto 0 0;
			padding: var(--tabbar-pad) var(--s-2) calc(var(--tabbar-pad) + env(safe-area-inset-bottom, 0px));
			background: var(--sidebar-bg); border-top: var(--border-w) solid var(--line);
		}
	}
	.tpbar-row { display: flex; align-items: center; gap: var(--s-2); height: var(--tabbar, var(--s-16)); }
	.tpbar-main { flex: 1; min-width: 0; display: flex; }
	.tpbar-main :global(.ui-act) {
		flex: 1; width: 100%; justify-content: center; padding-inline: var(--s-3); gap: var(--s-2);
		background: var(--accent-fill); border-color: var(--accent-fill); color: var(--text-on-red);
		-webkit-backdrop-filter: none; backdrop-filter: none;
	}
	.tpbar-main :global(.ui-act:hover) { background: var(--accent-fill-hover); border-color: var(--accent-fill-hover); }
	.tpbar-capsule { flex: none; display: flex; align-items: center; height: 100%; border: var(--border-w) solid var(--line); border-radius: var(--r-pill); background: var(--surface-2); }
	.tpbar-seg { display: flex; align-items: center; justify-content: center; min-width: var(--tap); min-height: var(--tap); }
	.tpbar-seg + .tpbar-seg { border-inline-start: var(--border-w) solid var(--line); }
</style>
