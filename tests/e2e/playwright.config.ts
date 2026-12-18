/**
 * External dependencies
 */
import { defineConfig, type PlaywrightTestConfig } from '@playwright/test';
import path from 'path';

const root = path.resolve( __dirname, '../..' );
const artifactsPath = path.join( root, 'tests/_output/e2e' );

process.env[ 'WP_ARTIFACTS_PATH' ] = artifactsPath;
process.env[ 'STORAGE_STATE_PATH' ] = path.join(
	artifactsPath,
	'storage-states',
	'admin.json'
);

const baseConfig =
	require( '@wordpress/scripts/config/playwright.config.js' ) as PlaywrightTestConfig;

export default defineConfig( {
	...baseConfig,
	testDir: '.',
	outputDir: artifactsPath,
	webServer: [
		{
			command: 'npm run wp-env:test start',
			cwd: root,
			port: 8889,
			timeout: 120_000,
			reuseExistingServer: true,
		},
		{
			command: 'npm run wp-env:test-child start',
			cwd: root,
			port: 8891,
			timeout: 120_000,
			reuseExistingServer: true,
		},
	],
} );
