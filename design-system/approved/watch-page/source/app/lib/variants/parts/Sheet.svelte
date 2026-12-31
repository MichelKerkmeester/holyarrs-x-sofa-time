<script lang="ts">
	// The shared parts as they were and as they are now, in the same words and states.
	import type { Component } from 'svelte';
	import ControlGroup from '#lib/ui/ControlGroup.svelte';
	import Badge from '#lib/ui/Badge.svelte';
	import NewButton from '#lib/ui/Button.svelte';
	import NewIcon from '#lib/ui/IconButton.svelte';
	import NewAct from '#lib/ui/ActionButton.svelte';
	import NewSeg from '#lib/ui/SegmentedControl.svelte';
	import NewTabs from '#lib/ui/TitleTabs.svelte';
	import NewMenu, { type MenuItem } from '#lib/ui/Menu.svelte';
	import NewPill, { type StatusKind } from '#lib/ui/StatusPill.svelte';
	import NewPop from '#lib/ui/Popover.svelte';
	import State from '#lib/ui/StateButton.svelte';
	import NewBar from '#lib/ui/ProgressBar.svelte';
	import WasButton from './now/Button.svelte';
	import WasIcon from './now/IconButton.svelte';
	import WasAct from './now/ActionButton.svelte';
	import WasSeg from './now/SegmentedControl.svelte';
	import WasTabs from './now/TitleTabs.svelte';
	import './now/released.css';
	import WasMenu from './now/Menu.svelte';
	import WasPill from './now/StatusPill.svelte';
	import WasPop from './now/Popover.svelte';
	import WasBar from './now/ProgressBar.svelte';

	let { now, art }: { now: boolean; art: string | null } = $props();
	// svelte-ignore state_referenced_locally
	const [Button, Icon, Act, Seg, Tabs, Pop, Bar, Menu, Pill] = (now ? [NewButton, NewIcon, NewAct, NewSeg, NewTabs, NewPop, NewBar, NewMenu, NewPill] : [WasButton, WasIcon, WasAct, WasSeg, WasTabs, WasPop, WasBar, WasMenu, WasPill]) as unknown as Component<Record<string, unknown>>[];
	const tabs = [{ v: 'overview', label: 'Overview' }, { v: 'library', label: 'Library', count: 50 }, { v: 'history', label: 'History' }, { v: 'settings', label: 'Settings' }];
	const pills: { kind: StatusKind; label: string }[] = [{ kind: 'in_library', label: 'On server' }, { kind: 'downloading', label: 'Downloading' }, { kind: 'requested', label: 'Waiting' }, { kind: 'coming_soon', label: 'Not out yet' }, { kind: 'failed', label: 'Failed' }];
	const items: MenuItem[] = [{ label: 'Check releases', icon: 'search' }, { label: 'Add to a list', icon: 'plus' }, { label: 'Favourite', icon: 'heart' }, { kind: 'separator' }, { label: 'Drop show', icon: 'eyeOff', destructive: true }];
	// Each colour of the palette: its solid field and ink, its soft field and words.
	const colours = [
		['Red', 'gets something', 'accent-fill', 'text-on-red', 'accent-soft', 'accent-soft-text'], ['White or black', 'picked', 'inverse', 'inverse-text', 'ctl-track', 'text'],
		['Green', 'on the server, watch it', 'ok-fill', 'on-art', 'ok-soft', 'ok-text'], ['Blue', 'running now', 'info-fill', 'on-art', 'info-soft', 'info-text'],
		['Amber', 'waits', 'wait-fill', 'wait-ink', 'wait-soft', 'wait-text'], ['Violet', 'not out yet', 'soon-fill', 'on-art', 'soon-soft', 'soon-text'],
		['Rose', 'failed, takes away', 'fail-fill', 'on-art', 'fail-soft', 'fail-text']
	];
	const old = [['Red', 'gets something, failed', 'accent-fill', 'text-on-red', 'accent-soft', 'text'], ['White or black', 'trailer, get missing', 'text', 'bg', 'surface-2', 'text'], ['Green', 'approve', 'ok-fill', 'on-art', 'surface-2', 'ok-text']];
	const cancel: MenuItem[] = [{ label: 'Pause download', icon: 'pause' }, { kind: 'separator' }, { label: 'Cancel download', icon: 'x', destructive: true }];
	const views = [{ value: 'grid', label: 'Posters', icon: 'grid' }, { value: 'list', label: 'List', icon: 'list' }];
</script>

<section data-released={now ? undefined : ''}>
	<h2>{now ? 'New' : 'HolyArrs today'}</h2>
	<div class="art">
		{#if art}<img src={art} alt="" />{/if}
		{#if now}
			<ControlGroup on="art" size="xl">
				<Button variant="primary" icon="download">Download</Button>
				<Act icon="play" pill label="Open in Plex" />
				<Act icon="check" label="Mark as watched" />
				<Pop label="More" icon="more" />
			</ControlGroup>
			<ControlGroup on="art" size="xl">
				<Act icon="play" watch label="Watch now" />
				<Button icon="download">Download</Button>
				<Act icon="checkCircle" label="Watched" pressed />
			</ControlGroup>
		{:else}
			<div class="row">
				<Act icon="search" primary label="Get missing" />
				<Act icon="play" pill label="Open in Plex" />
				<Act icon="more" label="More" />
				<Act icon="heart" label="Favourite" />
			</div>
			<div class="row">
				<Act icon="play" primary label="Trailer" />
				<Act icon="download" pill label="Download" />
				<Act icon="check" label="Watched" pressed />
			</div>
		{/if}
	</div>
	{#if now}
		<h3>Buttons with a label: at rest, with the mouse on it, switched on, busy</h3>
		<ControlGroup size="xl" labels lead>
			<Button variant="primary" icon="download">Download</Button>
			<Act icon="play" pill label="Open in Plex" short="Plex" />
			<Act icon="heart" label="Add to favourites" short="Favourite" data-hover />
			<Icon icon="checkCircle" label="Watched" aria-pressed="true" />
			<Act icon="heart" label="Favourite" pressed />
			<Act icon="plus" label="Watchlist" aria-busy="true" />
			<Pop label="More" icon="more" />
		</ControlGroup>
	{/if}
	<h3>Colours</h3>
	<ul class="colours">
		{#if now}
			{#each colours as [name, use, solid, ink, soft, words] (name)}
				<li><b style="background: var(--{solid}); color: var(--{ink})">{name}</b><span style="background: var(--{soft}); color: var(--{words})">{use}</span></li>
			{/each}
		{:else}
			{#each old as [name, use, solid, ink, soft, words] (name)}
				<li><b style="background: var(--{solid}); color: var(--{ink})">{name}</b><span style="background: var(--{soft}); color: var(--{words})">{use}</span></li>
			{/each}
		{/if}
	</ul>
	<h3>Buttons</h3>
	<div class="row">
		<Button variant="primary" icon="download">Download</Button>
		{#if now}<Button variant="watch" icon="play">Watch now</Button>{/if}
		<Button icon="search">Check releases</Button>
		<Button variant="plain">Cancel</Button>
	</div>
	<div class="row">
		<Button size="lg" variant="primary" icon="download">Download</Button>
		<Button size="sm" variant="primary">Download</Button>
		<Button size="sm">Show all</Button>
		<Button variant="primary" busy>Searching</Button>
		<Button variant="destructive" icon="trash">Delete</Button>
	</div>
	{#if now}
		<div class="row">
			<Button variant="soft" hue="ok" icon="check">Approve</Button>
			<Button variant="soft" hue="info" icon="clock">Follow</Button>
		</div>
	{/if}
	{#if now}
		<h3>State of a title as a button: something to choose, to watch or to open</h3>
		<div class="row">
			<State kind="downloading" label="Downloading" items={cancel} />
			<State kind="requested" label="Waiting" items={cancel} />
			<State kind="failed" label="Stalled" items={cancel} />
			<State kind="in_library" label="Watch" watch href="#watch" />
			<State kind="coming_soon" label="Not out yet" href="#title" />
		</div>
	{/if}
	<h3>Icon buttons and menus</h3>
	<div class="row">
		<Icon icon="check" label="Mark as watched" variant="tinted" />
		<Icon icon="checkCircle" label="Watched" variant="tinted" aria-pressed="true" />
		<Icon icon="heart" label="Favourite" variant="tinted" />
		<Icon icon="plus" label="Add" variant="filled" />
		<Icon icon="more" label="More" />
		<Pop label="Sort" text="Last watched" variant="button" />
	</div>
	<!-- Two menus stand open side by side, so the one that loses focus must not close. -->
	<div class="open" onfocusoutcapture={(e) => e.stopPropagation()}><Menu label="More" {items} open portal={false} /></div>
	<h3>Status</h3>
	<div class="row">{#each pills as p (p.kind)}<Pill kind={p.kind} label={p.label} />{/each}<Badge label="TV-MA" /><Badge label="4K" /></div>
	<h3>Switch and bars</h3>
	<div class="row"><Seg label="View" options={views} value="list" />{#if now}<Seg label="View" options={views} value="list" icons look="bright" />{/if}</div>
	<div class="row meter"><Bar value={64} label="Watched" showValue tone="neutral" /></div>
	<div class="row meter"><Bar value={38} label="Downloading" showValue tone="info" /></div>
	<div class="row meter"><Bar value={100} label="Watched" tone="neutral" /></div>
	<h3>Tabs</h3>
	<Tabs {tabs} value="overview" onchange={() => {}} testid={now ? 'tabs-new' : 'tabs-was'} />
</section>

<style>
	section { min-width: 0; display: flex; flex-direction: column; gap: var(--s-4); }
	h2 { font: var(--t-title2); letter-spacing: var(--t-title2-track); }
	h3 { margin-block-start: var(--s-3); color: var(--text-muted); font: var(--t-subhead); }
	.row { display: flex; flex-wrap: wrap; align-items: center; gap: var(--s-2); }
	.colours { display: grid; grid-template-columns: repeat(auto-fill, minmax(8.75rem, 1fr)); gap: var(--s-2); margin: 0; padding: 0; list-style: none; }
	.colours li { display: grid; overflow: hidden; border-radius: var(--r-card); box-shadow: inset 0 0 0 1px var(--line); font: var(--t-subhead); }
	.colours :is(b, span) { padding: var(--s-2) var(--s-3); }
	/* The open menu stands in the sheet instead of floating over it. */
	.open :global(.trigger) { display: none; }
	.open :global(.panel) { position: static; opacity: 1; }
	.meter > :global(*) { flex: 0 1 calc(var(--s-16) * 5); }
	.art { position: relative; isolation: isolate; overflow: hidden; display: flex; flex-direction: column; justify-content: flex-end; gap: var(--s-3); min-height: calc(var(--s-16) * 4.5); padding: var(--s-6); border-radius: var(--r-card); }
	.art img { position: absolute; z-index: -1; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 50% 15%; filter: brightness(.6); }
	@media (max-width: 767px) { .art { padding: var(--s-4); } }
</style>
