<?php
/**
 * Any content change → one "refresh the website" call at the end of the request.
 *
 * Static site on PHP hosting (dhosting): starts the GitHub Actions build, which exports
 * the site and uploads it (≈2–3 min). wp-config.php:
 *   define( 'CE_FRONTEND_URL', 'https://cosmeticevidence.com' );
 *   define( 'CE_GITHUB_REPO', 'owner/repo' );
 *   define( 'CE_GITHUB_TOKEN', 'github_pat_…' ); // fine-grained token, this repo only, "Contents: read and write"
 *
 * Node.js / Vercel: POST to Next.js /api/revalidate (instant). wp-config.php:
 *   define( 'CE_FRONTEND_URL', '…' );  define( 'CE_SECRET', '…same as WP_SHARED_SECRET in Next…' );
 *
 * @package CE_Headless
 */

defined( 'ABSPATH' ) || exit;

function ce_queue_revalidate( $reason = '' ) {
	static $queued = false;
	$GLOBALS['ce_revalidate_reasons'][] = $reason;
	if ( $queued ) {
		return;
	}
	$queued = true;
	add_action( 'shutdown', 'ce_send_revalidate' );
}

function ce_rebuild_mode() {
	if ( defined( 'CE_GITHUB_REPO' ) && defined( 'CE_GITHUB_TOKEN' ) && CE_GITHUB_REPO && CE_GITHUB_TOKEN ) {
		return 'github';
	}
	if ( defined( 'CE_FRONTEND_URL' ) && defined( 'CE_SECRET' ) && CE_FRONTEND_URL && CE_SECRET ) {
		return 'next';
	}
	return '';
}

function ce_send_revalidate( $blocking = false ) {
	$mode = ce_rebuild_mode();
	if ( 'github' === $mode ) {
		$res = wp_remote_post(
			'https://api.github.com/repos/' . CE_GITHUB_REPO . '/dispatches',
			array(
				'blocking' => (bool) $blocking,
				'timeout'  => $blocking ? 15 : 5,
				'headers'  => array(
					'Accept'               => 'application/vnd.github+json',
					'Authorization'        => 'Bearer ' . CE_GITHUB_TOKEN,
					'X-GitHub-Api-Version' => '2022-11-28',
					'Content-Type'         => 'application/json',
					'User-Agent'           => 'ce-headless',
				),
				'body'     => wp_json_encode(
					array(
						'event_type'     => 'wp-content-changed',
						'client_payload' => array( 'reasons' => array_slice( array_values( array_unique( (array) ( $GLOBALS['ce_revalidate_reasons'] ?? array() ) ) ), 0, 10 ) ),
					)
				),
			)
		);
		update_option( 'ce_last_revalidate', array( 'time' => time(), 'ok' => ! is_wp_error( $res ), 'mode' => 'github' ), false );
		return $res;
	}
	if ( 'next' !== $mode ) {
		return null;
	}
	$res = wp_remote_post(
		untrailingslashit( CE_FRONTEND_URL ) . '/api/revalidate',
		array(
			'blocking' => (bool) $blocking,
			'timeout'  => $blocking ? 15 : 3,
			'headers'  => array( 'Content-Type' => 'application/json', 'x-ce-secret' => CE_SECRET ),
			'body'     => wp_json_encode( array( 'reasons' => array_values( array_unique( (array) ( $GLOBALS['ce_revalidate_reasons'] ?? array() ) ) ) ) ),
		)
	);
	update_option( 'ce_last_revalidate', array( 'time' => time(), 'ok' => ! is_wp_error( $res ) ), false );
	return $res;
}

add_action(
	'save_post',
	function ( $post_id, $post ) {
		if ( wp_is_post_revision( $post_id ) || wp_is_post_autosave( $post_id ) ) {
			return;
		}
		if ( in_array( $post->post_type, array( 'ce_article', 'ce_issue', 'page' ), true ) ) {
			ce_queue_revalidate( $post->post_type . ':' . $post->post_name );
		}
	},
	99,
	2
);

foreach ( array( 'trashed_post', 'untrashed_post', 'deleted_post' ) as $hook ) {
	add_action(
		$hook,
		function ( $post_id ) {
			if ( in_array( get_post_type( $post_id ), array( 'ce_article', 'ce_issue', 'page' ), true ) ) {
				ce_queue_revalidate( 'delete:' . $post_id );
			}
		}
	);
}

foreach ( array( 'created_term', 'edited_term', 'delete_term' ) as $hook ) {
	add_action(
		$hook,
		function ( $term_id, $tt_id = 0, $taxonomy = '' ) {
			if ( in_array( $taxonomy, array( 'ce_discipline', 'ce_format' ), true ) ) {
				ce_queue_revalidate( 'term:' . $taxonomy );
			}
		},
		10,
		3
	);
}

/* ACF fields (incl. options pages) are saved after save_post. */
add_action(
	'acf/save_post',
	function ( $post_id ) {
		if ( 'options' === $post_id || 'option' === $post_id || ( is_string( $post_id ) && 0 === strpos( $post_id, 'term_' ) ) ) {
			ce_queue_revalidate( 'options' );
		}
	},
	99
);
