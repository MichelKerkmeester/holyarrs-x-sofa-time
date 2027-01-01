<script lang="ts">
	// The state of a title as a button, in the colour of its status pill. It has the size of the
	// button beside it, so a list never mixes labels and buttons.
	//   items  the state runs or waits, and the menu says what you can do about it
	//   watch  it is on the server: one press plays it
	//   href   there is nothing to do here, so the press opens the title
	// Use StatusPill where a press would do nothing at all.
	import Button from './Button.svelte';
	import Menu, { type MenuItem } from './Menu.svelte';
	import { statusWord, tones, type StatusKind } from './StatusPill.svelte';

	let {
		kind,
		label,
		aria,
		title,
		sub,
		items = [],
		watch = false,
		href,
		target,
		size = 'sm'
	}: {
		kind: StatusKind;
		/** The word on the button, the word of the state without it. */
		label?: string;
		/** The full sentence for screen readers, with the name of the title. */
		aria?: string;
		/** The heading and the quiet line of the menu on a phone, such as the show and its episode. */
		title?: string;
		sub?: string;
		items?: MenuItem[];
		watch?: boolean;
		href?: string;
		target?: '_blank';
		size?: 'sm' | 'md';
	} = $props();

	const word = $derived(label ?? statusWord(kind));
	const tone = $derived(tones[kind]);
	const hue = $derived(tone === 'idle' ? undefined : tone);
</script>

{#if watch}
	<Button {size} variant="watch" icon="play" {href} {target} aria-label={aria}>{word}</Button>
{:else if items.length}
	<Menu label={aria ?? word} {title} {sub} text={word} variant="button" {size} {hue} {items} align="start" width={220} />
{:else}
	<Button {size} variant={hue ? 'soft' : 'secondary'} {hue} {href} aria-label={aria}>{word}</Button>
{/if}
