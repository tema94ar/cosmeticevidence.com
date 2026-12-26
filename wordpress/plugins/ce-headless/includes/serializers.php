<?php
/**
 * WordPress → JSON in the exact shapes of the Next.js types (lib/types.ts).
 *
 * @package CE_Headless
 */

defined( 'ABSPATH' ) || exit;

/** Resolver for relational / media fields (see ce_schema_normalize). */
function ce_resolve_value( $what, $v, array $spec ) {
	switch ( $what ) {
		case 'image':
			$id = is_array( $v ) ? ( isset( $v['ID'] ) ? $v['ID'] : 0 ) : (int) $v;
			$url = $id ? wp_get_attachment_image_url( $id, 'full' ) : '';
			return $url ? $url : '';
		case 'media':
			$id = is_array( $v ) ? ( isset( $v['ID'] ) ? $v['ID'] : 0 ) : (int) $v;
			return ce_media( $id );
		case 'posts':
			$ids = is_array( $v ) ? $v : ( $v ? array( $v ) : array() );
			$out = array();
			foreach ( $ids as $id ) {
				$p = get_post( is_object( $id ) ? $id->ID : (int) $id );
				if ( $p && 'publish' === $p->post_status ) {
					$out[] = ( isset( $spec['return'] ) && 'slug' === $spec['return'] ) ? $p->post_name : $p->ID;
				}
			}
			return $out;
		case 'post':
			$p = is_object( $v ) ? $v : ( $v ? get_post( (int) $v ) : null );
			return $p ? $p->ID : 0;
		case 'term':
			$t = is_object( $v ) ? $v : ( $v ? get_term( (int) $v ) : null );
			return ( $t && ! is_wp_error( $t ) ) ? $t->slug : '';
		case 'html':
			return wp_kses_post( (string) $v );
	}
	return null;
}

/** Attachment → { src, alt, width, height } or null. */
function ce_media( $id ) {
	if ( ! $id ) {
		return null;
	}
	$img = wp_get_attachment_image_src( $id, 'full' );
	if ( ! $img ) {
		return null;
	}
	return array(
		'src'    => $img[0],
		'alt'    => (string) get_post_meta( $id, '_wp_attachment_image_alt', true ),
		'width'  => (int) $img[1],
		'height' => (int) $img[2],
	);
}

function ce_normalize( array $schema, $values ) {
	return ce_schema_normalize( $schema, $values, 'ce_resolve_value' );
}

/** Seo with fallbacks; empty strings are left for Next.js to fill from the page title. */
function ce_seo( $values ) {
	$seo = ce_schema_normalize( array( 'seo' => ce_seo_schema() ), array( 'seo' => $values ), 'ce_resolve_value' );
	return $seo['seo'];
}

/* ---------------- Options ---------------- */

function ce_get_options( $page ) {
	$schema = ce_options_schema();
	if ( ! isset( $schema[ $page ] ) ) {
		return array();
	}
	$values = array();
	foreach ( $schema[ $page ]['fields'] as $name => $spec ) {
		$values[ $name ] = get_field( $page . '__' . $name, 'option' );
	}
	return ce_normalize( $schema[ $page ]['fields'], $values );
}

function ce_serialize_site() {
	return ce_get_options( 'site' );
}

function ce_serialize_home() {
	return ce_get_options( 'home' );
}

function ce_serialize_pages() {
	return ce_get_options( 'pages' );
}

/** Advertising spaces → Record<code, AdSlotData>. */
function ce_serialize_ads() {
	$o   = ce_get_options( 'ads' );
	$out = array();
	foreach ( isset( $o['slots'] ) ? $o['slots'] : array() as $slot ) {
		if ( '' === $slot['code'] ) {
			continue;
		}
		$ad = array(
			'code'    => $slot['code'],
			'width'   => (int) $slot['width'] ? (int) $slot['width'] : 970,
			'height'  => (int) $slot['height'] ? (int) $slot['height'] : 90,
			'title'   => $slot['title'],
			'caption' => $slot['caption'],
		);
		$c = isset( $slot['creative'] ) ? $slot['creative'] : null;
		if ( $c && ! empty( $c['image']['src'] ) ) {
			$ad['creative'] = array(
				'src'  => $c['image']['src'],
				'alt'  => '' !== $c['alt'] ? $c['alt'] : $c['image']['alt'],
				'href' => $c['href'],
			);
		}
		$out[ $slot['code'] ] = $ad;
	}
	return (object) $out;
}

/* ---------------- Taxonomies ---------------- */

function ce_term_fields( $term, array $schema ) {
	$values = array();
	foreach ( $schema as $name => $spec ) {
		$values[ $name ] = get_field( $name, $term );
	}
	return ce_normalize( $schema, $values );
}

function ce_serialize_disciplines() {
	$terms = get_terms( array( 'taxonomy' => 'ce_discipline', 'hide_empty' => false ) );
	$out   = array();
	foreach ( is_wp_error( $terms ) ? array() : $terms as $t ) {
		$f     = ce_term_fields( $t, ce_discipline_schema() );
		$out[] = array(
			'slug'    => $t->slug,
			'number'  => (int) $f['number'],
			'title'   => html_entity_decode( $t->name, ENT_QUOTES, 'UTF-8' ),
			'icon'    => '' !== $f['icon'] ? $f['icon'] : 'editorial-disciplines',
			'tagline' => $f['tagline'],
			'scope'   => '' !== $f['scope'] ? $f['scope'] : $t->description,
			'seo'     => $f['seo'],
		);
	}
	usort( $out, function ( $a, $b ) { return $a['number'] - $b['number']; } );
	return $out;
}

function ce_serialize_formats() {
	$terms = get_terms( array( 'taxonomy' => 'ce_format', 'hide_empty' => false ) );
	$out   = array();
	foreach ( is_wp_error( $terms ) ? array() : $terms as $t ) {
		$f     = ce_term_fields( $t, ce_format_schema() );
		$out[] = array(
			'slug'    => $t->slug,
			'title'   => html_entity_decode( $t->name, ENT_QUOTES, 'UTF-8' ),
			'icon'    => '' !== $f['icon'] ? $f['icon'] : 'issue-focus',
			'tagline' => $f['tagline'],
			'_order'  => (int) $f['order'],
		);
	}
	usort( $out, function ( $a, $b ) { return $a['_order'] - $b['_order']; } );
	return array_map( function ( $f ) { unset( $f['_order'] ); return $f; }, $out );
}

/* ---------------- Articles ---------------- */

function ce_first_term_slug( $post_id, $taxonomy ) {
	$terms = wp_get_post_terms( $post_id, $taxonomy );
	return ( ! is_wp_error( $terms ) && $terms ) ? $terms[0]->slug : '';
}

function ce_issue_number( $issue_id ) {
	if ( ! $issue_id ) {
		return '';
	}
	$n = (string) get_field( 'number', $issue_id );
	return '' !== $n ? $n : (string) get_post_field( 'post_name', $issue_id );
}

function ce_article_html( WP_Post $p ) {
	$content = $p->post_content;
	return has_blocks( $content ) ? do_blocks( $content ) : wpautop( $content );
}

function ce_serialize_article( WP_Post $p, $with_body = true ) {
	$values = array();
	foreach ( ce_article_schema() as $name => $spec ) {
		$values[ $name ] = get_field( $name, $p->ID );
	}
	$f   = ce_normalize( ce_article_schema(), $values );
	$out = array(
		'slug'       => $p->post_name,
		'discipline' => ce_first_term_slug( $p->ID, 'ce_discipline' ),
		'format'     => ce_first_term_slug( $p->ID, 'ce_format' ),
		'issue'      => ce_issue_number( $f['issue'] ),
		'title'      => html_entity_decode( get_the_title( $p ), ENT_QUOTES, 'UTF-8' ),
		'excerpt'    => trim( $p->post_excerpt ),
		'lead'       => $f['lead'],
		'readTime'   => '' !== $f['readTime'] ? $f['readTime'] : ce_read_time( $p->post_content ),
		'art'        => '' !== $f['art'] ? $f['art'] : 'lines',
		'date'       => get_post_time( 'c', true, $p ),
		'seo'        => $f['seo'],
	);
	$thumb = get_post_thumbnail_id( $p );
	if ( $thumb && ( $m = ce_media( $thumb ) ) ) {
		$out['image'] = $m;
	}
	if ( $with_body ) {
		$body = ce_html_to_blocks( ce_article_html( $p ) );
		if ( $body ) {
			$out['body'] = $body;
		}
	}
	if ( $f['references'] ) {
		$out['references'] = $f['references'];
	}
	return $out;
}

function ce_read_time( $content ) {
	$words = str_word_count( wp_strip_all_tags( (string) $content ) );
	return max( 1, (int) round( $words / 220 ) ) . ' min read';
}

function ce_query_articles( $args = array() ) {
	return get_posts(
		array_merge(
			array(
				'post_type'        => 'ce_article',
				'post_status'      => 'publish',
				'numberposts'      => -1,
				'orderby'          => array( 'menu_order' => 'ASC', 'date' => 'DESC' ),
				'suppress_filters' => false,
			),
			$args
		)
	);
}

/* ---------------- Issues ---------------- */

function ce_serialize_issue( WP_Post $p ) {
	$values = array();
	foreach ( ce_issue_schema() as $name => $spec ) {
		$values[ $name ] = get_field( $name, $p->ID );
	}
	$f = ce_normalize( ce_issue_schema(), $values );
	return array(
		'id'            => '' !== $f['number'] ? $f['number'] : $p->post_name,
		'year'          => $f['year'],
		'quarter'       => $f['quarter'],
		'cover'         => $f['cover'],
		'title'         => '' !== $f['headline'] ? $f['headline'] : html_entity_decode( get_the_title( $p ), ENT_QUOTES, 'UTF-8' ),
		'cardTitle'     => html_entity_decode( get_the_title( $p ), ENT_QUOTES, 'UTF-8' ),
		'caption'       => $f['caption'],
		'text'          => $f['text'],
		'facts'         => $f['facts'],
		'contents'      => $f['contents'],
		'contentsIntro' => $f['contentsIntro'],
		'statement'     => $f['statement'],
		'status'        => '' !== $f['status'] ? $f['status'] : 'Planned',
		'seo'           => $f['seo'],
	);
}

function ce_query_issues() {
	$posts  = get_posts(
		array(
			'post_type'   => 'ce_issue',
			'post_status' => 'publish',
			'numberposts' => -1,
		)
	);
	$issues = array_map( 'ce_serialize_issue', $posts );
	usort( $issues, function ( $a, $b ) { return strnatcmp( $a['id'], $b['id'] ); } );
	return $issues;
}

/* ---------------- Builder pages ---------------- */

/** Paths reserved by Next.js routes — builder pages with these URIs are not served. */
function ce_reserved_paths() {
	return array( 'issues', 'articles', 'topics', 'about', 'partners', 'api' );
}

function ce_builder_pages() {
	$front = (int) get_option( 'page_on_front' );
	$pages = get_posts(
		array(
			'post_type'   => 'page',
			'post_status' => 'publish',
			'numberposts' => -1,
			'exclude'     => $front ? array( $front ) : array(),
		)
	);
	$out = array();
	foreach ( $pages as $p ) {
		$uri   = get_page_uri( $p );
		$first = explode( '/', $uri )[0];
		if ( in_array( $first, ce_reserved_paths(), true ) ) {
			continue;
		}
		$out[] = array( 'path' => $uri, 'title' => html_entity_decode( get_the_title( $p ), ENT_QUOTES, 'UTF-8' ), 'modified' => get_post_modified_time( 'c', true, $p ) );
	}
	return $out;
}

function ce_serialize_builder_page( WP_Post $p ) {
	$values = array();
	foreach ( ce_builder_schema() as $name => $spec ) {
		$values[ $name ] = get_field( $name, $p->ID );
	}
	$f = ce_normalize( ce_builder_schema(), $values );
	return array(
		'path'     => get_page_uri( $p ),
		'title'    => html_entity_decode( get_the_title( $p ), ENT_QUOTES, 'UTF-8' ),
		'seo'      => $f['seo'],
		'sections' => $f['sections'],
	);
}
