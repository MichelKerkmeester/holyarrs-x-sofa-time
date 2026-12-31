<script lang="ts">
	import Icon from '#lib/ui/Icon.svelte';
	import type { VisibilityChoiceProps } from './types.ts';
	import './options.css';

	let { options, value, label, disabled, onchange, layout }: VisibilityChoiceProps & {
		layout: 'list' | 'cards' | 'summary' | 'tiles' | 'rail';
	} = $props();

	const detailed = $derived(options.some(o => o.description));
	const entry = $derived(options.find(o => !o.disabled && o.value === value) ?? options.find(o => !o.disabled));
	let buttons: HTMLButtonElement[] = [];

	function pick(index: number) {
		const option = options[index];
		if (!disabled && !option.disabled && option.value !== value) onchange?.(option.value);
	}

	function navigate(event: KeyboardEvent, index: number) {
		const rtl = buttons[index].matches(':dir(rtl)');
		const steps: Record<string, number> = {
			ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1,
			ArrowUp: -1, ArrowDown: 1, Home: 1, End: -1
		};
		const step = steps[event.key];
		if (!step || disabled) return;
		event.preventDefault();
		const count = options.length;
		let next = event.key === 'Home' ? -1 : event.key === 'End' ? count : index;
		for (let i = 0; i < count; i++) {
			next = (next + step + count) % count;
			if (options[next].disabled) continue;
			buttons[next].focus();
			pick(next);
			return;
		}
	}
</script>

<div class="vc-options {layout}" class:detailed class:long={options.some(o => o.label.length > 16)}>
	<div class="choices" role="radiogroup" aria-label={label} aria-disabled={disabled || undefined}>
		{#each options as option, i (option.value)}
			{@const selected = option.value === value}
			<button
				bind:this={buttons[i]}
				type="button"
				role="radio"
				aria-checked={selected}
				aria-disabled={disabled || option.disabled || undefined}
				tabindex={!disabled && option === entry ? 0 : -1}
				onclick={() => pick(i)}
				onkeydown={(event) => navigate(event, i)}
			>
				{#if layout === 'summary' || layout === 'list' || (layout === 'cards' && detailed)}
					<span class="mark" aria-hidden="true">
						{#if selected && layout === 'list'}<Icon name="check" size={14} />{/if}
					</span>
				{/if}
				{#if option.icon && (detailed || layout === 'tiles' || layout === 'cards')}
					<span class="symbol" aria-hidden="true">
						<Icon name={selected && !detailed && layout === 'cards' ? 'check' : option.icon} size={layout === 'tiles' ? 22 : detailed ? 19 : 16} />
					</span>
				{/if}
				<span class="name">{option.label}</span>
				{#if option.description}<span class="detail">{option.description}</span>{/if}
			</button>
		{/each}
	</div>
</div>
