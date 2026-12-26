<?php
/**
 * Field schema DSL — one description per content shape, used three ways:
 *   1. ce_schema_to_acf()        → ACF / SCF field definitions (admin UI)
 *   2. ce_schema_normalize()     → JSON for Next.js, exactly in the shapes of lib/types.ts
 *   3. ce_schema_denormalize()   → values for update_field() (starter-content import)
 *
 * Pure PHP (no WordPress calls) so it can be unit-tested: see wordpress/tests/run.php.
 *
 * Field spec: either a type string ('text') or an array:
 *   [ 'type' => 'group'|'repeater'|'flex'|..., 'label' => '...', 'fields' => [...],
 *     'optional' => bool, 'instructions' => '...', 'choices' => [...], 'layouts' => [...] ]
 *
 * Types:
 *   text, textarea, rich (text with *accent* support), number, bool, color, url,
 *   lines   (textarea, one item per line → string[]),
 *   link    ({ label, href }),
 *   image   (attachment → URL string),
 *   media   (attachment → { src, alt }),
 *   icon    (select from the client icon library),
 *   select  (choices),
 *   html    (WYSIWYG → sanitised HTML),
 *   group, repeater, dict (repeater key/value → object),
 *   posts   (relationship → ids, resolved by a callback: slugs / ids),
 *   flex    (flexible content; 'layouts' => [ name => [ 'label' => ..., 'fields' => [...] ] ]).
 *
 * @package CE_Headless
 */

defined( 'CE_HEADLESS_TESTING' ) || defined( 'ABSPATH' ) || exit;

/** Normalise a spec: string → [ 'type' => string ]. */
function ce_spec( $spec ) {
	return is_string( $spec ) ? array( 'type' => $spec ) : $spec;
}

/** camelCase / snake_case → "Sentence case" label. */
function ce_label_from_name( $name ) {
	$s = preg_replace( '/([a-z0-9])([A-Z])/', '$1 $2', $name );
	$s = str_replace( array( '_', '-' ), ' ', $s );
	return ucfirst( strtolower( $s ) );
}

/** Stable ACF field key from a path. ACF keys only need to start with "field_" and be unique. */
function ce_field_key( $path ) {
	$k = strtolower( preg_replace( '/[^A-Za-z0-9]+/', '_', $path ) );
	if ( strlen( $k ) > 56 ) {
		$k = substr( $k, 0, 40 ) . '_' . substr( md5( $path ), 0, 12 );
	}
	return 'field_ce_' . trim( $k, '_' );
}

/**
 * Convert a schema (name => spec) to an array of ACF fields.
 *
 * @param array  $fields  Schema.
 * @param string $path    Key prefix (unique per field group).
 * @param array  $ctx     [ 'icons' => string[] ].
 */
function ce_schema_to_acf( array $fields, $path, array $ctx = array() ) {
	$out = array();
	foreach ( $fields as $name => $spec ) {
		$spec = ce_spec( $spec );
		$out[] = ce_spec_to_acf( $name, $spec, $path . '_' . $name, $ctx );
	}
	return $out;
}

function ce_spec_to_acf( $name, array $spec, $path, array $ctx ) {
	$type  = $spec['type'];
	$field = array(
		'key'          => ce_field_key( $path ),
		'name'         => $name,
		'label'        => isset( $spec['label'] ) ? $spec['label'] : ce_label_from_name( $name ),
		'instructions' => isset( $spec['instructions'] ) ? $spec['instructions'] : '',
		'required'     => 0,
	);
	if ( ! empty( $spec['wrapper'] ) ) {
		$field['wrapper'] = $spec['wrapper'];
	}

	switch ( $type ) {
		case 'text':
		case 'url':
			$field['type'] = 'text';
			break;
		case 'rich':
			$field['type']         = 'text';
			$field['instructions'] = trim( $field['instructions'] . ' Wrap words in *asterisks* for the italic serif accent.' );
			break;
		case 'textarea':
			$field += array( 'type' => 'textarea', 'rows' => 3, 'new_lines' => '' );
			break;
		case 'lines':
			$field += array( 'type' => 'textarea', 'rows' => 4, 'new_lines' => '' );
			$field['instructions'] = trim( $field['instructions'] . ' One item (paragraph) per line.' );
			break;
		case 'number':
			$field['type'] = 'number';
			break;
		case 'bool':
			$field += array( 'type' => 'true_false', 'ui' => 1 );
			break;
		case 'color':
			$field['type'] = 'color_picker';
			break;
		case 'html':
			$field += array( 'type' => 'wysiwyg', 'tabs' => 'all', 'toolbar' => 'full', 'media_upload' => 1 );
			break;
		case 'image':
		case 'media':
			$field += array( 'type' => 'image', 'return_format' => 'id', 'preview_size' => 'medium', 'library' => 'all' );
			break;
		case 'icon':
			$icons            = isset( $ctx['icons'] ) ? $ctx['icons'] : array();
			$field['type']    = 'select';
			$field['choices'] = array_combine( $icons, $icons );
			$field['allow_null'] = ! empty( $spec['optional'] ) ? 1 : 0;
			$field['ui']      = 1;
			break;
		case 'select':
			$choices          = $spec['choices'];
			$field['type']    = 'select';
			$field['choices'] = array_values( $choices ) === $choices ? array_combine( $choices, $choices ) : $choices;
			$field['allow_null'] = ! empty( $spec['optional'] ) ? 1 : 0;
			break;
		case 'link':
			$field['type']       = 'group';
			$field['layout']     = 'block';
			$field['sub_fields'] = ce_schema_to_acf(
				array(
					'label' => array( 'type' => 'text', 'wrapper' => array( 'width' => '50' ) ),
					'href'  => array( 'type' => 'text', 'label' => 'URL', 'instructions' => 'Internal: /articles … External: https://…', 'wrapper' => array( 'width' => '50' ) ),
				),
				$path,
				$ctx
			);
			break;
		case 'group':
			$field['type']       = 'group';
			$field['layout']     = 'block';
			$field['sub_fields'] = ce_schema_to_acf( $spec['fields'], $path, $ctx );
			break;
		case 'repeater':
			$field['type']         = 'repeater';
			$field['layout']       = isset( $spec['layout'] ) ? $spec['layout'] : 'block';
			$field['button_label'] = isset( $spec['button'] ) ? $spec['button'] : 'Add row';
			$field['sub_fields']   = ce_schema_to_acf( $spec['fields'], $path, $ctx );
			if ( isset( $spec['max'] ) ) {
				$field['max'] = $spec['max'];
			}
			break;
		case 'dict':
			$field['type']         = 'repeater';
			$field['layout']       = 'table';
			$field['button_label'] = 'Add row';
			$field['sub_fields']   = ce_schema_to_acf( array( 'key' => 'text', 'value' => 'text' ), $path, $ctx );
			break;
		case 'posts':
			$field += array(
				'type'          => 'relationship',
				'post_type'     => array( $spec['post_type'] ),
				'filters'       => array( 'search' ),
				'return_format' => 'id',
			);
			break;
		case 'post':
			$field += array(
				'type'          => 'post_object',
				'post_type'     => array( $spec['post_type'] ),
				'return_format' => 'id',
				'allow_null'    => 1,
				'ui'            => 1,
			);
			break;
		case 'term':
			$field += array(
				'type'          => 'taxonomy',
				'taxonomy'      => $spec['taxonomy'],
				'field_type'    => 'select',
				'add_term'      => 0,
				'save_terms'    => 1,
				'load_terms'    => 1,
				'return_format' => 'id',
				'allow_null'    => 0,
			);
			break;
		case 'flex':
			$layouts = array();
			foreach ( $spec['layouts'] as $lname => $layout ) {
				$lkey             = 'layout_' . substr( md5( $path . '_' . $lname ), 0, 13 );
				$layouts[ $lkey ] = array(
					'key'        => $lkey,
					'name'       => $lname,
					'label'      => $layout['label'],
					'display'    => 'block',
					'sub_fields' => ce_schema_to_acf( $layout['fields'], $path . '_' . $lname, $ctx ),
				);
			}
			$field['type']         = 'flexible_content';
			$field['layouts']      = $layouts;
			$field['button_label'] = isset( $spec['button'] ) ? $spec['button'] : 'Add section';
			break;
		default:
			throw new InvalidArgumentException( "Unknown field type: $type" );
	}
	return $field;
}

/**
 * Normalise a formatted ACF value into the Next.js shape.
 *
 * @param array    $fields   Schema.
 * @param mixed    $value    Value from get_field()/get_fields() (assoc array by field names).
 * @param callable $resolve  fn( string $what, mixed $value, array $spec ) for image/media/posts/term/html.
 */
function ce_schema_normalize( array $fields, $value, callable $resolve ) {
	$value = is_array( $value ) ? $value : array();
	$out   = array();
	foreach ( $fields as $name => $spec ) {
		$spec = ce_spec( $spec );
		$v    = ce_spec_normalize( $spec, array_key_exists( $name, $value ) ? $value[ $name ] : null, $resolve );
		if ( ! empty( $spec['optional'] ) && ce_is_empty( $v ) ) {
			continue; // optional fields are omitted (TS: field?: …)
		}
		$out[ $name ] = $v;
	}
	return $out;
}

function ce_is_empty( $v ) {
	if ( null === $v || '' === $v || array() === $v ) {
		return true;
	}
	if ( is_array( $v ) ) {
		foreach ( $v as $x ) {
			if ( ! ce_is_empty( $x ) ) {
				return false;
			}
		}
		return true;
	}
	return false;
}

function ce_str( $v ) {
	return is_scalar( $v ) ? trim( (string) $v ) : '';
}

function ce_spec_normalize( array $spec, $v, callable $resolve ) {
	switch ( $spec['type'] ) {
		case 'text':
		case 'url':
		case 'rich':
		case 'textarea':
		case 'color':
		case 'icon':
		case 'select':
			return ce_str( $v );
		case 'lines':
			$lines = preg_split( '/\R/', ce_str( $v ) );
			return array_values( array_filter( array_map( 'trim', $lines ), 'strlen' ) );
		case 'number':
			return is_numeric( $v ) ? $v + 0 : 0;
		case 'bool':
			return (bool) $v;
		case 'link':
			$v = is_array( $v ) ? $v : array();
			return array(
				'label' => ce_str( isset( $v['label'] ) ? $v['label'] : '' ),
				'href'  => ce_str( isset( $v['href'] ) ? $v['href'] : '' ),
			);
		case 'group':
			return ce_schema_normalize( $spec['fields'], $v, $resolve );
		case 'repeater':
			$rows = array();
			foreach ( is_array( $v ) ? $v : array() as $row ) {
				$rows[] = ce_schema_normalize( $spec['fields'], $row, $resolve );
			}
			return $rows;
		case 'dict':
			$map = array();
			foreach ( is_array( $v ) ? $v : array() as $row ) {
				$k = ce_str( isset( $row['key'] ) ? $row['key'] : '' );
				if ( '' !== $k ) {
					$map[ $k ] = ce_str( isset( $row['value'] ) ? $row['value'] : '' );
				}
			}
			return (object) $map; // keep {} for empty maps in JSON
		case 'flex':
			$sections = array();
			foreach ( is_array( $v ) ? $v : array() as $row ) {
				$layout = isset( $row['acf_fc_layout'] ) ? $row['acf_fc_layout'] : '';
				if ( ! isset( $spec['layouts'][ $layout ] ) ) {
					continue;
				}
				$sections[] = array( 'layout' => $layout ) + ce_schema_normalize( $spec['layouts'][ $layout ]['fields'], $row, $resolve );
			}
			return $sections;
		case 'image':
		case 'media':
		case 'posts':
		case 'post':
		case 'term':
		case 'html':
			return $resolve( $spec['type'], $v, $spec );
	}
	return null;
}

/**
 * Inverse of normalize, for importing starter content: Next.js shape → update_field() value
 * keyed by ACF field keys.
 *
 * @param callable $resolve fn( string $what, mixed $value, array $spec ) for posts/post/term/image.
 */
function ce_schema_denormalize( array $fields, $value, $path, callable $resolve ) {
	$value = is_array( $value ) ? $value : ( is_object( $value ) ? (array) $value : array() );
	$out   = array();
	foreach ( $fields as $name => $spec ) {
		$spec = ce_spec( $spec );
		if ( ! array_key_exists( $name, $value ) ) {
			continue;
		}
		$out[ ce_field_key( $path . '_' . $name ) ] = ce_spec_denormalize( $spec, $value[ $name ], $path . '_' . $name, $resolve );
	}
	return $out;
}

function ce_spec_denormalize( array $spec, $v, $path, callable $resolve ) {
	switch ( $spec['type'] ) {
		case 'lines':
			return is_array( $v ) ? implode( "\n", $v ) : (string) $v;
		case 'bool':
			return $v ? 1 : 0;
		case 'link':
			return ce_schema_denormalize( array( 'label' => 'text', 'href' => 'text' ), $v, $path, $resolve );
		case 'group':
			return ce_schema_denormalize( $spec['fields'], $v, $path, $resolve );
		case 'repeater':
			$rows = array();
			foreach ( is_array( $v ) ? $v : array() as $row ) {
				$rows[] = ce_schema_denormalize( $spec['fields'], $row, $path, $resolve );
			}
			return $rows;
		case 'dict':
			$rows = array();
			foreach ( (array) $v as $k => $val ) {
				$rows[] = array(
					ce_field_key( $path . '_key' )   => (string) $k,
					ce_field_key( $path . '_value' ) => (string) $val,
				);
			}
			return $rows;
		case 'flex':
			$rows = array();
			foreach ( is_array( $v ) ? $v : array() as $row ) {
				$layout = isset( $row['layout'] ) ? $row['layout'] : '';
				if ( ! isset( $spec['layouts'][ $layout ] ) ) {
					continue;
				}
				$rows[] = array( 'acf_fc_layout' => $layout ) + ce_schema_denormalize( $spec['layouts'][ $layout ]['fields'], $row, $path . '_' . $layout, $resolve );
			}
			return $rows;
		case 'image':
		case 'media':
		case 'posts':
		case 'post':
		case 'term':
			return $resolve( $spec['type'], $v, $spec );
		default:
			return is_scalar( $v ) ? $v : '';
	}
}
