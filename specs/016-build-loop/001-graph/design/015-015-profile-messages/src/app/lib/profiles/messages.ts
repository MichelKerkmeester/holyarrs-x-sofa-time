// The three message switches of the bell, loaded and saved on their own.
import { api } from '#lib/core/api.ts';

export type MessageSettings = {
	follow_requests: boolean;
	follow_accepted: boolean;
	recommendations: boolean;
};

export function loadMessageSettings(): Promise<MessageSettings> {
	return api.get<MessageSettings>('/my/profile-messages/settings');
}

export function saveMessageSettings(patch: Partial<MessageSettings>): Promise<MessageSettings> {
	return api.put<MessageSettings>('/my/profile-messages/settings', patch);
}
