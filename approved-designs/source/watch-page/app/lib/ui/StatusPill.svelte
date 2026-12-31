<script lang="ts" module>
	// Small coloured pill that names a title or request state.
	import { statusLabel } from './title-status.ts';
	export type StatusKind = 'in_library' | 'downloading' | 'missing' | 'requested' | 'approved' | 'turned_down' | 'failed' | 'coming_soon';
	export const tones: Record<StatusKind, 'ok' | 'wait' | 'fail' | 'info' | 'soon' | 'idle'> = {
		in_library: 'ok',
		downloading: 'info',
		missing: 'wait',
		requested: 'wait',
		approved: 'ok',
		turned_down: 'idle',
		failed: 'fail',
		coming_soon: 'soon'
	};
	// Staff wording is used everywhere the pill shows its own text.
	export function statusWord(kind: StatusKind, percent?: number): string {
		return statusLabel(kind, 'staff', { percent });
	}
</script>

<script lang="ts">
	import ArtPill from './ArtPill.svelte';
	import type { IconName } from './Icon.svelte';
	import './controls.css';
	let { kind, percent, label, on = 'surface', compact = false, testid }: { kind: StatusKind; percent?: number; label?: string; on?: 'surface' | 'art'; compact?: boolean; testid?: string } = $props();
	const glyphs: Record<StatusKind, IconName> = {
		in_library: 'owned',
		downloading: 'download',
		missing: 'partOwned',
		requested: 'waiting',
		approved: 'waiting',
		turned_down: 'declined',
		failed: 'alert',
		coming_soon: 'calendarDay'
	};
	// the art pill has no tone of its own for these two
	const artTone = { ok: 'ok', wait: 'wait', fail: 'fail', info: 'info', soon: 'plain', idle: 'plain' } as const;
</script>

<!-- over artwork the pill needs its own backing, so it uses ArtPill -->
{#if on === 'art'}
	<ArtPill text={label ?? statusWord(kind, percent)} icon={glyphs[kind]} tone={artTone[tones[kind]]} percent={kind === 'downloading' ? percent : undefined} {compact} label={compact ? (label ?? statusWord(kind, percent)) : undefined} {testid} />
{:else}
	<span class="ui-pill {on}" data-hue={tones[kind]} data-testid={testid}><i aria-hidden="true"></i><span class="t">{label ?? statusWord(kind, percent)}</span></span>
{/if}

<style>
	.ui-pill { display: inline-flex; align-items: center; gap: .375rem; background: var(--tone-soft); color: var(--tone-text); white-space: nowrap;  max-width: 100%; min-width: 0; height: var(--pill-h); padding: var(--pill-pad); padding-inline-start: .5rem; border-radius: var(--pill-r); font: var(--pill-font); font-variant-numeric: tabular-nums; }
	/* long labels truncate instead of widening the pill; the full line height keeps accents and marks whole */
	.t { min-width: 0; line-height: var(--pill-h); overflow: hidden; text-overflow: ellipsis; }
	i { width: .5rem; height: .5rem; border-radius: 50%; background: var(--tone); flex: none; }
</style>
