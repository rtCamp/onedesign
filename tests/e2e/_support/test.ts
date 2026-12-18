/**
 * External dependencies
 */
import path from 'path';
import {
	Admin,
	Editor,
	PageUtils,
	RequestUtils,
	expect,
	test as base,
} from '@wordpress/e2e-test-utils-playwright';
import type { BrowserContext, Page } from '@playwright/test';

/**
 * Internal dependencies
 */
import { BRAND_URL } from './constants';

const BRAND_STORAGE_STATE = path.join(
	process.cwd(),
	'tests/_output/e2e/storage-states/brand-admin.json'
);

async function setUpBrandRequestUtils(): Promise< RequestUtils > {
	const requestUtils = await RequestUtils.setup( {
		baseURL: BRAND_URL,
		storageStatePath: BRAND_STORAGE_STATE,
	} );
	const nonce = await requestUtils.login();
	const { cookies } = await requestUtils.request.storageState();

	requestUtils.storageState = {
		cookies,
		nonce,
		rootURL: `${ BRAND_URL }/wp-json/`,
	};

	return requestUtils;
}

const test = base.extend<
	{
		brandContext: BrowserContext;
		brandPage: Page;
		brandEditor: Editor;
		brandAdmin: Admin;
	},
	{ brandRequestUtils: RequestUtils }
>( {
	brandRequestUtils: [
		async ( {}, use ) => {
			const requestUtils = await setUpBrandRequestUtils();
			await use( requestUtils );
			await requestUtils.request.dispose();
		},
		{ scope: 'worker' },
	],
	brandContext: async ( { browser, brandRequestUtils }, use ) => {
		const context = await browser.newContext( {
			baseURL: BRAND_URL,
			storageState: {
				cookies: brandRequestUtils.storageState?.cookies ?? [],
				origins: [],
			},
		} );
		await use( context );
		await context.close();
	},
	brandPage: async ( { brandContext }, use ) => {
		const page = await brandContext.newPage();
		await use( page );
		await page.close();
	},
	brandEditor: async ( { brandPage }, use ) => {
		await use( new Editor( { page: brandPage } ) );
	},
	brandAdmin: async ( { brandPage, brandEditor, browserName }, use ) => {
		await use(
			new Admin( {
				page: brandPage,
				pageUtils: new PageUtils( { page: brandPage, browserName } ),
				editor: brandEditor,
			} )
		);
	},
} );

export { expect, test };
