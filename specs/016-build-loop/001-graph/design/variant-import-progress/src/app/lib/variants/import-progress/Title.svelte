<script lang="ts">
	// The run title, one h1 with the wide and short words, as the present component draws it.
	let { title, short }: { title: string; short: string } = $props();
</script>

<h1 class="title" tabindex="-1" data-step-heading>
	<span class="wide">{title}</span>
	<span class="short">{short}</span>
</h1>

<style>
	.title {
		margin: var(--s-4) 0;
		font: var(--t-large-title);
		letter-spacing: var(--t-large-title-track);
	}
	.title:focus {
		outline: none;
	}
	.short {
		display: none;
	}
	@media (max-width: 767px) {
		.wide {
			display: none;
		}
		.short {
			display: inline;
		}
	}
</style>
