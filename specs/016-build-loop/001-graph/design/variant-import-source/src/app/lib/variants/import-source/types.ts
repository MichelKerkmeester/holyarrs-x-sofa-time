// One props type for every import-source variant. A variant renders the source
// step and, when their open flags stand, the file sheet and the sign-in sheet,
// so any variant can replace any other without a change in the page.
import type { DeviceCode, ImportSource, SofaUpload, SourceStatus } from '#lib/historyimport/historyimport.ts';

export interface ImportSourceProps {
	// The source step.
	posters: string[];
	statuses: Record<'simkl' | 'trakt', SourceStatus | null>;
	accounts: Partial<Record<'simkl' | 'trakt', string>>;
	watchOff: boolean;
	canSettings: boolean;
	notice?: string;
	selected?: ImportSource;
	oncontinue: (source: ImportSource) => void;
	onpickfile: () => void;
	// The file sheet. The variant sends the file itself and answers through onuploaded.
	fileOpen: boolean;
	limitBytes: number;
	onuploaded: (answer: SofaUpload) => void;
	onfileclose: () => void;
	// The sign-in sheet. The page polls; the variant shows the code and its states.
	signOpen?: boolean;
	device: DeviceCode | null;
	signBusy: boolean;
	signError: string;
	expired: boolean;
	onstart: () => void;
	onsignclose: () => void;
}
