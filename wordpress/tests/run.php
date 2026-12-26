<?php
/**
 * Offline tests for the pure parts of the plugin (no WordPress needed):
 *   php wordpress/tests/run.php
 *
 * 1. Round-trip: starter content (exported from the approved Next.js markup) →
 *    ACF values → simulated ACF read → REST JSON must equal the original.
 *    This proves the field schema covers every key of lib/types.ts.
 * 2. Article body: Gutenberg HTML → blocks must equal the original blocks.
 * 3. ACF definitions: unique keys, valid types.
 */

define( 'CE_HEADLESS_TESTING', true );
$plugin = dirname( __DIR__ ) . '/plugins/ce-headless/';
require $plugin . 'includes/schema.php';
require $plugin . 'includes/content-schema.php';
require $plugin . 'includes/blocks.php';

$seed   = json_decode( file_get_contents( $plugin . 'data/seed.json' ), true );
$icons  = json_decode( file_get_contents( $plugin . 'data/icons.json' ), true );
$bodies = json_decode( file_get_contents( __DIR__ . '/fixtures/bodies.json' ), true );
$ctx    = array( 'icons' => $icons );
$fails  = 0;
$checks = 0;

function ok( $cond, $msg ) {
	global $fails, $checks;
	++$checks;
	if ( ! $cond ) {
		++$fails;
		echo "  ✗ $msg\n";
	}
}

/** ACF stores by key; get_field() returns by name. Simulate that read. */
function acf_read( array $acf_fields, $values ) {
	$by_key = array();
	foreach ( $acf_fields as $f ) {
		$by_key[ $f['key'] ] = $f;
	}
	$out = array();
	foreach ( (array) $values as $key => $v ) {
		if ( ! isset( $by_key[ $key ] ) ) {
			throw new RuntimeException( "Unknown field key $key" );
		}
		$f                  = $by_key[ $key ];
		$out[ $f['name'] ] = acf_read_value( $f, $v );
	}
	return $out;
}

function acf_read_value( array $f, $v ) {
	switch ( $f['type'] ) {
		case 'group':
			return acf_read( $f['sub_fields'], $v );
		case 'repeater':
			return array_map( function ( $row ) use ( $f ) { return acf_read( $f['sub_fields'], $row ); }, (array) $v );
		case 'flexible_content':
			$rows = array();
			foreach ( (array) $v as $row ) {
				$layout = null;
				foreach ( $f['layouts'] as $l ) {
					if ( $l['name'] === $row['acf_fc_layout'] ) {
						$layout = $l;
					}
				}
				$name = $row['acf_fc_layout'];
				unset( $row['acf_fc_layout'] );
				$rows[] = array( 'acf_fc_layout' => $name ) + acf_read( $layout['sub_fields'], $row );
			}
			return $rows;
		case 'select':
			if ( '' !== $v && null !== $v && ! isset( $f['choices'][ $v ] ) ) {
				throw new RuntimeException( "Value '$v' is not a choice of {$f['name']}" );
			}
			return $v;
		default:
			return $v;
	}
}

/* Fake ids for relations: slug <-> 1000+n */
$slugs   = array_merge( array_column( $seed['articles'], 'slug' ), array_column( $seed['issues'], 'id' ), array_column( $seed['disciplines'], 'slug' ), array_column( $seed['formats'], 'slug' ) );
$to_id   = function ( $s ) use ( $slugs ) { $i = array_search( $s, $slugs, true ); return false === $i ? 0 : 1000 + $i; };
$to_slug = function ( $id ) use ( $slugs ) { return isset( $slugs[ $id - 1000 ] ) ? $slugs[ $id - 1000 ] : ''; };
$deresolve = function ( $what, $v ) use ( $to_id ) {
	if ( 'posts' === $what ) {
		return array_map( $to_id, (array) $v );
	}
	return in_array( $what, array( 'post', 'term' ), true ) ? $to_id( $v ) : '';
};
$resolve = function ( $what, $v ) use ( $to_slug ) {
	switch ( $what ) {
		case 'posts':
			return array_map( $to_slug, (array) $v );
		case 'post':
		case 'term':
			return $to_slug( (int) $v );
		case 'media':
			return null;
		default:
			return '';
	}
};

/** Compare expected (original JSON) with got (normalized). Reports missing / different values. */
function diff( $exp, $got, $path, array &$errors ) {
	if ( is_array( $exp ) ) {
		if ( ! is_array( $got ) ) {
			$errors[] = "$path: expected array, got " . json_encode( $got );
			return;
		}
		foreach ( $exp as $k => $v ) {
			if ( null === $v ) {
				continue;
			}
			if ( ! array_key_exists( $k, $got ) ) {
				$errors[] = "$path.$k: missing in WP output";
				continue;
			}
			diff( $v, $got[ $k ], "$path.$k", $errors );
		}
		return;
	}
	if ( $exp !== $got ) {
		$errors[] = "$path: expected " . json_encode( $exp ) . ', got ' . json_encode( $got );
	}
}

function roundtrip( $label, array $schema, array $data, $prefix, array $expect_subset ) {
	global $ctx, $deresolve, $resolve;
	$acf    = ce_schema_to_acf( $schema, $prefix, $ctx );
	$stored = ce_schema_denormalize( $schema, $data, $prefix, $deresolve );
	$read   = acf_read( $acf, $stored );
	$json   = json_decode( json_encode( ce_schema_normalize( $schema, $read, $resolve ) ), true );
	$errors = array();
	diff( json_decode( json_encode( $expect_subset ), true ), $json, $label, $errors );
	foreach ( $errors as $e ) {
		ok( false, $e );
	}
	ok( true, '' );
	return $json;
}

echo "1. Content round-trip (seed → ACF → REST JSON)\n";
foreach ( ce_options_schema() as $page => $def ) {
	if ( isset( $seed['options'][ $page ] ) ) {
		roundtrip( "options.$page", $def['fields'], $seed['options'][ $page ], 'opt_' . $page, $seed['options'][ $page ] );
	}
}
foreach ( $seed['disciplines'] as $d ) {
	$sub = array_intersect_key( $d, ce_discipline_schema() );
	roundtrip( "discipline.{$d['slug']}", ce_discipline_schema(), $d, 'discipline', $sub );
}
foreach ( $seed['formats'] as $i => $f ) {
	$f['order'] = $i + 1;
	roundtrip( "format.{$f['slug']}", ce_format_schema(), $f, 'format', array_intersect_key( $f, ce_format_schema() ) );
}
foreach ( $seed['issues'] as $issue ) {
	$in             = $issue;
	$in['number']   = $issue['id'];
	$in['headline'] = $issue['title'];
	$json           = roundtrip( "issue.{$issue['id']}", ce_issue_schema(), $in, 'issue', array_intersect_key( $in, ce_issue_schema() ) );
	// keys the serializer builds outside ACF: id, title, cardTitle
	$covered = array_merge( array_keys( ce_issue_schema() ), array( 'id', 'title', 'cardTitle' ) );
	foreach ( array_keys( $issue ) as $k ) {
		ok( in_array( $k, $covered, true ), "issue.$k is not produced by the WP serializer" );
	}
}
foreach ( $seed['articles'] as $a ) {
	roundtrip( "article.{$a['slug']}", ce_article_schema(), $a, 'article', array_intersect_key( $a, ce_article_schema() ) );
	$covered = array_merge( array_keys( ce_article_schema() ), array( 'slug', 'title', 'excerpt', 'html', 'body', 'image' ) );
	foreach ( array_keys( $a ) as $k ) {
		ok( in_array( $k, $covered, true ), "article.$k is not produced by the WP serializer" );
	}
}

echo "2. Article body: editor HTML → blocks\n";
foreach ( $seed['articles'] as $a ) {
	if ( empty( $bodies[ $a['slug'] ] ) ) {
		ok( array() === ce_html_to_blocks( $a['html'] ), "{$a['slug']}: empty body expected" );
		continue;
	}
	$got = ce_html_to_blocks( $a['html'] );
	ok( $got === $bodies[ $a['slug'] ], "{$a['slug']}: blocks differ\n" . json_encode( array_slice( $got, 0, 3 ) ) );
}
$sample = '<!-- wp:heading --><h2>Méthodes &amp; résultats</h2><!-- /wp:heading --><h2>Méthodes &amp; résultats</h2>'
	. '<ul><li>One <strong>bold</strong></li><li>Two</li></ul><figure class="wp-block-image"><img src="https://x/y.jpg" alt="A" width="800" height="400"/><figcaption>Cap</figcaption></figure>'
	. '<blockquote class="wp-block-quote"><p>Quote</p><cite>Author</cite></blockquote><h3>Sub</h3><p></p>';
$b = ce_html_to_blocks( $sample );
ok( 'methodes-resultats' === $b[0]['id'] && 'methodes-resultats-2' === $b[1]['id'], 'h2 ids slugified and unique: ' . json_encode( array( $b[0], $b[1] ) ) );
ok( array( 'type' => 'list', 'ordered' => false, 'items' => array( 'One bold', 'Two' ) ) === $b[2], 'list: ' . json_encode( $b[2] ) );
ok( 'image' === $b[3]['type'] && 'Cap' === $b[3]['caption'] && 800 === $b[3]['width'], 'figure: ' . json_encode( $b[3] ) );
ok( array( 'type' => 'quote', 'text' => 'Quote' ) === $b[4], 'quote without cite: ' . json_encode( $b[4] ) );
ok( array( 'type' => 'h3', 'text' => 'Sub' ) === $b[5] && 6 === count( $b ), 'h3, empty p skipped' );

echo "3. ACF definitions\n";
$keys = array();
$walk = function ( array $fields ) use ( &$walk, &$keys ) {
	foreach ( $fields as $f ) {
		ok( ! isset( $keys[ $f['key'] ] ), "duplicate key {$f['key']}" );
		$keys[ $f['key'] ] = true;
		ok( 0 === strpos( $f['key'], 'field_' ) && strlen( $f['key'] ) <= 64, "bad key {$f['key']}" );
		if ( ! empty( $f['sub_fields'] ) ) {
			$walk( $f['sub_fields'] );
		}
		if ( ! empty( $f['layouts'] ) ) {
			foreach ( $f['layouts'] as $l ) {
				$walk( $l['sub_fields'] );
			}
		}
	}
};
foreach ( ce_options_schema() as $page => $def ) {
	$walk( ce_schema_to_acf( $def['fields'], 'opt_' . $page, $ctx ) );
}
$walk( ce_schema_to_acf( ce_article_schema(), 'article', $ctx ) );
$walk( ce_schema_to_acf( ce_issue_schema(), 'issue', $ctx ) );
$walk( ce_schema_to_acf( ce_discipline_schema(), 'discipline', $ctx ) );
$walk( ce_schema_to_acf( ce_format_schema(), 'format', $ctx ) );
$walk( ce_schema_to_acf( ce_builder_schema(), 'builder', $ctx ) );
echo '   ' . count( $keys ) . " field keys\n";

// Builder page round-trip with every layout.
$page = array(
	'seo'      => array( 'title' => 'Privacy', 'description' => 'D' ),
	'sections' => array(
		array( 'layout' => 'hero', 'eyebrow' => 'Legal', 'title' => 'Privacy *policy*', 'intro' => array( 'a', 'b' ), 'tone' => 'light' ),
		array( 'layout' => 'text', 'eyebrow' => 'E', 'title' => 'T', 'text' => array( 'p1' ), 'arrangement' => 'split', 'link' => array( 'label' => 'L', 'href' => '/about' ) ),
		array( 'layout' => 'richtext', 'content' => '<p>x</p>' ),
		array( 'layout' => 'cards', 'eyebrow' => 'E', 'title' => 'T', 'items' => array( array( 'icon' => 'globe', 'title' => 'C' ) ) ),
		array( 'layout' => 'cta', 'eyebrow' => 'E', 'title' => 'T', 'primary' => array( 'label' => 'Go', 'href' => '/partners' ) ),
		array( 'layout' => 'articles', 'eyebrow' => 'E', 'title' => 'T', 'articleSlugs' => array( 'preservative-efficacy' ) ),
		array( 'layout' => 'ad', 'code' => 'HP-03' ),
		array( 'layout' => 'newsletter', 'show' => true ),
	),
);
$resolve_html = function ( $what, $v ) use ( $resolve ) { return 'html' === $what ? $v : $resolve( $what, $v ); };
$acf    = ce_schema_to_acf( ce_builder_schema(), 'builder', $ctx );
$stored = ce_schema_denormalize( ce_builder_schema(), $page, 'builder', $deresolve );
$json   = json_decode( json_encode( ce_schema_normalize( ce_builder_schema(), acf_read( $acf, $stored ), $resolve_html ) ), true );
$errors = array();
diff( $page, $json, 'builder', $errors );
foreach ( $errors as $e ) {
	ok( false, $e );
}

echo $fails ? "\nFAILED: $fails of $checks checks\n" : "\nOK: $checks checks passed\n";
exit( $fails ? 1 : 0 );
