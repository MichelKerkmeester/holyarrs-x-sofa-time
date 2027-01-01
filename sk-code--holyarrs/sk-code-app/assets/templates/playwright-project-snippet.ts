// Template: one project row for app/frontend/playwright.config.ts.
// Copy a row into the projects list [SOURCE: app/frontend/playwright.config.ts:38-49].
// A spec without a project entry is not picked up.
// The tests drive the built app, so the build runs first
// [SOURCE: app/frontend/playwright.config.ts:7-8].
// The example spec name is made up.

import { devices } from '@playwright/test';

// Desktop project. dependencies: ['setup'] makes the first-run owner exist
// first, like the setup project [SOURCE: app/frontend/playwright.config.ts:40].
export const exampleNotesProject = {
	name: 'examplenotes',
	testMatch: '**/example-notes/example-notes.spec.ts',
	use: { ...devices['Desktop Chrome'] },
	dependencies: ['setup']
};

// Phone project. Pixel 7 like the phone project
// [SOURCE: app/frontend/playwright.config.ts:48].
export const exampleNotesPhoneProject = {
	name: 'examplenotesphone',
	testMatch: '**/example-notes/example-notes.phone.spec.ts',
	use: { ...devices['Pixel 7'] },
	dependencies: ['setup']
};
