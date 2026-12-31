<!-- The head every page-formed variant shares: the title, the list name, the
     hint, the notices and Done. Pinned keeps the head in view while the rows
     scroll; keepDoneTop leaves Done at the top on the phone too. -->
<script lang="ts">
	import { t } from '#lib/core/i18n/i18n.svelte.ts';
	import Button from '#lib/ui/Button.svelte';
	import IconButton from '#lib/ui/IconButton.svelte';
	import FailedNote from './FailedNote.svelte';
	import SavingMark from './SavingMark.svelte';

	let {
		name,
		busy = false,
		readOnly = false,
		notice = '',
		doneHref,
		pinned = false,
		keepDoneTop = false
	}: {
		name: string;
		busy?: boolean;
		readOnly?: boolean;
		notice?: string;
		doneHref: string;
		pinned?: boolean;
		keepDoneTop?: boolean;
	} = $props();
</script>

<div class="headwrap" class:pinned>
	<header class="head">
		<span class="back">
			<IconButton icon="back" label={t('frame.top.back')} href={doneHref} variant="tinted" />
		</span>
		<div class="titles">
			<h1>{t('requests.personalLists.editOrder')}</h1>
			<p class="sub">
				<span class="listname">{name}</span>
				{#if busy}<SavingMark />{/if}
			</p>
		</div>
		<span class="done-top" class:keep={keepDoneTop}>
			<Button variant="primary" href={doneHref}>{t('requests.personalLists.done')}</Button>
		</span>
	</header>
</div>

<p class="hint">{t('requests.personalLists.orderHint')}</p>
{#if readOnly}<p class="ro">{t('requests.personalLists.orderReadOnly')}</p>{/if}
{#if notice}<FailedNote word={notice} />{/if}

<style>
	.headwrap.pinned {
		position: sticky;
		top: 0;
		z-index: 5;
		background: var(--bg);
		padding-block: var(--s-2);
		border-bottom: 1px solid var(--line);
	}
	.head {
		display: flex;
		align-items: center;
		gap: var(--s-3);
	}
	.back {
		display: none;
		flex: none;
	}
	.titles {
		flex: 1;
		min-width: 0;
	}
	h1 {
		font: var(--t-title1);
		letter-spacing: var(--t-title1-track);
		color: var(--text);
	}
	.sub {
		display: flex;
		align-items: center;
		gap: var(--s-2);
		margin-top: var(--s-1);
		font: var(--t-body);
		color: var(--text-muted);
	}
	.listname {
		min-width: 0;
		overflow-wrap: anywhere;
	}
	.done-top {
		flex: none;
		display: inline-flex;
	}
	.hint {
		margin: var(--s-3) 0 var(--s-4);
		font: var(--t-footnote);
		color: var(--text-muted);
	}
	.ro {
		margin: 0 0 var(--s-4);
		font: var(--t-callout);
		color: var(--text-muted);
	}
	@media (min-width: 768px) {
		.headwrap.pinned {
			top: var(--topbar);
		}
	}
	@media (max-width: 767px) {
		.back {
			display: inline-flex;
		}
		h1 {
			font: var(--t-title3);
			letter-spacing: var(--t-title3-track);
		}
		.done-top {
			display: none;
		}
		.done-top.keep {
			display: inline-flex;
		}
	}
</style>
