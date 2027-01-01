<!-- Shows the question from ask() as the app's own small sheet. -->
<script lang="ts">
	import { lang, t } from '#lib/core/i18n/i18n.svelte.ts';
	import Sheet from '#lib/ui/Sheet.svelte';
	import Button from '#lib/ui/Button.svelte';
	import { answer, asking } from '#lib/ui/ask.svelte.ts';

	let open = $state(false);
	let said = $state('');
	// Ignore punctuation inside isolated file names. Greek also uses a semicolon for a question.
	function questionEnd(message: string, locale: string) {
		const text = locale.startsWith('el') ? message.replaceAll(';', '\u037e') : message;
		const end = /[?؟？﹖፧⁇⁈⁉\u037e]+[!！»”’"」』）)]*\s*/u;
		const match = end.exec(text.replace(/\u2066[^\u2069]*\u2069/gu, (name) => 'x'.repeat(name.length)));
		return match ? match.index + match[0].length : message.length;
	}
	const end = $derived(questionEnd(said, lang.value));
	let yes = $state('');
	let no = $state('');
	let danger = $state(false);
	let center = $state(false);
	$effect(() => {
		if (asking.now) {
			said = asking.now.message;
			yes = asking.now.yes || t('ui.confirm.confirm');
			no = asking.now.no || t('ui.confirm.cancel');
			danger = asking.now.danger;
			center = !!asking.now.center;
			open = true;
		} else open = false; // Answered elsewhere, or taken back by the one who asked.
	});
	function done(yes: boolean) {
		open = false;
		answer(yes);
	}
</script>

<Sheet
	bind:open
	title={said.slice(0, end)}
	description={said.slice(end)}
	layout="question"
	{center}
	{danger}
	size="sm"
	onclose={() => asking.now && answer(null)}
>
	{#snippet footer()}
		<Button onclick={() => done(false)} data-testid="ask-no">{no}</Button>
		<Button variant={danger ? 'destructive' : 'secondary'} class={danger ? '' : 'commit'} onclick={() => done(true)} data-testid="ask-yes">{yes}</Button>
	{/snippet}
</Sheet>
