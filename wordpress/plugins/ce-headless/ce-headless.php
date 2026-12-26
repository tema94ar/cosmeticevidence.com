<?php
/**
 * Plugin Name:       Cosmetic Evidence — Headless CMS
 * Description:       Content model, admin fields, REST API (ce/v1), forms and cache refresh for the Next.js website of COSMETIC EVIDENCE MAGAZINE.
 * Version:           1.0.0
 * Requires at least: 6.4
 * Requires PHP:      7.4
 * Author:            Artem
 * License:           GPL-2.0-or-later
 * Text Domain:       ce-headless
 *
 * @package CE_Headless
 */

defined( 'ABSPATH' ) || exit;

define( 'CE_HEADLESS_VERSION', '1.0.0' );
define( 'CE_HEADLESS_DIR', plugin_dir_path( __FILE__ ) );

require_once CE_HEADLESS_DIR . 'includes/schema.php';
require_once CE_HEADLESS_DIR . 'includes/content-schema.php';
require_once CE_HEADLESS_DIR . 'includes/blocks.php';
require_once CE_HEADLESS_DIR . 'includes/post-types.php';
require_once CE_HEADLESS_DIR . 'includes/fields.php';
require_once CE_HEADLESS_DIR . 'includes/serializers.php';
require_once CE_HEADLESS_DIR . 'includes/forms.php';
require_once CE_HEADLESS_DIR . 'includes/rest.php';
require_once CE_HEADLESS_DIR . 'includes/revalidate.php';
require_once CE_HEADLESS_DIR . 'includes/seed.php';
require_once CE_HEADLESS_DIR . 'includes/admin.php';
require_once CE_HEADLESS_DIR . 'includes/cli.php';

register_activation_hook(
	__FILE__,
	function () {
		ce_register_content_types();
		flush_rewrite_rules();
	}
);
