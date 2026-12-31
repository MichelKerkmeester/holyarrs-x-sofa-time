// One props type for all five forms of the check step, the same props the
// present PreviewStep takes, so any form can replace it without a change.
import type { ImportPreview, ImportRun, ImportSource, SofaNotes } from '#lib/historyimport/historyimport.ts';

export interface ImportCheckProps {
	preview: ImportPreview;
	source: ImportSource;
	switchedOn?: boolean;
	notes?: SofaNotes;
	uploadToken?: string;
	canManage: boolean;
	onrun: (run: ImportRun) => void;
	onconflict: (id: number) => void;
	onrechoose?: () => void;
}
