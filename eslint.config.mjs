// eslint.config.mjs
import wordpress from '@wordpress/eslint-plugin';

export default [
	{
		ignores: [
			'**/*.min.js',
			'build/**',
			'node_modules/**',
			'tests/_output/**',
			'vendor/**',
			// Config files (not subject to project lint rules)
			'eslint.config.mjs',
			'.lintstagedrc.mjs',
			'.prettierrc.js',
		],
	},

	// Spread WordPress recommended config.
	...wordpress.configs.recommended,

	// Project-specific customizations on top of WP recommended
	{
		rules: {
			// Turn off no-unsafe-wp-apis (project opt-out)
			'@wordpress/no-unsafe-wp-apis': 'off',

			// i18n text domain enforcement for this plugin
			'@wordpress/i18n-text-domain': [
				'error',
				{
					allowedTextDomain: 'onedesign',
				},
			],

			// i18n strictness rules
			'@wordpress/i18n-hyphenated-range': 'error',
			'@wordpress/i18n-no-flanking-whitespace': 'error',

			// Additional WordPress rules not in recommended preset
			'@wordpress/data-no-store-string-literals': 'error',
			'@wordpress/wp-global-usage': 'error',
			'@wordpress/react-no-unsafe-timeout': 'error',
			'@wordpress/use-recommended-components': 'warn',

			// React best practices
			'react/jsx-boolean-value': 'error',
			'react/jsx-curly-brace-presence': [
				'error',
				{
					props: 'never',
					children: 'never',
				},
			],

			// Import rules (plugin is already included by WP recommended)
			'import/default': 'error',
			'import/named': 'error',
			'import/no-extraneous-dependencies': [
				'error',
				{
					devDependencies: [
						'**/*.@(spec|test).@(j|t)s?(x)',
						'**/@(webpack|vitest|babel|playwright).config.@(j|t|mj)s',
						'**/scripts/**',
						'**/tests/**',
					],
				},
			],

			// Restricted imports
			'no-restricted-imports': [
				'error',
				{
					paths: [
						{
							name: 'lodash',
							message: 'Please use native functionality instead.',
						},
						{
							name: 'classnames',
							message:
								"Please use `clsx` instead. It's a lighter and faster drop-in replacement for `classnames`.",
						},
						{
							name: 'redux',
							importNames: [ 'combineReducers' ],
							message:
								'Please use `combineReducers` from `@wordpress/data` instead.',
						},
					],
				},
			],

			// Restricted syntax patterns
			'no-restricted-syntax': [
				'error',
				{
					selector:
						'ImportDeclaration[source.value=/^@wordpress\\u002F.+\\u002F/]',
					message:
						'Path access on WordPress dependencies is not allowed.',
				},
				{
					selector:
						'JSXAttribute[name.name="id"][value.type="Literal"]',
					message:
						'Do not use string literals for IDs; use withInstanceId instead.',
				},
				{
					selector:
						'CallExpression[callee.object.name="Math"][callee.property.name="random"]',
					message:
						"Do not use Math.random() to generate unique IDs; use withInstanceId instead. (If you're not generating unique IDs: ignore this message.)",
				},
			],
		},
	},

	// TypeScript-specific overrides
	{
		files: [ '**/*.ts?(x)' ],
		rules: {
			'@typescript-eslint/consistent-type-imports': [
				'error',
				{
					prefer: 'type-imports',
					disallowTypeAnnotations: false,
				},
			],
			'@typescript-eslint/no-shadow': 'error',
			'dot-notation': 'off',
			'no-shadow': 'off',
			'jsdoc/require-param': 'off',
			'jsdoc/require-param-type': 'off',
			'jsdoc/require-returns-type': 'off',
		},
	},

	// Vitest unit test files
	...[
		...wordpress.configs[ 'test-unit' ],
		{
			rules: {
				'vitest/no-commented-out-tests': 'warn',
				'vitest/prefer-to-have-length': 'warn',
			},
		},
	].map( ( config ) => ( {
		...config,
		files: [
			'**/__tests__/**/*.{ts,tsx}',
			'**/*.{test,spec}.{ts,tsx}',
			'tests/js/**/*.{ts,tsx}',
		],
	} ) ),

	// Playwright E2E tests
	{
		files: [ 'tests/e2e/**/*.{ts,tsx}' ],
		rules: {
			'jsdoc/no-undefined-types': 'off',
			// Playwright fixtures take a `use()` callback, which is not a React hook.
			'react-hooks/rules-of-hooks': 'off',
		},
	},
];
