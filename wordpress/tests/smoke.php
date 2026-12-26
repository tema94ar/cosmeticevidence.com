<?php
/**
 * End-to-end smoke test of the whole plugin on a minimal in-memory WordPress/ACF stub:
 *   activate → register fields → import starter content → call every REST route →
 *   compare with the approved Next.js content; submit forms.
 *   php wordpress/tests/smoke.php
 * (Not a replacement for a real WordPress — it catches wiring / shape errors offline.)
 */

define( 'ABSPATH', __DIR__ . '/' );
define( 'MINUTE_IN_SECONDS', 60 );
define( 'DAY_IN_SECONDS', 86400 );
define( 'OBJECT', 'OBJECT' );

/* ------------------------------------------------------------------ stub state */
$GLOBALS['hooks']   = array();
$GLOBALS['routes']  = array();
$GLOBALS['fields']  = array(); // key => field (all levels)
$GLOBALS['top']     = array(); // top-level field name => field (per location kind)
$GLOBALS['meta']    = array(); // target => [ field name => raw value (key-indexed) ]
$GLOBALS['posts']   = array();
$GLOBALS['terms']   = array();
$GLOBALS['objterm'] = array();
$GLOBALS['options'] = array();
$GLOBALS['mails']   = array();
$GLOBALS['next_id'] = 1;

class WP_Post {
	public $ID, $post_type, $post_name, $post_title, $post_status = 'publish', $post_excerpt = '', $post_content = '', $menu_order = 0, $post_date = '';
}
class WP_Term {
	public $term_id, $slug, $name, $taxonomy, $description = '';
}
class WP_Error {
	public $code, $message, $data;
	function __construct( $c = '', $m = '', $d = null ) { $this->code = $c; $this->message = $m; $this->data = $d; }
	function get_error_message() { return $this->message; }
}
class WP_REST_Response {
	public $data, $status, $headers = array();
	function __construct( $d = null, $s = 200 ) { $this->data = $d; $this->status = $s; }
	function header( $k, $v ) { $this->headers[ $k ] = $v; }
}
class WP_REST_Request implements ArrayAccess {
	public $params = array(), $json = null, $headers = array();
	function offsetExists( $o ): bool { return isset( $this->params[ $o ] ); }
	#[\ReturnTypeWillChange] function offsetGet( $o ) { return $this->params[ $o ] ?? null; }
	function offsetSet( $o, $v ): void { $this->params[ $o ] = $v; }
	function offsetUnset( $o ): void { unset( $this->params[ $o ] ); }
	function get_json_params() { return $this->json; }
	function get_body_params() { return array(); }
	function get_header( $h ) { return $this->headers[ $h ] ?? null; }
}

function add_action( $h, $cb, $p = 10, $a = 1 ) { $GLOBALS['hooks'][ $h ][] = array( $cb, $a ); }
function add_filter( $h, $cb, $p = 10, $a = 1 ) { add_action( $h, $cb, $p, $a ); }
function do_action( $h, ...$args ) { foreach ( $GLOBALS['hooks'][ $h ] ?? array() as $x ) { $x[0]( ...array_slice( $args, 0, $x[1] ) ); } }
function apply_filters( $h, $v ) { return $v; }
function plugin_dir_path( $f ) { return dirname( $f ) . '/'; }
function register_activation_hook( $f, $cb ) { $GLOBALS['activate'] = $cb; }
function register_post_type( $t, $a ) { $GLOBALS['types'][ $t ] = $a; }
function register_taxonomy( $t, $o, $a ) { $GLOBALS['taxes'][ $t ] = $a; }
function flush_rewrite_rules() {}
function register_rest_route( $ns, $route, $args ) { $GLOBALS['routes'][ $ns . $route ] = $args; }
function rest_ensure_response( $d ) { return $d instanceof WP_REST_Response ? $d : new WP_REST_Response( $d ); }
function is_wp_error( $x ) { return $x instanceof WP_Error; }
function __return_true() { return true; }
function __return_false() { return false; }
function wp_json_encode( $d ) { return json_encode( $d ); }
function sanitize_text_field( $s ) { return trim( strip_tags( (string) $s ) ); }
function sanitize_textarea_field( $s ) { return trim( strip_tags( (string) $s ) ); }
function sanitize_title( $s ) { return strtolower( preg_replace( '/[^a-z0-9]+/i', '-', $s ) ); }
function sanitize_key( $s ) { return strtolower( preg_replace( '/[^a-z0-9_\-]/i', '', $s ) ); }
function is_email( $e ) { return filter_var( $e, FILTER_VALIDATE_EMAIL ) ? $e : false; }
function wp_kses_post( $s ) { return $s; }
function wp_strip_all_tags( $s ) { return strip_tags( $s ); }
function wp_unslash( $s ) { return $s; }
function untrailingslashit( $s ) { return rtrim( $s, '/' ); }
function home_url( $p = '' ) { return 'https://cms.test' . $p; }
function get_option( $k, $d = false ) { return $GLOBALS['options'][ $k ] ?? ( 'admin_email' === $k ? 'admin@cms.test' : $d ); }
function update_option( $k, $v ) { $GLOBALS['options'][ $k ] = $v; }
function get_transient( $k ) { return $GLOBALS['options'][ "_t_$k" ] ?? false; }
function set_transient( $k, $v ) { $GLOBALS['options'][ "_t_$k" ] = $v; }
function wp_mail( $to, $subj, $body, $headers = array() ) { $GLOBALS['mails'][] = compact( 'to', 'subj', 'body', 'headers' ); return true; }
function wp_remote_post() { return array( 'response' => array( 'code' => 200 ) ); }
function wp_defer_term_counting() {}
function has_blocks( $c ) { return false !== strpos( (string) $c, '<!-- wp:' ); }
function do_blocks( $c ) { return $c; }
function wpautop( $c ) { return '<p>' . $c . '</p>'; }
function wp_get_attachment_image_url() { return ''; }
function wp_get_attachment_image_src() { return false; }
function get_post_meta() { return ''; }
function get_post_thumbnail_id() { return 0; }
function get_post_time( $f, $g, $p ) { return '2027-01-01T00:00:00+00:00'; }
function get_post_modified_time() { return '2027-01-01T00:00:00+00:00'; }
function get_the_title( $p ) { return $p->post_title; }
function get_page_uri( $p ) { return $p->post_name; }
function get_post_type( $id ) { return $GLOBALS['posts'][ $id ]->post_type ?? false; }
function get_post_field( $f, $id ) { return $GLOBALS['posts'][ $id ]->$f ?? ''; }
function get_post( $id ) { return $GLOBALS['posts'][ (int) $id ] ?? null; }
function wp_is_post_revision() { return false; }
function wp_is_post_autosave() { return false; }

function wp_insert_post( $a, $err = false ) {
	$p = new WP_Post();
	$p->ID = $GLOBALS['next_id']++;
	foreach ( $a as $k => $v ) {
		if ( property_exists( $p, $k ) ) { $p->$k = $v; }
	}
	$GLOBALS['posts'][ $p->ID ] = $p;
	foreach ( $a['meta_input'] ?? array() as $k => $v ) { $GLOBALS['meta'][ $p->ID ][ $k ] = $v; }
	do_action( 'save_post', $p->ID, $p );
	return $p->ID;
}
function wp_update_post( $a ) {
	$p = $GLOBALS['posts'][ $a['ID'] ];
	foreach ( $a as $k => $v ) { if ( property_exists( $p, $k ) ) { $p->$k = $v; } }
	return $p->ID;
}
function get_page_by_path( $slug, $o = OBJECT, $type = 'page' ) {
	foreach ( $GLOBALS['posts'] as $p ) { if ( $p->post_type === $type && $p->post_name === $slug ) { return $p; } }
	return null;
}
function get_posts( $a ) {
	$out = array_values( array_filter( $GLOBALS['posts'], function ( $p ) use ( $a ) {
		return $p->post_type === $a['post_type'] && $p->post_status === ( $a['post_status'] ?? 'publish' ) && ( empty( $a['name'] ) || $p->post_name === $a['name'] );
	} ) );
	usort( $out, function ( $x, $y ) { return $x->menu_order - $y->menu_order; } );
	return $out;
}
function wp_insert_term( $name, $tax, $a ) {
	$t = new WP_Term(); $t->term_id = $GLOBALS['next_id']++; $t->name = $name; $t->slug = $a['slug']; $t->taxonomy = $tax;
	$GLOBALS['terms'][ $t->term_id ] = $t;
	return array( 'term_id' => $t->term_id );
}
function wp_update_term() {}
function get_term_by( $f, $v, $tax ) { foreach ( $GLOBALS['terms'] as $t ) { if ( $t->taxonomy === $tax && $t->slug === $v ) { return $t; } } return false; }
function get_term( $id ) { return $GLOBALS['terms'][ $id ] ?? null; }
function get_terms( $a ) { return array_values( array_filter( $GLOBALS['terms'], function ( $t ) use ( $a ) { return $t->taxonomy === $a['taxonomy']; } ) ); }
function wp_set_object_terms( $id, $terms, $tax ) { $GLOBALS['objterm'][ $id ][ $tax ] = $terms; }
function wp_get_post_terms( $id, $tax ) { return array_map( 'get_term', $GLOBALS['objterm'][ $id ][ $tax ] ?? array() ); }

/* ACF stub: stores raw key-indexed values, returns name-indexed formatted values. */
function acf_add_options_page( $a ) { $GLOBALS['optpages'][] = $a; }
function acf_add_options_sub_page( $a ) { $GLOBALS['optpages'][] = $a; }
function acf_add_local_field_group( $g ) {
	$walk = function ( $fields ) use ( &$walk ) {
		foreach ( $fields as $f ) {
			if ( isset( $GLOBALS['fields'][ $f['key'] ] ) ) { throw new RuntimeException( 'Duplicate key ' . $f['key'] ); }
			$GLOBALS['fields'][ $f['key'] ] = $f;
			if ( ! empty( $f['sub_fields'] ) ) { $walk( $f['sub_fields'] ); }
			foreach ( $f['layouts'] ?? array() as $l ) { $walk( $l['sub_fields'] ); }
		}
	};
	$walk( $g['fields'] );
	foreach ( $g['fields'] as $f ) { if ( '' !== $f['name'] ) { $GLOBALS['toplevel_keys'][ $f['key'] ] = $f; } }
}
function ce_target( $t ) {
	if ( 'option' === $t || 'options' === $t ) { return 'option'; }
	if ( $t instanceof WP_Term ) { return 'term_' . $t->term_id; }
	return (string) $t;
}
function update_field( $key, $value, $target ) {
	$f = $GLOBALS['toplevel_keys'][ $key ] ?? null;
	if ( ! $f ) { throw new RuntimeException( "update_field: unknown top-level key $key" ); }
	$GLOBALS['meta'][ ce_target( $target ) ][ $f['name'] ] = array( $f, $value );
	return true;
}
function get_field( $name, $target, $format = true ) {
	$x = $GLOBALS['meta'][ ce_target( $target ) ][ $name ] ?? null;
	return $x ? acf_read_value( $x[0], $x[1] ) : null;
}
function acf_read( array $fields, $values ) {
	$by = array(); foreach ( $fields as $f ) { $by[ $f['key'] ] = $f; }
	$out = array();
	foreach ( (array) $values as $k => $v ) { $out[ $by[ $k ]['name'] ] = acf_read_value( $by[ $k ], $v ); }
	return $out;
}
function acf_read_value( $f, $v ) {
	switch ( $f['type'] ) {
		case 'group': return acf_read( $f['sub_fields'], $v );
		case 'repeater': return array_map( function ( $r ) use ( $f ) { return acf_read( $f['sub_fields'], $r ); }, (array) $v );
		case 'flexible_content':
			return array_map( function ( $r ) use ( $f ) {
				foreach ( $f['layouts'] as $l ) { if ( $l['name'] === $r['acf_fc_layout'] ) { $n = $r['acf_fc_layout']; unset( $r['acf_fc_layout'] ); return array( 'acf_fc_layout' => $n ) + acf_read( $l['sub_fields'], $r ); } }
			}, (array) $v );
		default: return $v;
	}
}

/* ------------------------------------------------------------------ run */
$fails = 0; $checks = 0;
function ok( $c, $m ) { global $fails, $checks; ++$checks; if ( ! $c ) { ++$fails; echo "  ✗ $m\n"; } }
function diff( $exp, $got, $path, &$errors ) {
	if ( is_array( $exp ) ) {
		if ( ! is_array( $got ) ) { $errors[] = "$path: expected array, got " . json_encode( $got ); return; }
		foreach ( $exp as $k => $v ) {
			if ( null === $v ) { continue; }
			if ( ! array_key_exists( $k, $got ) ) { $errors[] = "$path.$k missing"; continue; }
			diff( $v, $got[ $k ], "$path.$k", $errors );
		}
		return;
	}
	if ( $exp !== $got ) { $errors[] = "$path: expected " . json_encode( $exp ) . ' got ' . json_encode( $got ); }
}
function expect( $label, $exp, $got ) {
	$e = array(); diff( json_decode( json_encode( $exp ), true ), json_decode( json_encode( $got ), true ), $label, $e );
	foreach ( array_slice( $e, 0, 8 ) as $x ) { ok( false, $x ); }
	ok( true, '' );
}
function rest( $route, $params = array(), $json = null, $headers = array() ) {
	foreach ( $GLOBALS['routes'] as $pattern => $def ) {
		$re = '#^' . preg_replace( '#\(\?P<(\w+)>([^)]+)\)#', '(?P<$1>$2)', $pattern ) . '$#';
		if ( preg_match( $re, $route, $m ) && ( null === $json ) === ( 'GET' === $def['methods'] ) ) {
			$r = new WP_REST_Request();
			$r->params = array_merge( array_filter( $m, 'is_string', ARRAY_FILTER_USE_KEY ), $params );
			$r->json = $json; $r->headers = $headers;
			$res = $def['callback']( $r );
			return $res instanceof WP_REST_Response ? array( $res->status, json_decode( json_encode( $res->data ), true ) ) : array( $res->data['status'] ?? 500, $res->message );
		}
	}
	throw new RuntimeException( "No route $route" );
}

$plugin = dirname( __DIR__ ) . '/plugins/ce-headless/';
require $plugin . 'ce-headless.php';
$seed   = json_decode( file_get_contents( $plugin . 'data/seed.json' ), true );
$bodies = json_decode( file_get_contents( __DIR__ . '/fixtures/bodies.json' ), true );

echo "activate + init\n";
( $GLOBALS['activate'] )();
do_action( 'acf/init' );
do_action( 'rest_api_init' );
ok( isset( $GLOBALS['types']['ce_article'], $GLOBALS['taxes']['ce_discipline'] ), 'types registered' );
echo '   ' . count( $GLOBALS['fields'] ) . ' ACF fields, ' . count( $GLOBALS['routes'] ) . " REST routes\n";

echo "seed import\n";
$report = ce_seed_import( $plugin . 'data/seed.json' );
ok( is_array( $report ), 'seed ok' );
echo '   ' . implode( ', ', $report ) . "\n";
$again = ce_seed_import( $plugin . 'data/seed.json' );
ok( count( get_posts( array( 'post_type' => 'ce_article' ) ) ) === 20, 'idempotent (still 20 articles)' );

echo "REST read\n";
list( $s, $site ) = rest( 'ce/v1/site' );
expect( 'site', $seed['options']['site'], $site );
list( $s, $home ) = rest( 'ce/v1/home' );
expect( 'home', $seed['options']['home'], $home );
list( $s, $pages ) = rest( 'ce/v1/pages' );
expect( 'pages', $seed['options']['pages'], $pages );
list( $s, $ads ) = rest( 'ce/v1/ads' );
foreach ( $seed['options']['ads']['slots'] as $slot ) { expect( "ads.{$slot['code']}", $slot, $ads[ $slot['code'] ] ?? null ); }
list( $s, $disc ) = rest( 'ce/v1/disciplines' );
expect( 'disciplines', $seed['disciplines'], $disc );
list( $s, $fmts ) = rest( 'ce/v1/formats' );
expect( 'formats', $seed['formats'], $fmts );
list( $s, $issues ) = rest( 'ce/v1/issues' );
expect( 'issues', $seed['issues'], $issues );
list( $s, $one ) = rest( 'ce/v1/issues/02' );
ok( 200 === $s && '02' === $one['id'], 'issues/02' );
list( $s, $arts ) = rest( 'ce/v1/articles' );
$exp = array_map( function ( $a ) use ( $bodies ) { unset( $a['html'] ); $a['body'] = $bodies[ $a['slug'] ] ?? null; return $a; }, $seed['articles'] );
expect( 'articles', $exp, $arts );
foreach ( $arts as $a ) { if ( empty( $bodies[ $a['slug'] ] ) ) { ok( ! isset( $a['body'] ), "{$a['slug']} has no body" ); } }
list( $s, $a1 ) = rest( 'ce/v1/articles/preservative-efficacy' );
ok( 200 === $s && 'microbiology-preservation' === $a1['discipline'] && '02' === $a1['issue'], 'single article' );
list( $s ) = rest( 'ce/v1/articles/nope' );
ok( 404 === $s, 'unknown article 404' );

echo "builder pages\n";
$pid = wp_insert_post( array( 'post_type' => 'page', 'post_name' => 'privacy-policy', 'post_title' => 'Privacy policy', 'post_status' => 'publish' ) );
foreach ( ce_schema_denormalize( ce_builder_schema(), array( 'seo' => array( 'title' => 'Privacy', 'description' => '' ), 'sections' => array( array( 'layout' => 'richtext', 'content' => '<h2>Data</h2><p>x</p>' ), array( 'layout' => 'ad', 'code' => 'HP-03' ) ) ), 'builder', function () { return ''; } ) as $k => $v ) {
	update_field( $k, $v, $pid );
}
wp_insert_post( array( 'post_type' => 'page', 'post_name' => 'about', 'post_title' => 'Clash', 'post_status' => 'publish' ) );
list( $s, $list ) = rest( 'ce/v1/builder-pages' );
ok( array( 'privacy-policy' ) === array_column( $list, 'path' ), 'builder list excludes reserved paths: ' . json_encode( $list ) );
list( $s, $bp ) = rest( 'ce/v1/builder-page', array( 'path' => 'privacy-policy' ) );
ok( 200 === $s && 'richtext' === $bp['sections'][0]['layout'] && 'HP-03' === $bp['sections'][1]['code'], 'builder page: ' . json_encode( $bp ) );
list( $s ) = rest( 'ce/v1/builder-page', array( 'path' => 'about' ) );
ok( 404 === $s, 'reserved path 404' );

echo "forms\n";
list( $s, $r ) = rest( 'ce/v1/forms/enquiry', array(), array( 'name' => '', 'email' => 'bad', 'organisation' => 'Lab', 'interest' => 'Topic Advertising' ) );
ok( 422 === $s && isset( $r['errors']['name'], $r['errors']['email'], $r['errors']['discipline'] ), 'validation: ' . json_encode( $r ) );
list( $s, $r ) = rest( 'ce/v1/forms/enquiry', array(), array( 'name' => 'Anna', 'email' => 'anna@lab.eu', 'organisation' => 'Lab', 'interest' => 'Topic Advertising', 'discipline' => 'Methods & Validation', 'message' => 'Hi' ) );
ok( 200 === $s && true === $r['ok'], 'enquiry accepted' );
ok( 1 === count( $GLOBALS['mails'] ) && array( 'admin@cms.test' ) === $GLOBALS['mails'][0]['to'], 'notification email to admin (no recipients set)' );
ok( in_array( 'Reply-To: Anna — Lab <anna@lab.eu>', $GLOBALS['mails'][0]['headers'], true ), 'reply-to sender' );
ok( 1 === count( get_posts( array( 'post_type' => 'ce_submission', 'post_status' => 'private' ) ) ), 'submission stored' );
list( $s, $r ) = rest( 'ce/v1/forms/newsletter', array(), array( 'email' => 'x@y.eu', 'company' => 'bot' ) );
ok( 200 === $s && 1 === count( $GLOBALS['mails'] ), 'honeypot: silent success, nothing sent' );
for ( $i = 0; $i < 6; $i++ ) { list( $s ) = rest( 'ce/v1/forms/newsletter', array(), array( 'email' => "n$i@y.eu" ) ); }
ok( 429 === $s, 'rate limit after 5' );
list( $s ) = rest( 'ce/v1/forms/unknown', array(), array() );
ok( 404 === $s, 'unknown form 404' );

// Optional: dump REST responses (used to render the Next.js views from WordPress data).
if ( getenv( 'CE_DUMP_REST' ) ) {
	$dir = getenv( 'CE_DUMP_REST' );
	@mkdir( $dir, 0777, true );
	foreach ( array( 'site', 'home', 'pages', 'ads', 'disciplines', 'formats', 'issues', 'articles', 'builder-pages' ) as $r ) {
		file_put_contents( "$dir/$r.json", json_encode( rest( "ce/v1/$r" )[1] ) );
	}
	foreach ( $arts as $a ) {
		file_put_contents( "$dir/articles__{$a['slug']}.json", json_encode( rest( "ce/v1/articles/{$a['slug']}" )[1] ) );
	}
}

echo "revalidate\n";
ok( ! empty( $GLOBALS['hooks']['shutdown'] ), 'revalidation queued on save' );

echo $fails ? "\nFAILED: $fails of $checks checks\n" : "\nOK: $checks checks passed\n";
exit( $fails ? 1 : 0 );
