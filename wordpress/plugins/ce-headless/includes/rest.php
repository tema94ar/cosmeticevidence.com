<?php
/**
 * Read API for Next.js: /wp-json/ce/v1/*
 * Responses are in the exact shapes of lib/types.ts.
 *
 * @package CE_Headless
 */

defined( 'ABSPATH' ) || exit;

add_action( 'rest_api_init', 'ce_register_rest_routes' );

function ce_rest_response( $data ) {
	$res = rest_ensure_response( $data );
	$res->header( 'Cache-Control', 'no-store' ); // Next.js caches; WP always answers fresh
	return $res;
}

function ce_register_rest_routes() {
	$ns     = 'ce/v1';
	$public = '__return_true';

	$routes = array(
		'/site'        => function () { return ce_serialize_site(); },
		'/home'        => function () { return ce_serialize_home(); },
		'/ads'         => function () { return ce_serialize_ads(); },
		'/pages'       => function () { return ce_serialize_pages(); },
		'/disciplines' => function () { return ce_serialize_disciplines(); },
		'/formats'     => function () { return ce_serialize_formats(); },
		'/issues'      => function () { return ce_query_issues(); },
		'/articles'    => function () {
			return array_map( function ( $p ) { return ce_serialize_article( $p, true ); }, ce_query_articles() );
		},
		'/builder-pages' => function () { return ce_builder_pages(); },
	);
	foreach ( $routes as $route => $cb ) {
		register_rest_route(
			$ns,
			$route,
			array(
				'methods'             => 'GET',
				'permission_callback' => $public,
				'callback'            => function () use ( $cb ) { return ce_rest_response( $cb() ); },
			)
		);
	}

	register_rest_route(
		$ns,
		'/articles/(?P<slug>[a-z0-9-]+)',
		array(
			'methods'             => 'GET',
			'permission_callback' => $public,
			'callback'            => function ( WP_REST_Request $r ) {
				$posts = ce_query_articles( array( 'name' => $r['slug'], 'numberposts' => 1 ) );
				if ( ! $posts ) {
					return new WP_Error( 'not_found', 'Article not found', array( 'status' => 404 ) );
				}
				return ce_rest_response( ce_serialize_article( $posts[0] ) );
			},
		)
	);

	register_rest_route(
		$ns,
		'/issues/(?P<id>[A-Za-z0-9-]+)',
		array(
			'methods'             => 'GET',
			'permission_callback' => $public,
			'callback'            => function ( WP_REST_Request $r ) {
				foreach ( ce_query_issues() as $issue ) {
					if ( $issue['id'] === $r['id'] ) {
						return ce_rest_response( $issue );
					}
				}
				return new WP_Error( 'not_found', 'Issue not found', array( 'status' => 404 ) );
			},
		)
	);

	register_rest_route(
		$ns,
		'/builder-page',
		array(
			'methods'             => 'GET',
			'permission_callback' => $public,
			'args'                => array( 'path' => array( 'required' => true, 'type' => 'string' ) ),
			'callback'            => function ( WP_REST_Request $r ) {
				$path = trim( sanitize_text_field( $r['path'] ), '/' );
				$page = '' === $path ? null : get_page_by_path( $path );
				if ( ! $page || 'publish' !== $page->post_status || in_array( explode( '/', $path )[0], ce_reserved_paths(), true ) ) {
					return new WP_Error( 'not_found', 'Page not found', array( 'status' => 404 ) );
				}
				return ce_rest_response( ce_serialize_builder_page( $page ) );
			},
		)
	);

	register_rest_route(
		$ns,
		'/forms/(?P<form>[a-z-]+)',
		array(
			'methods'             => 'POST',
			'permission_callback' => $public,
			'callback'            => 'ce_handle_form',
		)
	);
}
