<script lang="ts">
	// The viewing activity page. ?month=YYYY-MM opens that month, so a link to a month can be shared.
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { replaceState } from '$app/navigation';
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import { setTopCrumbs } from '#lib/core/top-crumbs.svelte.ts';
	import { onSignedOut } from '#lib/core/session.svelte.ts';
	import { to } from '#lib/core/paths.ts';
	import ViewingActivity from '#lib/mediaservers/ViewingActivity.svelte';
	import { currentMonth, shiftMonth, loadMonth, resetMonth, browserTimeZone } from '#lib/mediaservers/month.svelte.ts';
	import { loadVisibility, resetVisibility } from '#lib/mediaservers/visibility.svelte.ts';

	// A bad or future month in the address opens the current month instead.
	const asked = /^(\d{4})-(\d{2})$/.exec(page.url.searchParams.get('month') ?? '');
	const askedMonth = asked && Number(asked[2]) >= 1 && Number(asked[2]) <= 12 ? `${asked[1]}-${asked[2]}` : '';
	let month = $state(askedMonth && askedMonth <= currentMonth() ? askedMonth : currentMonth());

	setTopCrumbs({ href: to('/profile'), label: t('accounts.account.profile') }, t('mediaservers.month.title'));

	onMount(() => {
		void loadMonth(month, browserTimeZone());
		void loadVisibility();
	});
	onSignedOut(() => {
		resetMonth();
		resetVisibility();
	});

	function shift(delta: number) {
		const next = shiftMonth(month, delta);
		if (next > currentMonth()) return;
		month = next;
		const u = new URL(page.url.href);
		u.searchParams.set('month', next);
		replaceState(u, page.state);
		void loadMonth(next, browserTimeZone());
	}
	// Mockup only: ?variant=A to E draws one form of the share-image actions.
	const variant = page.url.searchParams.get('variant') ?? '';
</script>

<ViewingActivity {month} onmonth={shift} {variant} />
