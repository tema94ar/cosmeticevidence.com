<?php
/**
 * Post types and taxonomies. URLs match the Next.js routes:
 *   /articles/{slug}  /issues/{number}  /topics/{discipline}
 *
 * @package CE_Headless
 */

defined( 'ABSPATH' ) || exit;

add_action( 'init', 'ce_register_content_types' );

function ce_register_content_types() {
	register_post_type(
		'ce_article',
		array(
			'labels'        => array(
				'name'          => 'Articles',
				'singular_name' => 'Article',
				'add_new_item'  => 'Add article',
				'edit_item'     => 'Edit article',
				'all_items'     => 'All articles',
				'menu_name'     => 'Articles',
			),
			'public'        => true,
			'show_in_rest'  => true, // block editor
			'menu_icon'     => 'dashicons-media-document',
			'menu_position' => 5,
			'supports'      => array( 'title', 'editor', 'excerpt', 'thumbnail', 'revisions', 'author' ),
			'has_archive'   => false,
			'rewrite'       => array( 'slug' => 'articles', 'with_front' => false ),
			'template'      => array(
				array( 'core/paragraph', array( 'placeholder' => 'Introduction…' ) ),
				array( 'core/heading', array( 'level' => 2, 'placeholder' => 'Section heading (appears in “In this article”)' ) ),
				array( 'core/paragraph' ),
			),
		)
	);

	register_post_type(
		'ce_issue',
		array(
			'labels'        => array(
				'name'          => 'Issues',
				'singular_name' => 'Issue',
				'add_new_item'  => 'Add issue',
				'edit_item'     => 'Edit issue',
				'all_items'     => 'All issues',
				'menu_name'     => 'Issues',
			),
			'public'        => true,
			'show_in_rest'  => true,
			'menu_icon'     => 'dashicons-book-alt',
			'menu_position' => 6,
			'supports'      => array( 'title', 'revisions', 'page-attributes' ),
			'has_archive'   => false,
			'rewrite'       => array( 'slug' => 'issues', 'with_front' => false ),
		)
	);

	register_post_type(
		'ce_submission',
		array(
			'labels'          => array(
				'name'          => 'Form submissions',
				'singular_name' => 'Submission',
				'menu_name'     => 'Submissions',
			),
			'public'          => false,
			'show_ui'         => true,
			'show_in_rest'    => false,
			'menu_icon'       => 'dashicons-email-alt',
			'menu_position'   => 25,
			'supports'        => array( 'title', 'editor' ),
			'capability_type' => 'post',
			'capabilities'    => array( 'create_posts' => 'do_not_allow' ),
			'map_meta_cap'    => true,
		)
	);

	register_taxonomy(
		'ce_discipline',
		array( 'ce_article' ),
		array(
			'labels'            => array(
				'name'          => 'Disciplines',
				'singular_name' => 'Discipline',
				'menu_name'     => 'Disciplines',
			),
			'public'            => true,
			'hierarchical'      => true, // checkbox UI; one discipline per article is enforced by the ACF field
			'show_in_rest'      => true,
			'show_admin_column' => true,
			'meta_box_cb'       => false, // edited through the ACF field
			'rewrite'           => array( 'slug' => 'topics', 'with_front' => false ),
		)
	);

	register_taxonomy(
		'ce_format',
		array( 'ce_article' ),
		array(
			'labels'            => array(
				'name'          => 'Formats',
				'singular_name' => 'Format',
				'menu_name'     => 'Formats',
			),
			'public'            => true,
			'hierarchical'      => true,
			'show_in_rest'      => true,
			'show_admin_column' => true,
			'meta_box_cb'       => false,
			'rewrite'           => array( 'slug' => 'format', 'with_front' => false ),
		)
	);
}

/* Issue URL = /issues/{number}: keep the post slug in sync with the "number" field. */
add_action(
	'acf/save_post',
	function ( $post_id ) {
		if ( ! is_numeric( $post_id ) || 'ce_issue' !== get_post_type( $post_id ) ) {
			return;
		}
		$number = trim( (string) get_field( 'number', $post_id ) );
		$post   = get_post( $post_id );
		if ( '' !== $number && $post && $post->post_name !== $number ) {
			wp_update_post( array( 'ID' => $post_id, 'post_name' => sanitize_title( $number ) ) );
		}
	},
	20
);
