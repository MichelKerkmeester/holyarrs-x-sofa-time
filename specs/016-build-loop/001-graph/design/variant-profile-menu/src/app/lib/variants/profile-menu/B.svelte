<script lang="ts">
	// B: Count lines. Each destination is one compact line with its count or
	// state on the right. The four shortcuts become big count buttons at the top.
	// From Letterboxd Member profile (sections as one line with count) and
	// IMDb Profile (big destinations as compact count buttons).
	import Icon from '#lib/ui/Icon.svelte';
	import SegmentedControl from '#lib/ui/SegmentedControl.svelte';
	import type { ProfileMenuProps } from './types.ts';

	let { shortcuts, shortcutsLabel, title, sections, extra, extraLabel, reasons, alertsLabel, youLabel, youLinks, pluginPagesLabel, pluginPages, appearanceLabel, themeOptions, themeValue, switchLabel, signOutLabel, onAlerts, onTheme, onSwitch, onSignOut, onReason }: ProfileMenuProps = $props();

	let theme = $state(themeValue);
	$effect(() => {
		theme = themeValue;
	});
</script>

<div class="pm-b">
	<!-- The four places as big count buttons. -->
	<nav class="count-buttons" aria-label={shortcutsLabel}>
		{#each shortcuts as s (s.href)}
			<a href={s.href} class="count-btn">
				<Icon name={s.icon} size={22} />
				<span class="cb-label">{s.label}</span>
				{#if s.count}<b class="cb-count">{s.count}</b>{/if}
			</a>
		{/each}
	</nav>

	<div class="map">
		<h2 class="map-title">{title}</h2>

		{#if reasons.length}
			<ul class="reasons">
				{#each reasons as r (r.key)}
					<li>
						{#if r.href}
							<a href={r.href} class="reason-row" onclick={(e) => { e.preventDefault(); onReason(r.href); }}>
								<span class="reason-dot {r.tone}" aria-hidden="true"></span>
								<span class="reason-title">{r.title}</span>
								<Icon name="chevronRight" size={14} />
							</a>
						{:else}
							<button type="button" class="reason-row" onclick={() => onReason()}>
								<span class="reason-dot {r.tone}" aria-hidden="true"></span>
								<span class="reason-title">{r.title}</span>
								<Icon name="chevronRight" size={14} />
							</button>
						{/if}
					</li>
				{/each}
			</ul>
		{/if}

		{#each sections as s (s.id)}
			<section class="group">
				{#if s.label}<h3 class="group-label">{s.label}</h3>{/if}
				<ul class="lines">
					{#each s.items as item (item.href)}
						<li>
							<a href={item.href} class="line">
								<span class="line-label">{item.label}</span>
								{#if item.badgeLabel}<span class="line-count">{item.badgeLabel}</span>{/if}
								<Icon name="chevronRight" size={14} />
							</a>
						</li>
					{/each}
				</ul>
			</section>
		{/each}

		<section class="group">
			<ul class="lines">
				{#each extra as item (item.href)}
					<li>
						<a href={item.href} class="line">
							<span class="line-label">{item.label}</span>
							<Icon name="chevronRight" size={14} />
						</a>
					</li>
				{/each}
				<li>
					<button type="button" class="line" onclick={onAlerts}>
						<span class="line-label">{alertsLabel}</span>
						<Icon name="chevronRight" size={14} />
					</button>
				</li>
			</ul>
		</section>

		<section class="group">
			<h3 class="group-label">{youLabel}</h3>
			<ul class="lines">
				{#each youLinks as item (item.href)}
					<li>
						<a href={item.href} class="line">
							<span class="line-label">{item.label}</span>
							<Icon name="chevronRight" size={14} />
						</a>
					</li>
				{/each}
			</ul>
			{#if pluginPages.length}
				<h3 class="group-label">{pluginPagesLabel}</h3>
				<ul class="lines">
					{#each pluginPages as item (item.href)}
						<li>
							<a href={item.href} class="line">
								<span class="line-label">{item.label}</span>
								<Icon name="chevronRight" size={14} />
							</a>
						</li>
					{/each}
				</ul>
			{/if}
			<div class="appearance-row">
				<span class="appearance-label">{appearanceLabel}</span>
				<SegmentedControl label={appearanceLabel} options={themeOptions} bind:value={theme} onchange={(v) => onTheme(v)} size="sm" />
			</div>
			<div class="exit-row">
				<button type="button" class="exit-btn" onclick={onSwitch}>{switchLabel}</button>
				<button type="button" class="exit-btn danger" onclick={onSignOut}>{signOutLabel}</button>
			</div>
		</section>
	</div>
</div>

<style>
	.pm-b { display: flex; flex-direction: column; gap: var(--s-5); }

	/* Shortcuts as big count buttons in a row. */
	.count-buttons { display: flex; gap: var(--s-2); }
	.count-btn { flex: 1; min-width: 0; min-height: 72px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: var(--s-1); padding: var(--s-2) var(--s-1); border-radius: var(--r-card); background: var(--surface-1); box-shadow: var(--theme-card, 0 0 0 1px var(--line)); color: var(--text); text-decoration: none; }
	.count-btn:hover { background: var(--surface-2); }
	.cb-label { font: var(--t-footnote); font-weight: 600; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
	.cb-count { font: var(--t-title3); font-variant-numeric: tabular-nums; color: var(--accent-text); }

	.map { display: flex; flex-direction: column; gap: var(--s-4); }
	.map-title { font: var(--t-title3); }

	/* Each destination is one compact line. */
	.group { display: flex; flex-direction: column; gap: var(--s-1); }
	.group-label { color: var(--text-muted); font: var(--t-caption); text-transform: uppercase; letter-spacing: 0.04em; padding-inline: var(--s-1); }
	.lines { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; }
	.line { width: 100%; min-height: 40px; display: flex; align-items: center; gap: var(--s-2); padding: var(--s-1) var(--s-1); color: var(--text); text-decoration: none; text-align: start; background: none; border: none; cursor: pointer; border-radius: var(--r-sm); font: var(--t-callout); }
	.line:hover { background: var(--surface-2); }
	.line-label { flex: 1; min-width: 0; overflow-wrap: anywhere; }
	.line-count { color: var(--text-muted); font: var(--t-footnote); font-variant-numeric: tabular-nums; flex: none; }
	.line :global(.icon) { flex: none; color: var(--text-faint); }

	.reasons { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: var(--s-1); }
	.reason-row { width: 100%; min-height: 40px; display: flex; align-items: center; gap: var(--s-2); padding: var(--s-1); color: var(--text); text-decoration: none; text-align: start; background: none; border: none; cursor: pointer; border-radius: var(--r-sm); }
	.reason-row:hover { background: var(--surface-2); }
	.reason-dot { flex: none; width: 8px; height: 8px; border-radius: 50%; }
	.reason-dot.fail { background: var(--fail); }
	.reason-dot.warn { background: var(--wait); }
	.reason-dot.info { background: var(--info); }
	.reason-title { flex: 1; min-width: 0; font: var(--t-callout); font-weight: 600; overflow-wrap: anywhere; }
	.reason-row :global(.icon) { flex: none; color: var(--text-muted); }

	.appearance-row { display: flex; flex-direction: column; gap: var(--s-2); padding: var(--s-2) var(--s-1); }
	.appearance-label { font: var(--t-callout); font-weight: 600; }
	.appearance-row :global(.ui-seg) { width: 100%; }

	.exit-row { display: flex; gap: var(--s-2); padding-top: var(--s-2); }
	.exit-btn { flex: 1; min-height: var(--tap); border: 1px solid var(--line-strong); border-radius: var(--r-btn); background: none; color: var(--text); font: var(--t-callout); font-weight: 600; cursor: pointer; }
	.exit-btn:hover { background: var(--surface-2); }
	.exit-btn.danger { color: var(--fail-text); border-color: color-mix(in srgb, var(--fail) 30%, transparent); }
	.exit-btn.danger:hover { background: color-mix(in srgb, var(--fail) 8%, transparent); }
</style>
