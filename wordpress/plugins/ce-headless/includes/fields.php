<?php
/**
 * Registers ACF / SCF field groups and options pages from the schema.
 * Requires Secure Custom Fields (free, wordpress.org) or ACF PRO — both provide
 * repeater, flexible content and options pages.
 *
 * Options are stored as "{page}__{field}" (e.g. home__hero) so pages never collide.
 *
 * @package CE_Headless
 */

defined( 'ABSPATH' ) || exit;

function ce_icons() {
	static $icons = null;
	if ( null === $icons ) {
		$json  = file_get_contents( CE_HEADLESS_DIR . 'data/icons.json' ); // phpcs:ignore
		$icons = json_decode( (string) $json, true );
		$icons = is_array( $icons ) ? $icons : array();
	}
	return $icons;
}

function ce_schema_ctx() {
	return array( 'icons' => ce_icons() );
}

add_action( 'acf/init', 'ce_register_options_pages' );
add_action( 'acf/init', 'ce_register_field_groups' );

function ce_register_options_pages() {
	if ( ! function_exists( 'acf_add_options_page' ) ) {
		return;
	}
	acf_add_options_page(
		array(
			'page_title' => 'Site content',
			'menu_title' => 'Site content',
			'menu_slug'  => 'ce-content',
			'icon_url'   => 'dashicons-admin-site-alt3',
			'position'   => 3,
			'redirect'   => true,
			'capability' => 'edit_pages',
		)
	);
	foreach ( ce_options_schema() as $page => $def ) {
		acf_add_options_sub_page(
			array(
				'page_title'  => $def['title'],
				'menu_title'  => $def['title'],
				'menu_slug'   => 'ce-' . $page,
				'parent_slug' => 'ce-content',
				'capability'  => 'forms' === $page ? 'manage_options' : 'edit_pages',
			)
		);
	}
}

/** Top-level fields of a page, each preceded by a tab, names prefixed with "{page}__". */
function ce_tabbed_fields( array $schema, $prefix, $name_prefix = '' ) {
	$ctx    = ce_schema_ctx();
	$fields = array();
	foreach ( $schema as $name => $spec ) {
		$spec     = ce_spec( $spec );
		$label    = isset( $spec['label'] ) ? $spec['label'] : ce_label_from_name( $name );
		$fields[] = array(
			'key'       => ce_field_key( $prefix . '_tab_' . $name ),
			'label'     => $label,
			'name'      => '',
			'type'      => 'tab',
			'placement' => 'left',
		);
		$f         = ce_spec_to_acf( $name_prefix . $name, $spec, $prefix . '_' . $name, $ctx );
		$f['label'] = 'group' === $spec['type'] ? '' : $f['label'];
		$fields[]  = $f;
	}
	return $fields;
}

function ce_register_field_groups() {
	if ( ! function_exists( 'acf_add_local_field_group' ) ) {
		return;
	}
	$ctx = ce_schema_ctx();

	foreach ( ce_options_schema() as $page => $def ) {
		acf_add_local_field_group(
			array(
				'key'      => 'group_ce_opt_' . $page,
				'title'    => $def['title'],
				'fields'   => ce_tabbed_fields( $def['fields'], 'opt_' . $page, $page . '__' ),
				'location' => array( array( array( 'param' => 'options_page', 'operator' => '==', 'value' => 'ce-' . $page ) ) ),
				'style'    => 'seamless',
			)
		);
	}

	acf_add_local_field_group(
		array(
			'key'      => 'group_ce_article',
			'title'    => 'Article details',
			'fields'   => ce_schema_to_acf( ce_article_schema(), 'article', $ctx ),
			'location' => array( array( array( 'param' => 'post_type', 'operator' => '==', 'value' => 'ce_article' ) ) ),
			'position' => 'acf_after_title',
		)
	);

	acf_add_local_field_group(
		array(
			'key'      => 'group_ce_issue',
			'title'    => 'Issue',
			'fields'   => ce_tabbed_fields( ce_issue_schema(), 'issue' ),
			'location' => array( array( array( 'param' => 'post_type', 'operator' => '==', 'value' => 'ce_issue' ) ) ),
			'position' => 'acf_after_title',
		)
	);

	acf_add_local_field_group(
		array(
			'key'      => 'group_ce_discipline',
			'title'    => 'Discipline',
			'fields'   => ce_schema_to_acf( ce_discipline_schema(), 'discipline', $ctx ),
			'location' => array( array( array( 'param' => 'taxonomy', 'operator' => '==', 'value' => 'ce_discipline' ) ) ),
		)
	);

	acf_add_local_field_group(
		array(
			'key'      => 'group_ce_format',
			'title'    => 'Format',
			'fields'   => ce_schema_to_acf( ce_format_schema(), 'format', $ctx ),
			'location' => array( array( array( 'param' => 'taxonomy', 'operator' => '==', 'value' => 'ce_format' ) ) ),
		)
	);

	acf_add_local_field_group(
		array(
			'key'            => 'group_ce_builder',
			'title'          => 'Page content',
			'fields'         => ce_schema_to_acf( ce_builder_schema(), 'builder', $ctx ),
			'location'       => array( array( array( 'param' => 'post_type', 'operator' => '==', 'value' => 'page' ) ) ),
			'position'       => 'acf_after_title',
			'hide_on_screen' => array( 'the_content' ),
		)
	);
}
