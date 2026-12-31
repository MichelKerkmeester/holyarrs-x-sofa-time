<script lang="ts">
	// D: Weight and exit. Everyday destinations get large rows with icons and a
	// second line carrying real info. Rare admin pages get compact dense rows.
	// The two ways out get their own wide-button zone at the bottom.
	// From HBO Max Manage devices (exit has its own weight and place) and
	// Goodreads Privacy (second line carries real information).
	import Icon from '#lib/ui/Icon.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import type { ProfileMenuProps, MenuSection } from './types.ts';

	let { shortcuts, shortcutsLabel, title, sections, extra, extraLabel, reasons, alertsLabel, youLabel, youLinks, pluginPagesLabel, pluginPages, appearanceLabel, themeOptions, themeValue, switchLabel, signOutLabel, onAlerts, onTheme, onSwitch, onSignOut, onReason }: ProfileMenuProps = $props();

	let theme = $state(themeValue);
	$effect(() => {
		theme = themeValue;
	});

	// Everyday sections get large rows, rare ones get compact rows.
	const weight = (id: string): 'large' | 'medium' | 'compact' => {
		if (id === 'top' || id === 'yours') return 'large';
		if (id === 'library') return 'medium';
		return 'compact';
	};

	// Icon for each section's rows, from the first item that names one.
	const sectionIcon = (s: MenuSection) => {
		const withIcon = s.items.find((i) => i.icon);
		return withIcon?.icon;
	};
</script>

<div class="pm-d">
	<!-- The four places that left the tab bar. -->
	<nav class="shortcuts" aria-label={shortcutsLabel}>
		{#each shortcuts as s (s.href)}
			<a href={s.href} class="shortcut">
				<span class="sc-ic"><Icon name={s.icon} size={22} />{#if s.count}<b class="sc-count">{s.count}</b>{/if}</span>
				<span class="sc-label">{s.label}</span>
			</a>
		{/each}
	</nav>

	<div class="map">
		<h2 class="map-title">{title}</h2>

		{#if reasons.length}
			<div class="reasons-zone">
				{#each reasons as r (r.key)}
					{#if r.href}
						<a href={r.href} class="reason-row" onclick={(e) => { e.preventDefault(); onReason(r.href); }}>
							<span class="reason-dot {r.tone}" aria-hidden="true"></span>
							<span class="reason-words"><span class="reason-title">{r.title}</span>{#if r.body}<span class="reason-body">{r.body}</span>{/if}</span>
							<Icon name="chevronRight" size={16} />
						</a>
					{:else}
						<button type="button" class="reason-row" onclick={() => onReason()}>
							<span class="reason-dot {r.tone}" aria-hidden="true"></span>
							<span class="reason-words"><span class="reason-title">{r.title}</span></span>
							<Icon name="chevronRight" size={16} />
						</button>
					{/if}
				{/each}
			</div>
		{/if}

		{#each sections as s (s.id)}
			{@const w = weight(s.id)}
			<section class="weight-group {w}">
				{#if s.label}<h3 class="group-label">{s.label}</h3>{/if}
				<ul class="weight-rows">
					{#each s.items as item (item.href)}
						<li>
							<a href={item.href} class="weight-row">
								{#if w === 'large' && item.icon}
									<span class="wr-icon"><Icon name={item.icon} size={22} /></span>
								{/if}
								<span class="wr-words">
									<span class="wr-label">{item.label}</span>
									{#if item.badgeLabel}<span class="wr-note">{item.badgeLabel}</span>{/if}
								</span>
								<Icon name="chevronRight" size={w === 'compact' ? 14 : 18} />
							</a>
						</li>
					{/each}
				</ul>
			</section>
		{/each}

		<section class="weight-group medium">
			<ul class="weight-rows">
				{#each extra as item (item.href)}
					<li>
						<a href={item.href} class="weight-row">
							{#if item.icon}<span class="wr-icon"><Icon name={item.icon} size={20} /></span>{/if}
							<span class="wr-words"><span class="wr-label">{item.label}</span></span>
							<Icon name="chevronRight" size={18} />
						</a>
					</li>
				{/each}
				<li>
					<button type="button" class="weight-row" onclick={onAlerts}>
						<span class="wr-icon"><Icon name="bell" size={20} /></span>
						<span class="wr-words"><span class="wr-label">{alertsLabel}</span></span>
						<Icon name="chevronRight" size={18} />
					</button>
				</li>
			</ul>
		</section>

		<section class="weight-group medium">
			<h3 class="group-label">{youLabel}</h3>
			<ul class="weight-rows">
				{#each youLinks as item (item.href)}
					<li>
						<a href={item.href} class="weight-row">
							{#if item.icon}<span class="wr-icon"><Icon name={item.icon} size={20} /></span>{/if}
							<span class="wr-words"><span class="wr-label">{item.label}</span></span>
							<Icon name="chevronRight" size={18} />
						</a>
					</li>
				{/each}
				{#each pluginPages as item (item.href)}
					<li>
						<a href={item.href} class="weight-row">
							<span class="wr-words"><span class="wr-label">{item.label}</span></span>
							<Icon name="chevronRight" size={18} />
						</a>
					</li>
				{/each}
			</ul>
			<div class="appearance-inline">
				<span class="appearance-label">{appearanceLabel}</span>
				<SegmentedControl label={appearanceLabel} options={themeOptions} bind:value={theme} onchange={(v) => onTheme(v)} />
			</div>
		</section>

		<!-- The exit zone: two wide buttons with air above them. -->
		<div class="exit-zone">
			<button type="button" class="exit-wide" onclick={onSwitch}>
				<Icon name="user" size={18} />
				<span>{switchLabel}</span>
			</button>
			<button type="button" class="exit-wide danger" onclick={onSignOut}>
				<Icon name="signout" size={18} />
				<span>{signOutLabel}</span>
			</button>
		</div>
	</div>
</div>

<style>
	.pm-d { display: flex; flex-direction: column; gap: var(--s-5); }

	/* Shortcuts: four tiles. */
	.shortcuts { display: flex; gap: var(--s-2); }
	.shortcut { flex: 1; min-width: 0; min-height: 56px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: var(--s-1); border-radius: var(--r-btn); background: var(--surface-1); box-shadow: var(--theme-card, 0 0 0 1px var(--line)); color: var(--text); text-decoration: none; font: var(--t-footnote); font-weight: 600; }
	.shortcut:hover { background: var(--surface-2); }
	.sc-ic { position: relative; display: grid; place-items: center; }
	.sc-count { position: absolute; top: -4px; inset-inline-start: 14px; display: grid; place-items: center; background: var(--accent-fill); color: var(--text-on-red); min-width: var(--count-h); height: var(--count-h); padding: var(--count-pad); border-radius: var(--count-r); font: var(--count-font); }
	.sc-label { max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

	.map { display: flex; flex-direction: column; gap: var(--s-4); }
	.map-title { font: var(--t-title3); }

	/* Weight groups: large rows for everyday, compact for rare. */
	.weight-group { display: flex; flex-direction: column; gap: var(--s-1); }
	.group-label { color: var(--text-muted); font: var(--t-caption); text-transform: uppercase; letter-spacing: 0.04em; padding-inline: var(--s-1); }
	.weight-rows { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; border-radius: var(--r-card); background: var(--surface-1); box-shadow: var(--theme-card, 0 0 0 1px var(--line)); overflow: hidden; }
	.weight-rows li + li { border-top: 1px solid var(--line); }

	.weight-row { width: 100%; display: flex; align-items: center; gap: var(--s-3); padding: var(--s-3) var(--s-4); color: var(--text); text-decoration: none; text-align: start; background: none; border: none; cursor: pointer; }
	.weight-row:hover { background: var(--surface-2); }

	/* Large: everyday destinations. */
	.large .weight-row { min-height: 60px; }
	.large .wr-label { font: var(--t-headline); font-weight: 600; }
	.wr-icon { flex: none; width: 36px; height: 36px; display: grid; place-items: center; border-radius: var(--r-btn); background: var(--surface-2); color: var(--text-muted); }

	/* Medium: library and account. */
	.medium .weight-row { min-height: 52px; }
	.medium .wr-label { font: var(--t-callout); font-weight: 600; }

	/* Compact: rare admin pages. */
	.compact .weight-row { min-height: 44px; padding: var(--s-2) var(--s-3); }
	.compact .wr-label { font: var(--t-subhead); font-weight: 600; }
	.compact .weight-rows { background: var(--surface-2); }

	.wr-words { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: calc(var(--s-1) / 4); }
	.wr-label { overflow-wrap: anywhere; }
	.wr-note { color: var(--text-muted); font: var(--t-footnote); overflow-wrap: anywhere; }
	.weight-row :global(.icon) { flex: none; color: var(--text-muted); }

	/* Reasons. */
	.reasons-zone { display: flex; flex-direction: column; border-radius: var(--r-card); background: var(--surface-2); overflow: hidden; }
	.reason-row { width: 100%; min-height: var(--tap); display: flex; align-items: center; gap: var(--s-3); padding: var(--s-3) var(--s-4); color: var(--text); text-decoration: none; text-align: start; background: none; border: none; cursor: pointer; }
	.reason-row:hover { background: var(--surface-3); }
	.reason-dot { flex: none; width: 8px; height: 8px; border-radius: 50%; }
	.reason-dot.fail { background: var(--fail); }
	.reason-dot.warn { background: var(--wait); }
	.reason-dot.info { background: var(--info); }
	.reason-words { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: calc(var(--s-1) / 4); }
	.reason-title { font: var(--t-callout); font-weight: 600; overflow-wrap: anywhere; }
	.reason-body { color: var(--text-muted); font: var(--t-footnote); overflow-wrap: anywhere; }
	.reason-row :global(.icon) { flex: none; color: var(--text-muted); }

	.appearance-inline { display: flex; flex-direction: column; gap: var(--s-2); padding: var(--s-3) var(--s-4); border-top: 1px solid var(--line); }
	.appearance-label { font: var(--t-callout); font-weight: 600; }
	.appearance-inline :global(.ui-seg) { width: 100%; }

	/* Exit zone: two wide buttons with air above. */
	.exit-zone { display: flex; flex-direction: column; gap: var(--s-2); padding-top: var(--s-4); }
	.exit-wide { width: 100%; min-height: 52px; display: flex; align-items: center; justify-content: center; gap: var(--s-2); border-radius: var(--r-btn); border: 1px solid var(--line-strong); background: var(--surface-1); color: var(--text); font: var(--t-headline); font-weight: 600; cursor: pointer; }
	.exit-wide:hover { background: var(--surface-2); }
	.exit-wide.danger { color: var(--fail-text); border-color: color-mix(in srgb, var(--fail) 30%, transparent); background: color-mix(in srgb, var(--fail) 6%, transparent); }
	.exit-wide.danger:hover { background: color-mix(in srgb, var(--fail) 12%, transparent); }
</style>
