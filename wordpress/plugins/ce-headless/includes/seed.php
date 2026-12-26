<?php
/**
 * Starter-content import from data/seed.json (exported from the approved markup:
 * `npm run export:wp` in the Next.js project). Idempotent — matched by slug.
 *
 * @package CE_Headless
 */

defined( 'ABSPATH' ) || exit;

/**
 * @return string[]|WP_Error Report lines.
 */
function ce_seed_import( $file, $overwrite = false ) {
	if ( ! function_exists( 'update_field' ) ) {
		return new WP_Error( 'acf', 'Secure Custom Fields / ACF PRO is not active.' );
	}
	$data = json_decode( (string) file_get_contents( $file ), true ); // phpcs:ignore
	if ( ! is_array( $data ) ) {
		return new WP_Error( 'seed', 'Seed file not found or invalid: ' . $file );
	}
	if ( function_exists( 'set_time_limit' ) ) {
		set_time_limit( 300 ); // phpcs:ignore
	}
	wp_defer_term_counting( true );
	$report = array();

	/* Taxonomies */
	$terms = array( 'ce_format' => array(), 'ce_discipline' => array() );
	foreach ( array( 'ce_format' => 'formats', 'ce_discipline' => 'disciplines' ) as $tax => $key ) {
		$schema = 'ce_format' === $tax ? ce_format_schema() : ce_discipline_schema();
		$n      = 0;
		foreach ( $data[ $key ] as $i => $t ) {
			$existing = get_term_by( 'slug', $t['slug'], $tax );
			if ( $existing && ! $overwrite ) {
				$terms[ $tax ][ $t['slug'] ] = $existing->term_id;
				continue;
			}
			if ( $existing ) {
				wp_update_term( $existing->term_id, $tax, array( 'name' => $t['title'] ) );
				$id = $existing->term_id;
			} else {
				$r = wp_insert_term( $t['title'], $tax, array( 'slug' => $t['slug'] ) );
				if ( is_wp_error( $r ) ) {
					continue;
				}
				$id = $r['term_id'];
			}
			$terms[ $tax ][ $t['slug'] ] = $id;
			if ( 'ce_format' === $tax ) {
				$t['order'] = $i + 1;
			}
			ce_seed_fields( $schema, $t, 'ce_format' === $tax ? 'format' : 'discipline', 'term_' . $id );
			++$n;
		}
		$report[] = "$n $key";
	}

	$resolve = function ( $what, $v, $spec ) use ( &$terms ) {
		switch ( $what ) {
			case 'term':
				return isset( $terms[ $spec['taxonomy'] ][ $v ] ) ? $terms[ $spec['taxonomy'] ][ $v ] : '';
			case 'post':
				$p = get_page_by_path( (string) $v, OBJECT, $spec['post_type'] );
				return $p ? $p->ID : '';
			case 'posts':
				$ids = array();
				foreach ( (array) $v as $slug ) {
					$p = get_page_by_path( (string) $slug, OBJECT, $spec['post_type'] );
					if ( $p ) {
						$ids[] = $p->ID;
					}
				}
				return $ids;
			default:
				return ''; // images are added by the editor
		}
	};

	/* Issues (contents are linked after the articles exist) */
	$n = 0;
	foreach ( $data['issues'] as $i => $issue ) {
		$id = ce_seed_post( 'ce_issue', $issue['id'], $issue['cardTitle'], array( 'menu_order' => $i ), $overwrite );
		if ( ! $id ) {
			continue;
		}
		$issue['number']   = $issue['id'];
		$issue['headline'] = $issue['title'];
		unset( $issue['contents'] );
		ce_seed_fields( ce_issue_schema(), $issue, 'issue', $id, $resolve );
		++$n;
	}
	$report[] = "$n issues";

	/* Articles */
	$n    = 0;
	$base = time() - DAY_IN_SECONDS;
	foreach ( $data['articles'] as $i => $a ) {
		$id = ce_seed_post(
			'ce_article',
			$a['slug'],
			$a['title'],
			array(
				'post_excerpt' => $a['excerpt'],
				'post_content' => isset( $a['html'] ) ? $a['html'] : '',
				'menu_order'   => $i,
				'post_date'    => gmdate( 'Y-m-d H:i:s', $base - $i * 60 ),
			),
			$overwrite
		);
		if ( ! $id ) {
			continue;
		}
		wp_set_object_terms( $id, isset( $terms['ce_discipline'][ $a['discipline'] ] ) ? array( $terms['ce_discipline'][ $a['discipline'] ] ) : array(), 'ce_discipline' );
		wp_set_object_terms( $id, isset( $terms['ce_format'][ $a['format'] ] ) ? array( $terms['ce_format'][ $a['format'] ] ) : array(), 'ce_format' );
		ce_seed_fields( ce_article_schema(), $a, 'article', $id, $resolve );
		++$n;
	}
	$report[] = "$n articles";

	/* Issue contents */
	foreach ( $data['issues'] as $issue ) {
		$p = get_page_by_path( $issue['id'], OBJECT, 'ce_issue' );
		if ( $p && ( $overwrite || ! get_field( 'contents', $p->ID, false ) ) ) {
			ce_seed_fields( array( 'contents' => ce_issue_schema()['contents'] ), array( 'contents' => $issue['contents'] ), 'issue', $p->ID, $resolve );
		}
	}

	/* Options pages */
	$options = ce_options_schema();
	foreach ( array( 'site', 'home', 'ads', 'pages', 'forms' ) as $page ) {
		if ( empty( $data['options'][ $page ] ) ) {
			continue;
		}
		if ( ! $overwrite && get_option( 'options_' . $page . '__' . array_key_first( $options[ $page ]['fields'] ) ) ) {
			continue; // already filled in by the editor
		}
		ce_seed_fields( $options[ $page ]['fields'], $data['options'][ $page ], 'opt_' . $page, 'option', $resolve );
		$report[] = $options[ $page ]['title'];
	}

	wp_defer_term_counting( false );
	ce_queue_revalidate( 'seed' );
	return $report;
}

/** Create or update a post by slug; returns the ID (0 if skipped). */
function ce_seed_post( $type, $slug, $title, array $extra, $overwrite ) {
	$existing = get_page_by_path( $slug, OBJECT, $type );
	if ( $existing && ! $overwrite ) {
		return 0;
	}
	$args = array_merge(
		array(
			'post_type'   => $type,
			'post_name'   => $slug,
			'post_title'  => $title,
			'post_status' => 'publish',
		),
		$extra
	);
	if ( $existing ) {
		$args['ID'] = $existing->ID;
		$id         = wp_update_post( $args, true );
	} else {
		$id = wp_insert_post( $args, true );
	}
	return is_wp_error( $id ) ? 0 : $id;
}

/** update_field() for every top-level schema field present in $values. */
function ce_seed_fields( array $schema, array $values, $prefix, $target, $resolve = null ) {
	$resolve = $resolve ? $resolve : function () { return ''; };
	foreach ( ce_schema_denormalize( $schema, $values, $prefix, $resolve ) as $key => $value ) {
		update_field( $key, $value, $target );
	}
}
