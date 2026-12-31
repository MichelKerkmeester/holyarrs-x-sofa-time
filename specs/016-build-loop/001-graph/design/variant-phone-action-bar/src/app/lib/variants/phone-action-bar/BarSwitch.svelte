<script lang="ts">
	// Reads ?variant=A to E and renders that form of the phone action bar in
	// its real place on the title page. With no variant set, or ?variant=now,
	// it renders the present bar, so the page keeps today's design by default.
	import { page } from '$app/state';
	import type { Component } from 'svelte';
	import TitlePhoneBar from '#lib/discover/TitlePhoneBar.svelte';
	import A from './A.svelte';
	import B from './B.svelte';
	import C from './C.svelte';
	import D from './D.svelte';
	import E from './E.svelte';
	import type { PhoneActionBarProps } from './types.ts';

	let props: PhoneActionBarProps = $props();

	const v = $derived(page.url.searchParams.get('variant') ?? '');
	const forms: Record<string, Component<PhoneActionBarProps>> = { now: TitlePhoneBar, A, B, C, D, E };
	const Form = $derived(forms[v] ?? TitlePhoneBar);
</script>

<Form {...props} />
