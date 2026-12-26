<?php
/**
 * Article body: editor HTML (Gutenberg / classic) → ArticleBlock[] for Next.js.
 *   h2 → { type: 'h2', id, text }      (feeds the "In this article" table of contents)
 *   h3 → { type: 'h3', text }
 *   p  → { type: 'p', text }
 *   blockquote → { type: 'quote', text }
 *   ul/ol → { type: 'list', ordered, items }
 *   figure/img → { type: 'image', src, alt, caption? }
 * Text is plain (tags stripped) so the editorial typography stays consistent.
 *
 * Pure PHP (DOM extension only) — unit-tested in wordpress/tests/run.php.
 *
 * @package CE_Headless
 */

defined( 'CE_HEADLESS_TESTING' ) || defined( 'ABSPATH' ) || exit;

function ce_slugify( $text ) {
	$s = strtolower( trim( $text ) );
	if ( function_exists( 'iconv' ) ) {
		$t = @iconv( 'UTF-8', 'ASCII//TRANSLIT//IGNORE', $s ); // phpcs:ignore
		if ( false !== $t ) {
			$s = $t;
		}
	}
	$s = preg_replace( '/[^a-z0-9]+/', '-', $s );
	return trim( $s, '-' );
}

function ce_node_text( DOMNode $n ) {
	return trim( preg_replace( '/\s+/u', ' ', $n->textContent ) );
}

/**
 * @param string $html Post content (block comments are ignored).
 * @return array<int, array>
 */
function ce_html_to_blocks( $html ) {
	$html = preg_replace( '/<!--.*?-->/s', '', (string) $html );
	if ( '' === trim( $html ) ) {
		return array();
	}
	$doc = new DOMDocument();
	libxml_use_internal_errors( true );
	$doc->loadHTML( '<?xml encoding="utf-8"?><div id="ce-root">' . $html . '</div>', LIBXML_HTML_NOIMPLIED | LIBXML_HTML_NODEFDTD );
	libxml_clear_errors();
	$root = $doc->getElementById( 'ce-root' );
	if ( ! $root ) {
		return array();
	}
	$blocks = array();
	$ids    = array();
	ce_walk_blocks( $root, $blocks, $ids );
	return $blocks;
}

function ce_walk_blocks( DOMNode $parent, array &$blocks, array &$ids ) {
	foreach ( $parent->childNodes as $n ) {
		if ( XML_TEXT_NODE === $n->nodeType ) {
			$t = trim( $n->textContent );
			if ( '' !== $t ) {
				$blocks[] = array( 'type' => 'p', 'text' => $t );
			}
			continue;
		}
		if ( XML_ELEMENT_NODE !== $n->nodeType ) {
			continue;
		}
		$tag = strtolower( $n->nodeName );
		switch ( $tag ) {
			case 'h1':
			case 'h2':
				$text = ce_node_text( $n );
				if ( '' === $text ) {
					break;
				}
				$id = $n->attributes->getNamedItem( 'id' ) ? $n->attributes->getNamedItem( 'id' )->nodeValue : ce_slugify( $text );
				$id = '' === $id ? 'section' : $id;
				$base = $id;
				$i    = 2;
				while ( isset( $ids[ $id ] ) ) {
					$id = $base . '-' . $i++;
				}
				$ids[ $id ] = true;
				$blocks[]   = array( 'type' => 'h2', 'id' => $id, 'text' => $text );
				break;
			case 'h3':
			case 'h4':
			case 'h5':
			case 'h6':
				$text = ce_node_text( $n );
				if ( '' !== $text ) {
					$blocks[] = array( 'type' => 'h3', 'text' => $text );
				}
				break;
			case 'p':
				$text = ce_node_text( $n );
				if ( '' !== $text ) {
					$blocks[] = array( 'type' => 'p', 'text' => $text );
				}
				break;
			case 'blockquote':
				$parts = array();
				foreach ( $n->childNodes as $c ) {
					if ( XML_ELEMENT_NODE === $c->nodeType && 'cite' === strtolower( $c->nodeName ) ) {
						continue;
					}
					$t = trim( preg_replace( '/\s+/u', ' ', $c->textContent ) );
					if ( '' !== $t ) {
						$parts[] = $t;
					}
				}
				if ( $parts ) {
					$blocks[] = array( 'type' => 'quote', 'text' => implode( ' ', $parts ) );
				}
				break;
			case 'ul':
			case 'ol':
				$items = array();
				foreach ( $n->childNodes as $li ) {
					if ( XML_ELEMENT_NODE === $li->nodeType && 'li' === strtolower( $li->nodeName ) ) {
						$t = ce_node_text( $li );
						if ( '' !== $t ) {
							$items[] = $t;
						}
					}
				}
				if ( $items ) {
					$blocks[] = array( 'type' => 'list', 'ordered' => 'ol' === $tag, 'items' => $items );
				}
				break;
			case 'figure':
			case 'img':
				$img = 'img' === $tag ? $n : null;
				$cap = '';
				if ( ! $img ) {
					foreach ( $n->getElementsByTagName( 'img' ) as $x ) {
						$img = $x;
						break;
					}
					foreach ( $n->getElementsByTagName( 'figcaption' ) as $x ) {
						$cap = ce_node_text( $x );
						break;
					}
				}
				if ( $img && $img->getAttribute( 'src' ) ) {
					$b = array(
						'type' => 'image',
						'src'  => $img->getAttribute( 'src' ),
						'alt'  => $img->getAttribute( 'alt' ),
					);
					if ( $img->getAttribute( 'width' ) && $img->getAttribute( 'height' ) ) {
						$b['width']  = (int) $img->getAttribute( 'width' );
						$b['height'] = (int) $img->getAttribute( 'height' );
					}
					if ( '' !== $cap ) {
						$b['caption'] = $cap;
					}
					$blocks[] = $b;
				} elseif ( 'figure' === $tag ) {
					ce_walk_blocks( $n, $blocks, $ids ); // e.g. wp-block-pullquote
				}
				break;
			case 'div':
			case 'section':
			case 'article':
				ce_walk_blocks( $n, $blocks, $ids ); // group / columns blocks
				break;
			default:
				$text = ce_node_text( $n );
				if ( '' !== $text && ! in_array( $tag, array( 'script', 'style', 'iframe', 'hr', 'br' ), true ) ) {
					$blocks[] = array( 'type' => 'p', 'text' => $text );
				}
		}
	}
}
