<script lang="ts">
	// Three forms of the row with sort and view, each in both states.
	import Icon from '#lib/ui/Icon.svelte';
	import Menu from '#lib/ui/Menu.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import '#lib/ui/controls.css';

	const views = [{ value: 'grid', label: 'Posters', icon: 'grid' as const }, { value: 'list', label: 'List', icon: 'list' as const }];
	const forms = [
		{ name: '1. One quiet line', bar: '', look: 'quiet' as const },
		{ name: '2. One joined pill', bar: 'joined', look: 'quiet' as const },
		{ name: '3. Bright circle', bar: '', look: 'bright' as const }
	];
</script>

<div class="forms" data-toggles>
	{#each forms as f (f.name)}
		<section>
			<h2>{f.name}</h2>
			{#each ['list', 'grid'] as v (v)}
				<div class="head">
					<h3>Up next<span>8 shows</span></h3>
					<div class="ui-bar {f.bar}">
						<Menu label="Sort" variant="button" align="end" items={[]}>
							{#snippet trigger()}<span>Last watched</span><Icon name="chevronDown" size={14} />{/snippet}
						</Menu>
						<div><SegmentedControl label="View" options={views} value={v} icons look={f.look} /></div>
					</div>
				</div>
			{/each}
		</section>
	{/each}
</div>

<style>
	.forms { display: grid; gap: var(--s-10); padding: var(--s-6); }
	section { display: grid; gap: var(--s-3); }
	h2 { color: var(--text-muted); font: var(--t-subhead); }
	.head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--s-2); padding: var(--s-4) var(--s-5); border-radius: var(--r-card); box-shadow: inset 0 0 0 1px var(--line); }
	h3 { font: var(--t-title2); letter-spacing: var(--t-title2-track); }
	h3 span { margin-inline-start: var(--s-3); color: var(--text-muted); font: var(--t-body); }
</style>
