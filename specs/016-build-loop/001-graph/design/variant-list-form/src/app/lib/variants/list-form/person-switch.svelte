<!--
	The switch of one person row, drawn with the app's own .switch look from
	app.css (a real checkbox over the drawn track). `quiet` keeps the track in
	ink when it is on instead of the app's red, for the form that reserves red
	for the main action; the knob position still says on.
-->
<script lang="ts">
	let {
		checked,
		label,
		disabled = false,
		quiet = false,
		onchange
	}: { checked: boolean; label: string; disabled?: boolean; quiet?: boolean; onchange?: () => void } = $props();
</script>

<label class="switch" class:quiet class:off={disabled}>
	<input type="checkbox" role="switch" {checked} {disabled} aria-label={label} onchange={() => onchange?.()} />
	<span class="sw" aria-hidden="true"></span>
</label>

<style>
	.switch {
		flex: none;
	}
	/* The quiet form: an on switch rests in ink, not red. */
	.switch.quiet input:checked + .sw {
		background: var(--text);
	}
	.off {
		opacity: var(--disabled-opacity);
		cursor: default;
	}
	.off input {
		cursor: default;
	}
</style>
