<?php
/**
 * Admin: headless front end, menu clean-up, dependency notice, tools page
 * (import starter content, refresh the website).
 *
 * @package CE_Headless
 */

defined( 'ABSPATH' ) || exit;

/* Dependency notice. */
add_action(
	'admin_notices',
	function () {
		if ( ! function_exists( 'acf_add_local_field_group' ) || ! function_exists( 'acf_add_options_page' ) ) {
			echo '<div class="notice notice-error"><p><strong>Cosmetic Evidence:</strong> install and activate <em>Secure Custom Fields</em> (free) or <em>ACF PRO</em> — the content fields depend on it.</p></div>';
		}
		if ( current_user_can( 'manage_options' ) && '' === ce_rebuild_mode() ) {
			echo '<div class="notice notice-warning"><p><strong>Cosmetic Evidence:</strong> add <code>CE_GITHUB_REPO</code> + <code>CE_GITHUB_TOKEN</code> (static site) or <code>CE_SECRET</code> (Node.js) to wp-config.php so that changes are published to the website automatically.</p></div>';
		}
	}
);

/* Headless: the public site is Next.js — send visitors of WP front-end URLs there. */
add_action(
	'template_redirect',
	function () {
		if ( ! defined( 'CE_FRONTEND_URL' ) || ! CE_FRONTEND_URL || is_admin() || wp_doing_ajax() || wp_doing_cron() || ( defined( 'REST_REQUEST' ) && REST_REQUEST ) ) {
			return;
		}
		$path = isset( $_SERVER['REQUEST_URI'] ) ? wp_unslash( $_SERVER['REQUEST_URI'] ) : '/'; // phpcs:ignore
		$path = strtok( $path, '?' );
		wp_redirect( untrailingslashit( CE_FRONTEND_URL ) . $path, 302 ); // phpcs:ignore
		exit;
	}
);

/* "View" links in the admin point at the live site. */
function ce_frontend_link( $url ) {
	if ( ! defined( 'CE_FRONTEND_URL' ) || ! CE_FRONTEND_URL ) {
		return $url;
	}
	return untrailingslashit( CE_FRONTEND_URL ) . wp_make_link_relative( $url );
}
add_filter( 'post_type_link', 'ce_frontend_link' );
add_filter( 'page_link', 'ce_frontend_link' );
add_filter( 'term_link', 'ce_frontend_link' );

/* Menu: hide what the site doesn't use. */
add_action(
	'admin_menu',
	function () {
		remove_menu_page( 'edit.php' );           // default Posts (articles are a separate type)
		remove_menu_page( 'edit-comments.php' );  // no comments
	}
);
add_filter( 'comments_open', '__return_false' );

/* Articles list: issue + discipline columns come from taxonomies; add issue. */
add_filter(
	'manage_ce_article_posts_columns',
	function ( $cols ) {
		$cols['ce_issue'] = 'Issue';
		return $cols;
	}
);
add_action(
	'manage_ce_article_posts_custom_column',
	function ( $col, $post_id ) {
		if ( 'ce_issue' === $col ) {
			echo esc_html( ce_issue_number( (int) get_field( 'issue', $post_id, false ) ) );
		}
	},
	10,
	2
);

/* ---------------- Tools page ---------------- */

add_action(
	'admin_menu',
	function () {
		add_submenu_page( 'tools.php', 'Cosmetic Evidence', 'Cosmetic Evidence', 'manage_options', 'ce-tools', 'ce_tools_page' );
	},
	20
);

function ce_tools_page() {
	$msg = '';
	if ( isset( $_POST['ce_action'] ) && check_admin_referer( 'ce_tools' ) ) {
		$action = sanitize_key( $_POST['ce_action'] );
		if ( 'seed' === $action ) {
			$report = ce_seed_import( CE_HEADLESS_DIR . 'data/seed.json', ! empty( $_POST['ce_overwrite'] ) );
			$msg    = is_wp_error( $report ) ? $report->get_error_message() : 'Imported: ' . implode( ', ', $report );
		} elseif ( 'revalidate' === $action ) {
			$res = ce_send_revalidate( true );
			$code = is_wp_error( $res ) || null === $res ? 0 : (int) wp_remote_retrieve_response_code( $res );
			$msg  = null === $res ? 'Publishing is not configured in wp-config.php (CE_GITHUB_REPO + CE_GITHUB_TOKEN, or CE_SECRET).' : ( is_wp_error( $res ) ? 'Error: ' . $res->get_error_message() : ( $code >= 200 && $code < 300 ? ( 'github' === ce_rebuild_mode() ? 'Rebuild started — the website updates in about 2–3 minutes.' : 'Website refreshed.' ) : 'Error: HTTP ' . $code ) );
		}
	}
	$last = get_option( 'ce_last_revalidate' );
	?>
	<div class="wrap">
		<h1>Cosmetic Evidence</h1>
		<?php if ( $msg ) : ?>
			<div class="notice notice-info"><p><?php echo esc_html( $msg ); ?></p></div>
		<?php endif; ?>

		<h2>Refresh the website</h2>
		<p>Changes are published to the website automatically on save<?php echo 'github' === ce_rebuild_mode() ? ' (the site is rebuilt, it takes about 2–3 minutes)' : ''; ?>. Use this if something does not show up.
		<?php if ( $last ) : ?>
			Last refresh: <?php echo esc_html( wp_date( 'Y-m-d H:i', $last['time'] ) . ( $last['ok'] ? '' : ' (failed)' ) ); ?>.
		<?php endif; ?></p>
		<form method="post"><?php wp_nonce_field( 'ce_tools' ); ?>
			<input type="hidden" name="ce_action" value="revalidate">
			<?php submit_button( 'Publish website now', 'secondary', 'submit', false ); ?>
		</form>

		<h2>Starter content</h2>
		<p>Imports the approved texts: header &amp; footer, homepage, inner pages, 8 disciplines, 4 formats, issues, articles and advertising spaces. Existing items are matched by slug.</p>
		<form method="post"><?php wp_nonce_field( 'ce_tools' ); ?>
			<input type="hidden" name="ce_action" value="seed">
			<p><label><input type="checkbox" name="ce_overwrite" value="1"> Overwrite items that already exist</label></p>
			<?php submit_button( 'Import starter content', 'primary', 'submit', false ); ?>
		</form>
	</div>
	<?php
}
