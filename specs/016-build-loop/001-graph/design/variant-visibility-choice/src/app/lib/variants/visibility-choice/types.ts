import type { IconName } from '#lib/ui/Icon.svelte';

export type VisibilityOption = {
	value: string;
	label: string;
	description?: string;
	icon?: IconName;
	disabled?: boolean;
};

export type VisibilityChoiceProps = {
	options: VisibilityOption[];
	value: string;
	label: string;
	disabled?: boolean;
	onchange?: (value: string) => void;
};
