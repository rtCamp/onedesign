/**
 * WordPress dependencies
 */
import type { RequestUtils } from '@wordpress/e2e-test-utils-playwright';

/**
 * Internal dependencies
 */
import { BRAND_URL } from './constants';

type BrandSite = {
	name: string;
	url: string;
	logo?: string;
	logo_id?: number;
	api_key?: string;
};

type PatternPost = {
	id: number;
};

function updateSettings(
	requestUtils: RequestUtils,
	settings: Record< string, unknown >
): Promise< unknown > {
	return requestUtils.rest( {
		method: 'POST',
		path: '/wp/v2/settings',
		data: settings,
	} );
}

export async function resetSites(
	requestUtils: RequestUtils,
	brandRequestUtils: RequestUtils
): Promise< void > {
	const resetSite = async ( site: RequestUtils ) => {
		await updateSettings( site, {
			onedesign_delete_data_on_deactivation: true,
		} );
		await site.deactivatePlugin( 'onedesign' );
		await site.activatePlugin( 'onedesign' );
		await Promise.all( [
			site.deleteAllBlocks(),
			site.deleteAllTemplates( 'wp_template' ),
			site.deleteAllTemplates( 'wp_template_part' ),
			site.deleteAllPages(),
			site.deleteAllMedia(),
		] );
	};

	await Promise.all( [
		resetSite( brandRequestUtils ),
		resetSite( requestUtils ),
	] );
}

export async function connectSites(
	requestUtils: RequestUtils,
	brandRequestUtils: RequestUtils,
	sites: BrandSite[] = [ { name: 'Brand One', url: BRAND_URL } ]
): Promise< Array< BrandSite & { id: string } > > {
	await Promise.all( [
		updateSettings( requestUtils, {
			onedesign_site_type: 'governing-site',
		} ),
		updateSettings( brandRequestUtils, {
			onedesign_site_type: 'brand-site',
		} ),
	] );

	const { secret_key: apiKey } = await brandRequestUtils.rest< {
		secret_key: string;
	} >( {
		method: 'POST',
		path: '/onedesign/v1/secret-key',
	} );

	const { shared_sites: connectedSites } = await requestUtils.rest< {
		shared_sites: Array< BrandSite & { id: string } >;
	} >( {
		method: 'POST',
		path: '/onedesign/v1/shared-sites',
		data: {
			sites_data: sites.map( ( site ) => ( {
				...site,
				api_key: site.api_key ?? apiKey,
			} ) ),
		},
	} );

	return connectedSites;
}

export async function createPattern(
	requestUtils: RequestUtils,
	pattern: { title: string; content: string; category?: string }
): Promise< PatternPost > {
	let categoryId: number | undefined;
	if ( pattern.category ) {
		const categories = await requestUtils.rest< Array< { id: number } > >( {
			path: '/wp/v2/wp_pattern_categories',
			params: {
				slug: pattern.category.toLowerCase().replaceAll( ' ', '-' ),
			},
		} );
		const category =
			categories[ 0 ] ??
			( await requestUtils.rest< { id: number } >( {
				method: 'POST',
				path: '/wp/v2/wp_pattern_categories',
				data: { name: pattern.category },
			} ) );
		categoryId = category.id;
	}

	return requestUtils.rest< PatternPost >( {
		method: 'POST',
		path: '/wp/v2/blocks',
		data: {
			title: pattern.title,
			content: pattern.content,
			status: 'publish',
			...( categoryId ? { wp_pattern_category: [ categoryId ] } : {} ),
		},
	} );
}
