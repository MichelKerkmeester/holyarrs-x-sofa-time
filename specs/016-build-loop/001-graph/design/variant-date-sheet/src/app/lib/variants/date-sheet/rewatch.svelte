<!--
	The Watched again action, shared by every form: the replay icon, its label
	and the line that says what it does. Each form places it beside Save date
	its own way; the tone sets how loud it looks.
-->
<script lang="ts">
	import Icon from '#lib/ui/Icon.svelte';

	let {
		label,
		sub,
		disabled = false,
		onclick,
		tone = 'secondary',
		cls = ''
	}: {
		label: string;
		sub: string;
		disabled?: boolean;
		onclick: () => void;
		tone?: 'plain' | 'secondary';
		cls?: string;
	} = $props();
</script>

<button type="button" class="again {tone} {cls}" {disabled} {onclick}>
	<Icon name="replay" size={20} />
	<span class="text">
		<span class="label">{label}</span>
		<span class="sub">{sub}</span>
	</span>
</button>

<style>
	.again {
		display: flex;
		align-items: center;
		gap: var(--s-2);
		padding: var(--s-2) var(--s-3);
		border-radius: var(--r-btn);
		color: var(--text);
		text-align: start;
		cursor: pointer;
	}
	.secondary {
		border: 1px solid var(--line);
		background: var(--surface-2);
	}
	.secondary:hover:not(:disabled) {
		background: var(--surface-3);
	}
	.plain {
		border: 0;
		background: none;
	}
	.plain:hover:not(:disabled) {
		background: var(--surface-2);
	}
	.again:disabled {
		opacity: var(--disabled-opacity);
		cursor: not-allowed;
	}
	.again:focus-visible {
		outline: none;
		box-shadow: var(--focus-ring);
	}
	.text {
		display: flex;
		flex-direction: column;
		gap: var(--s-1);
		min-width: 0;
	}
	.label {
		font: var(--t-headline);
		font-weight: 600;
	}
	.sub {
		color: var(--text-muted);
		font: var(--t-footnote);
	}
</style>
