<script lang="ts">
	// The badge message of phase 013, with its form picked by the address.
	// Mounted by the layout while signed in, it checks on mount, when the window
	// becomes visible and eight seconds after the last save, and tells new badges
	// and levels once, never over another dialog. The form comes from
	// ?variant=A to E; without the param the present message draws.
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import { session } from '#lib/core/session.svelte.ts';
	import { onWatchSaved } from '#lib/core/level-news.ts';
	import { checkLevelNews, type LevelNews } from './profile-level.ts';
	import { pickBadgeMoment } from '#lib/variants/badge-moment/pick.ts';

	let news = $state<LevelNews | null>(null);
	let open = $state(false);
	let lastCheck = 0;
	let timer: ReturnType<typeof setTimeout> | undefined;

	async function check() {
		// Never over another dialog.
		if (document.querySelector('dialog[open]')) return;
		const now = Date.now();
		if (now - lastCheck < 60_000) return;
		lastCheck = now;
		try {
			const r = await checkLevelNews();
			if (r.news) {
				news = r.news;
				open = true;
			}
		} catch {
			// A lost answer tells nothing; the badge and its date stay on the page.
		}
	}

	function soon() {
		clearTimeout(timer);
		// Eight seconds outlast the Undo toast, so an undone mark tells nothing.
		timer = setTimeout(() => void check(), 8000);
	}

	onMount(() => {
		if (session.s.state !== 'signed_in') return;
		void check();
		const off = onWatchSaved(soon);
		const onVisible = () => {
			if (document.visibilityState === 'visible') void check();
		};
		document.addEventListener('visibilitychange', onVisible);
		return () => {
			off();
			document.removeEventListener('visibilitychange', onVisible);
			clearTimeout(timer);
		};
	});

	const Moment = $derived(pickBadgeMoment(page.url.searchParams.get('variant')));
</script>

{#if news}
	<Moment {news} bind:open />
{/if}
