<?php
/**
 * Content model. Every shape here mirrors a type in the Next.js project (lib/types.ts,
 * lib/content/pages.ts). Field names = JSON keys, so the REST output needs no mapping.
 *
 * @package CE_Headless
 */

defined( 'CE_HEADLESS_TESTING' ) || defined( 'ABSPATH' ) || exit;

function ce_seo_schema() {
	return array(
		'type'   => 'group',
		'label'  => 'SEO',
		'fields' => array(
			'title'       => array( 'type' => 'text', 'label' => 'Meta title', 'instructions' => 'Empty = page title.' ),
			'description' => array( 'type' => 'textarea', 'label' => 'Meta description', 'instructions' => '140–160 characters.' ),
			'ogImage'     => array( 'type' => 'image', 'label' => 'Social image (Open Graph)', 'optional' => true, 'instructions' => '1200 × 630 px.' ),
			'noindex'     => array( 'type' => 'bool', 'label' => 'Hide from search engines', 'optional' => true ),
		),
	);
}

function ce_head_schema( $intro = true ) {
	$f = array(
		'eyebrow' => array( 'type' => 'text', 'label' => 'Label (eyebrow)' ),
		'title'   => 'rich',
	);
	if ( $intro ) {
		$f['intro'] = array( 'type' => 'textarea', 'optional' => true );
	}
	return array( 'type' => 'group', 'fields' => $f );
}

function ce_hero_schema() {
	return array(
		'type'   => 'group',
		'label'  => 'Page hero',
		'fields' => array(
			'eyebrow' => array( 'type' => 'text', 'label' => 'Label (eyebrow)' ),
			'title'   => 'rich',
			'intro'   => 'textarea',
		),
	);
}

function ce_cover_schema() {
	return array(
		'type'   => 'group',
		'label'  => 'Cover',
		'fields' => array(
			'variant' => array( 'type' => 'select', 'choices' => array( 'dark', 'light', 'violet' ), 'label' => 'Cover colour' ),
			'number'  => array( 'type' => 'text', 'instructions' => 'Nº 01' ),
			'kicker'  => 'text',
			'title'   => 'rich',
			'text'    => 'textarea',
			'date'    => array( 'type' => 'text', 'instructions' => 'Q2 2027' ),
			'tags'    => array( 'type' => 'text', 'instructions' => 'Testing · Methods · Claims' ),
		),
	);
}

function ce_stats_schema() {
	return array(
		'type'   => 'repeater',
		'layout' => 'table',
		'fields' => array(
			'value' => 'text',
			'label' => 'text',
			'icon'  => array( 'type' => 'icon', 'optional' => true ),
		),
	);
}

function ce_newsletter_schema() {
	return array(
		'type'   => 'group',
		'label'  => 'Newsletter block (all pages)',
		'fields' => array(
			'eyebrow'     => 'text',
			'title'       => 'text',
			'text'        => 'textarea',
			'placeholder' => 'text',
			'button'      => 'text',
			'note'        => 'text',
		),
	);
}

/* ------------------------------------------------------------------ */
/* Options pages: page slug => [ title, fields (top-level → tabs) ]     */
/* ------------------------------------------------------------------ */

function ce_options_schema() {
	return array(
		'site'     => array(
			'title'  => 'Header & footer',
			'fields' => array(
				'nav'       => array(
					'type'   => 'repeater',
					'label'  => 'Main menu',
					'layout' => 'table',
					'fields' => array( 'label' => 'text', 'href' => array( 'type' => 'text', 'label' => 'URL' ) ),
				),
				'headerCta' => array( 'type' => 'link', 'label' => 'Header button' ),
				'footer'    => array(
					'type'   => 'group',
					'fields' => array(
						'tagline'    => 'text',
						'text'       => 'textarea',
						'columns'    => array(
							'type'   => 'repeater',
							'max'    => 4,
							'fields' => array(
								'title' => 'text',
								'links' => array(
									'type'   => 'repeater',
									'layout' => 'table',
									'fields' => array( 'label' => 'text', 'href' => array( 'type' => 'text', 'label' => 'URL' ) ),
								),
							),
						),
						'copyright'  => 'text',
						'disclaimer' => 'textarea',
					),
				),
			),
		),

		'home'     => array(
			'title'  => 'Homepage',
			'fields' => array(
				'seo'        => ce_seo_schema(),
				'hero'       => array(
					'type'   => 'group',
					'fields' => array(
						'eyebrow'   => 'text',
						'title'     => 'rich',
						'text'      => 'textarea',
						'primary'   => array( 'type' => 'link', 'label' => 'Primary button' ),
						'secondary' => array( 'type' => 'link', 'label' => 'Secondary button' ),
						'meta'      => array( 'type' => 'lines', 'optional' => true ),
						'cover'     => ce_cover_schema(),
						'badge'     => array(
							'type'   => 'group',
							'fields' => array( 'label' => 'text', 'value' => 'text', 'caption' => 'text' ),
						),
					),
				),
				'stats'      => ce_stats_schema(),
				'statsNote'  => array( 'type' => 'textarea', 'optional' => true, 'label' => 'Stats note' ),
				'spotlight'  => array(
					'type'   => 'group',
					'label'  => 'Issue spotlight',
					'fields' => array(
						'eyebrow'   => 'text',
						'title'     => 'text',
						'intro'     => array( 'type' => 'textarea', 'optional' => true ),
						'allLink'   => array( 'type' => 'link', 'label' => '“All issues” link' ),
						'cover'     => ce_cover_schema(),
						'kicker'    => 'text',
						'heading'   => 'rich',
						'text'      => array( 'type' => 'lines', 'label' => 'Paragraphs' ),
						'facts'     => array(
							'type'   => 'repeater',
							'layout' => 'table',
							'fields' => array( 'label' => 'text', 'value' => 'text' ),
						),
						'primary'   => array( 'type' => 'link', 'label' => 'Primary button' ),
						'secondary' => array( 'type' => 'link', 'label' => 'Secondary button' ),
					),
				),
				'articles'   => array(
					'type'   => 'group',
					'label'  => 'Featured articles',
					'fields' => array(
						'eyebrow'      => 'text',
						'title'        => 'text',
						'intro'        => 'textarea',
						'articleSlugs' => array( 'type' => 'posts', 'post_type' => 'ce_article', 'label' => 'Articles', 'return' => 'slug' ),
						'more'         => array( 'type' => 'link', 'label' => '“More” link' ),
					),
				),
				'scope'      => ce_head_schema(),
				'formats'    => ce_head_schema(),
				'events'     => array(
					'type'   => 'group',
					'label'  => 'Industry events',
					'fields' => array(
						'eyebrow' => 'text',
						'title'   => 'rich',
						'intro'   => array( 'type' => 'textarea', 'optional' => true ),
						'cta'     => 'link',
						'items'   => array(
							'type'   => 'repeater',
							'button' => 'Add event',
							'fields' => array(
								'year'   => array( 'type' => 'text', 'wrapper' => array( 'width' => '20' ) ),
								'city'   => array( 'type' => 'text', 'wrapper' => array( 'width' => '40' ) ),
								'region' => array( 'type' => 'text', 'wrapper' => array( 'width' => '40' ) ),
								'theme'  => 'text',
								'name'   => 'text',
								'date'   => array( 'type' => 'text', 'wrapper' => array( 'width' => '50' ) ),
								'place'  => array( 'type' => 'text', 'wrapper' => array( 'width' => '50' ) ),
								'href'   => array( 'type' => 'text', 'label' => 'Event website (https://…)' ),
								'color'  => 'color',
							),
						),
					),
				),
				'editions'   => array(
					'type'   => 'group',
					'label'  => 'Editions (issues are listed automatically)',
					'fields' => array(
						'eyebrow' => 'text',
						'title'   => array( 'type' => 'lines', 'instructions' => 'Each line is a title line.' ),
						'intro'   => array( 'type' => 'lines', 'label' => 'Paragraphs' ),
						'notice'  => array(
							'type'     => 'group',
							'optional' => true,
							'fields'   => array( 'label' => 'text', 'text' => 'textarea' ),
						),
					),
				),
				'newsletter' => ce_newsletter_schema(),
			),
		),

		'ads'      => array(
			'title'  => 'Advertising spaces',
			'fields' => array(
				'slots' => array(
					'type'         => 'repeater',
					'label'        => 'Advertising spaces (placement map)',
					'instructions' => 'Codes are used by the site templates (HP-01, HP-02, HP-03, IS-01, AR-01, AR-03, TP-01, TP-02). Without a banner image the space shows the “Reserved advertising space” placeholder.',
					'button'       => 'Add space',
					'fields'       => array(
						'code'     => array( 'type' => 'text', 'wrapper' => array( 'width' => '20' ) ),
						'width'    => array( 'type' => 'number', 'wrapper' => array( 'width' => '20' ) ),
						'height'   => array( 'type' => 'number', 'wrapper' => array( 'width' => '20' ) ),
						'title'    => array( 'type' => 'text', 'label' => 'Placeholder title', 'wrapper' => array( 'width' => '40' ) ),
						'caption'  => array( 'type' => 'text', 'label' => 'Placeholder caption' ),
						'creative' => array(
							'type'     => 'group',
							'label'    => 'Banner (when sold)',
							'optional' => true,
							'fields'   => array(
								'image' => array( 'type' => 'media', 'label' => 'Banner image', 'instructions' => 'Upload at 2× the slot size (e.g. 1940 × 180).' ),
								'href'  => array( 'type' => 'text', 'label' => 'Click URL' ),
								'alt'   => array( 'type' => 'text', 'label' => 'Advertiser / alt text' ),
							),
						),
					),
				),
			),
		),

		'pages'    => array(
			'title'  => 'Inner page texts',
			'fields' => ce_inner_pages_schema(),
		),

		'forms'    => array(
			'title'  => 'Forms',
			'fields' => array(
				'settings' => array(
					'type'   => 'group',
					'label'  => 'Form settings',
					'fields' => array(
						'recipients' => array( 'type' => 'lines', 'label' => 'Notification emails', 'instructions' => 'Who receives enquiries and sign-ups.' ),
						'fromName'   => array( 'type' => 'text', 'label' => 'Sender name' ),
						'autoReply'  => array( 'type' => 'bool', 'label' => 'Send a confirmation email to the sender' ),
						'replyText'  => array( 'type' => 'textarea', 'label' => 'Confirmation email text' ),
					),
				),
			),
		),
	);
}

function ce_inner_pages_schema() {
	$items_label_title_text = array(
		'type'   => 'repeater',
		'fields' => array( 'label' => 'text', 'title' => 'text', 'text' => 'textarea' ),
	);
	$split = function ( $extra = array() ) {
		return array(
			'type'   => 'group',
			'fields' => array_merge(
				array(
					'eyebrow' => 'text',
					'title'   => 'rich',
					'text'    => array( 'type' => 'lines', 'label' => 'Paragraphs' ),
				),
				$extra
			),
		);
	};

	return array(
		'archive'  => array(
			'type'   => 'group',
			'label'  => 'Issues (archive)',
			'fields' => array( 'seo' => ce_seo_schema(), 'hero' => ce_hero_schema() ),
		),
		'journal'  => array(
			'type'   => 'group',
			'label'  => 'Articles (library)',
			'fields' => array( 'seo' => ce_seo_schema(), 'hero' => ce_hero_schema() ),
		),
		'topics'   => array(
			'type'   => 'group',
			'label'  => 'Topics',
			'fields' => array(
				'seo'     => ce_seo_schema(),
				'hero'    => ce_hero_schema(),
				'map'     => ce_head_schema( false ),
				'formats' => ce_head_schema(),
				'preview' => ce_head_schema(),
			),
		),
		'topic'    => array(
			'type'   => 'group',
			'label'  => 'Single discipline page',
			'fields' => array(
				'sidebar'      => array( 'type' => 'text', 'label' => 'Sidebar title' ),
				'scopeEyebrow' => array( 'type' => 'text', 'label' => 'Scope label' ),
				'preview'      => ce_head_schema(),
			),
		),
		'about'    => array(
			'type'   => 'group',
			'label'  => 'About',
			'fields' => array(
				'seo'           => ce_seo_schema(),
				'hero'          => array(
					'type'   => 'group',
					'fields' => array(
						'eyebrow' => 'text',
						'title'   => 'rich',
						'intro'   => array( 'type' => 'lines', 'label' => 'Paragraphs' ),
					),
				),
				'purpose'       => $split(),
				'scope'         => array(
					'type'   => 'group',
					'fields' => array( 'eyebrow' => 'text', 'title' => 'rich', 'intro' => 'textarea', 'link' => 'link' ),
				),
				'principles'    => array(
					'type'   => 'group',
					'fields' => array( 'eyebrow' => 'text', 'title' => 'rich', 'items' => $items_label_title_text ),
				),
				'readership'    => array(
					'type'   => 'group',
					'fields' => array(
						'eyebrow' => 'text',
						'title'   => array( 'type' => 'lines', 'instructions' => 'Each line is a title line.' ),
						'intro'   => 'textarea',
						'items'   => array(
							'type'   => 'repeater',
							'layout' => 'table',
							'fields' => array( 'icon' => 'icon', 'title' => 'text' ),
						),
					),
				),
				'international' => $split(),
				'numbers'       => array(
					'type'   => 'group',
					'fields' => array( 'eyebrow' => 'text', 'items' => ce_stats_schema(), 'note' => 'textarea' ),
				),
				'integrity'     => $split( array( 'link' => 'link' ) ),
			),
		),
		'partners' => array(
			'type'   => 'group',
			'label'  => 'Partners',
			'fields' => array(
				'seo'          => ce_seo_schema(),
				'hero'         => ce_hero_schema(),
				'formats'      => array(
					'type'   => 'group',
					'label'  => 'Advertising formats',
					'fields' => array(
						'eyebrow'  => 'text',
						'title'    => 'text',
						'intro'    => 'textarea',
						'mapLink'  => array( 'type' => 'text', 'label' => 'Placement map link label' ),
						'items'    => array(
							'type'         => 'repeater',
							'instructions' => 'The title of a format becomes the “interest” option in the enquiry form. Keep “Topic Advertising” spelled exactly — it opens the discipline selection.',
							'fields'       => array(
								'icon'     => 'icon',
								'title'    => 'text',
								'kicker'   => array( 'type' => 'text', 'optional' => true ),
								'text'     => 'textarea',
								'featured' => array( 'type' => 'bool', 'optional' => true ),
							),
						),
						'mapTitle' => 'text',
						'mapPages' => array( 'type' => 'dict', 'label' => 'Placement map (code → where)' ),
					),
				),
				'mapNote'      => 'text',
				'topics'       => ce_head_schema(),
				'independence' => array( 'type' => 'group', 'fields' => array( 'title' => 'text', 'text' => 'textarea' ) ),
				'work'         => array(
					'type'   => 'group',
					'fields' => array( 'eyebrow' => 'text', 'title' => 'text', 'items' => 'lines', 'note' => 'text' ),
				),
				'enquiry'      => array(
					'type'   => 'group',
					'label'  => 'Enquiry form',
					'fields' => array( 'eyebrow' => 'text', 'title' => 'text', 'other' => 'text', 'button' => 'text', 'note' => 'textarea' ),
				),
			),
		),
	);
}

/* ------------------------------------------------------------------ */
/* Post types & taxonomies                                              */
/* ------------------------------------------------------------------ */

function ce_art_variants() {
	return array( 'petri', 'flow', 'wave', 'chart', 'shield', 'jar', 'sun', 'bubbles', 'lines', 'bars' );
}

function ce_article_schema() {
	return array(
		'discipline' => array( 'type' => 'term', 'taxonomy' => 'ce_discipline', 'label' => 'Editorial discipline' ),
		'format'     => array( 'type' => 'term', 'taxonomy' => 'ce_format', 'label' => 'Editorial format' ),
		'issue'      => array( 'type' => 'post', 'post_type' => 'ce_issue', 'label' => 'Issue' ),
		'lead'       => array( 'type' => 'textarea', 'label' => 'Lead', 'instructions' => 'Shown under the title. The card text is the WordPress “Excerpt”.' ),
		'readTime'   => array( 'type' => 'text', 'label' => 'Reading time', 'instructions' => '6 min read' ),
		'art'        => array( 'type' => 'select', 'choices' => ce_art_variants(), 'label' => 'Illustration (when no featured image)' ),
		'references' => array( 'type' => 'repeater', 'layout' => 'table', 'fields' => array( 'label' => 'text', 'href' => array( 'type' => 'text', 'label' => 'URL' ) ) ),
		'seo'        => ce_seo_schema(),
	);
}

function ce_issue_schema() {
	return array(
		'number'        => array( 'type' => 'text', 'label' => 'Issue number', 'instructions' => '“01” — also used in the URL (/issues/01).' ),
		'year'          => 'text',
		'quarter'       => array( 'type' => 'text', 'instructions' => 'Q2' ),
		'status'        => array( 'type' => 'select', 'choices' => array( 'In development', 'Planned', 'Published' ) ),
		'headline'      => array( 'type' => 'rich', 'label' => 'Page headline', 'instructions' => 'The card title is the post title.' ),
		'caption'       => 'textarea',
		'text'          => 'textarea',
		'facts'         => array( 'type' => 'repeater', 'layout' => 'table', 'fields' => array( 'label' => 'text', 'value' => 'text' ) ),
		'contentsIntro' => array( 'type' => 'textarea', 'label' => 'Contents intro' ),
		'contents'      => array( 'type' => 'posts', 'post_type' => 'ce_article', 'label' => 'Contents (articles, in order)', 'return' => 'slug' ),
		'statement'     => array( 'type' => 'group', 'label' => 'Editorial statement', 'fields' => array( 'title' => 'text', 'text' => 'textarea' ) ),
		'cover'         => ce_cover_schema(),
		'seo'           => ce_seo_schema(),
	);
}

function ce_discipline_schema() {
	return array(
		'number'  => array( 'type' => 'number', 'label' => 'Order number' ),
		'icon'    => 'icon',
		'tagline' => 'text',
		'scope'   => array( 'type' => 'textarea', 'label' => 'Editorial scope' ),
		'seo'     => ce_seo_schema(),
	);
}

function ce_format_schema() {
	return array(
		'order'   => array( 'type' => 'number', 'label' => 'Order number' ),
		'icon'    => 'icon',
		'tagline' => 'text',
	);
}

/* ------------------------------------------------------------------ */
/* Page builder (standard pages the client creates)                     */
/* ------------------------------------------------------------------ */

function ce_builder_schema() {
	$link_opt = array( 'type' => 'link', 'optional' => true );
	return array(
		'seo'      => ce_seo_schema(),
		'sections' => array(
			'type'    => 'flex',
			'label'   => 'Page sections',
			'button'  => 'Add section',
			'layouts' => array(
				'hero'        => array(
					'label'  => 'Page hero (H1)',
					'fields' => array(
						'eyebrow' => 'text',
						'title'   => 'rich',
						'intro'   => array( 'type' => 'lines', 'label' => 'Paragraphs' ),
						'tone'    => array( 'type' => 'select', 'choices' => array( 'light', 'dark' ) ),
					),
				),
				'text'        => array(
					'label'  => 'Heading + paragraphs',
					'fields' => array(
						'eyebrow' => 'text',
						'title'   => 'rich',
						'text'    => array( 'type' => 'lines', 'label' => 'Paragraphs' ),
						'arrangement' => array( 'type' => 'select', 'choices' => array( 'stack', 'split' ), 'instructions' => 'split = title left, text right' ),
						'link'    => $link_opt,
					),
				),
				'richtext'    => array(
					'label'  => 'Rich text (legal pages, long text)',
					'fields' => array( 'content' => 'html' ),
				),
				'cards'       => array(
					'label'  => 'Cards with icons',
					'fields' => array(
						'eyebrow' => 'text',
						'title'   => 'rich',
						'intro'   => array( 'type' => 'textarea', 'optional' => true ),
						'items'   => array(
							'type'   => 'repeater',
							'fields' => array(
								'icon'  => array( 'type' => 'icon', 'optional' => true ),
								'title' => 'text',
								'text'  => array( 'type' => 'textarea', 'optional' => true ),
								'href'  => array( 'type' => 'text', 'optional' => true, 'label' => 'Link (optional)' ),
							),
						),
					),
				),
				'pillars'     => array(
					'label'  => 'Numbered principles',
					'fields' => array(
						'eyebrow' => 'text',
						'title'   => 'rich',
						'items'   => array( 'type' => 'repeater', 'fields' => array( 'label' => 'text', 'title' => 'text', 'text' => 'textarea' ) ),
					),
				),
				'stats'       => array(
					'label'  => 'Key figures',
					'fields' => array( 'items' => ce_stats_schema(), 'note' => array( 'type' => 'textarea', 'optional' => true ) ),
				),
				'cta'         => array(
					'label'  => 'Call to action',
					'fields' => array(
						'eyebrow'   => 'text',
						'title'     => 'rich',
						'text'      => array( 'type' => 'textarea', 'optional' => true ),
						'primary'   => 'link',
						'secondary' => $link_opt,
					),
				),
				'disciplines' => array(
					'label'  => 'Editorial disciplines (8 cards)',
					'fields' => array( 'eyebrow' => 'text', 'title' => 'rich', 'intro' => array( 'type' => 'textarea', 'optional' => true ) ),
				),
				'articles'    => array(
					'label'  => 'Selected articles',
					'fields' => array(
						'eyebrow'      => 'text',
						'title'        => 'rich',
						'articleSlugs' => array( 'type' => 'posts', 'post_type' => 'ce_article', 'label' => 'Articles', 'return' => 'slug' ),
					),
				),
				'ad'          => array(
					'label'  => 'Advertising space',
					'fields' => array( 'code' => array( 'type' => 'text', 'instructions' => 'Code from “Advertising spaces”, e.g. HP-03' ) ),
				),
				'newsletter'  => array(
					'label'  => 'Newsletter sign-up',
					'fields' => array( 'show' => array( 'type' => 'bool', 'label' => 'Show the newsletter block' ) ),
				),
			),
		),
	);
}
