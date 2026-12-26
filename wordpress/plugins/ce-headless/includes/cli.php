<?php
/**
 * WP-CLI:
 *   wp ce seed [--file=<path>] [--overwrite]   import starter content
 *   wp ce revalidate                          refresh the Next.js cache now
 *
 * @package CE_Headless
 */

defined( 'ABSPATH' ) || exit;

if ( defined( 'WP_CLI' ) && WP_CLI ) {
	WP_CLI::add_command(
		'ce seed',
		function ( $args, $assoc ) {
			$file   = isset( $assoc['file'] ) ? $assoc['file'] : CE_HEADLESS_DIR . 'data/seed.json';
			$report = ce_seed_import( $file, ! empty( $assoc['overwrite'] ) );
			if ( is_wp_error( $report ) ) {
				WP_CLI::error( $report->get_error_message() );
			}
			WP_CLI::success( 'Imported: ' . implode( ', ', $report ) );
		}
	);
	WP_CLI::add_command(
		'ce revalidate',
		function () {
			$res = ce_send_revalidate( true );
			if ( null === $res ) {
				WP_CLI::error( 'Define CE_FRONTEND_URL and CE_SECRET in wp-config.php.' );
			}
			if ( is_wp_error( $res ) ) {
				WP_CLI::error( $res->get_error_message() );
			}
			WP_CLI::success( 'HTTP ' . wp_remote_retrieve_response_code( $res ) );
		}
	);
}
