<script lang="ts">
	// C: Text row. No picture. One left edge: the name and the count stand on
	// the first line, the next episode and the server state on the second, all
	// at the start, so the row reads as a show, not as a settings table. The
	// lines flow like text, so a narrow place wraps words, never whole facts.
	// The download action is one quiet icon button at the end; in a narrow
	// place it moves below the text.
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Icon from '#lib/ui/Icon.svelte';
	import IconButton from '#lib/ui/IconButton.svelte';
	import type { ShowCardProps } from './types.ts';

	let {
		name,
		poster,
		backdrop,
		href,
		group,
		watched,
		total,
		progress,
		nextText,
		serverText,
		serverOn,
		mayDownload,
		downloadHref,
		onDownload
	}: ShowCardProps = $props();

	const count = $derived(total > 0 ? t('profile.shows.plain', { watched, total }) : '');
</script>

<div class="text-row">
	<div class="row">
		<svelte:element this={href ? 'a' : 'div'} class="hit" href={href ?? undefined}>
			<span class="line1"
				><b class="name">{name}</b> {#if count || group === 'finished'}<span class="meta">{#if count}<span class="count">{count}</span>{/if}{#if group === 'finished'}<span class="fin" aria-hidden="true"><Icon name="check" size={10} /></span>{/if}</span>{/if}</span
			>
			<span class="line2"
				>{#if nextText}<span class="next">{nextText}</span>{/if}<span class="server" class:on={serverOn}>{#if serverOn}<Icon name="check" size={13} />{/if}{serverText}</span></span
			>
		</svelte:element>
		{#if mayDownload}
			<span class="dl">
				{#if downloadHref}
					<IconButton icon="download" label={t('profile.favourites.downloadName', { name })} size="lg" variant="tinted" href={downloadHref} />
				{:else}
					<IconButton icon="download" label={t('profile.favourites.downloadName', { name })} size="lg" variant="tinted" onclick={onDownload} />
				{/if}
			</span>
		{/if}
	</div>
</div>

<style>
	.text-row { container: textrow / inline-size; min-width: 0; }
	.row { display: flex; align-items: center; gap: var(--s-3); padding: var(--s-3) var(--s-4); border-radius: var(--r-btn); }
	.row:hover { background: var(--surface-2); }
	.hit { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: var(--s-1); color: var(--text); text-decoration: none; border-radius: var(--r-btn); }
	.hit:focus-visible { outline: none; box-shadow: var(--focus-ring); }
	/* Both lines flow like text, and each gap is a trailing margin, so a
	   wrapped line never starts with an indent. */
	.line1 { display: block; font: var(--t-callout); }
	.name { font-weight: 600; }
	/* The count and the finished check stay together as one unbreakable word
	   group, and the space before it lets the line break there when tight. */
	.meta { white-space: nowrap; }
	.count { color: var(--text-muted); font: var(--t-footnote); font-variant-numeric: tabular-nums; }
	.fin { display: inline-flex; align-items: center; justify-content: center; width: 16px; height: 16px; margin-inline-start: var(--s-1); vertical-align: middle; border-radius: 50%; background: var(--ok); color: var(--on-art); }
	.line2 { display: block; font: var(--t-footnote); }
	.next { color: var(--text); margin-inline-end: var(--s-3); }
	.server { display: inline-flex; align-items: center; gap: var(--s-1); color: var(--text-muted); vertical-align: middle; }
	.server.on { color: var(--ok-text); }
	.dl { flex: none; }
	@container textrow (max-width: 260px) {
		.row { flex-direction: column; align-items: stretch; gap: var(--s-2); }
		/* The text keeps its own height, so the button stands right under it. */
		.hit { flex: none; }
		.dl { align-self: flex-end; }
	}
</style>
