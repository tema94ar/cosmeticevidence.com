<?php
/**
 * Forms: POST /wp-json/ce/v1/forms/{form}
 *   Server-side validation, honeypot, rate limit, Cloudflare Turnstile (when configured),
 *   a copy in Admin → Submissions, email to the recipients from Site content → Forms.
 *   CRM: hook into `ce_form_submitted` (form, data, submission id).
 *
 * @package CE_Headless
 */

defined( 'ABSPATH' ) || exit;

const CE_TOPIC_ADVERTISING = 'Topic Advertising';

/** Form definitions. field => [ label, required, type ]. */
function ce_forms() {
	$contact = array(
		'name'         => array( 'Name', true, 'text' ),
		'email'        => array( 'Email', true, 'email' ),
		'organisation' => array( 'Organisation', false, 'text' ),
		'message'      => array( 'Message', false, 'textarea' ),
	);
	return apply_filters(
		'ce_forms',
		array(
			'enquiry'       => array(
				'title'    => 'Advertising enquiry',
				'honeypot' => 'website',
				'fields'   => array(
					'name'         => array( 'Name', true, 'text' ),
					'email'        => array( 'Email', true, 'email' ),
					'organisation' => array( 'Organisation', true, 'text' ),
					'interest'     => array( 'Area of interest', true, 'text' ),
					'discipline'   => array( 'Editorial discipline', false, 'text' ),
					'message'      => array( 'Message', false, 'textarea' ),
				),
			),
			'newsletter'    => array(
				'title'    => 'Newsletter sign-up',
				'honeypot' => 'company',
				'fields'   => array( 'email' => array( 'Email', true, 'email' ) ),
			),
			// Planned forms from the brief (markup to be designed): bid request, book 15 minutes, become a client.
			'bid'           => array( 'title' => 'Bid request', 'honeypot' => 'website', 'fields' => $contact ),
			'book-call'     => array(
				'title'    => 'Book 15 minutes',
				'honeypot' => 'website',
				'fields'   => $contact + array( 'slot' => array( 'Preferred time', false, 'text' ) ),
			),
			'become-client' => array( 'title' => 'Become a client', 'honeypot' => 'website', 'fields' => $contact ),
		)
	);
}

function ce_client_ip( WP_REST_Request $r ) {
	// Trust the forwarded visitor IP only from our own Next.js proxy (shared secret).
	if ( defined( 'CE_SECRET' ) && CE_SECRET && hash_equals( CE_SECRET, (string) $r->get_header( 'x-ce-secret' ) ) ) {
		$ip = trim( explode( ',', (string) $r->get_header( 'x-ce-client-ip' ) )[0] );
		if ( filter_var( $ip, FILTER_VALIDATE_IP ) ) {
			return $ip;
		}
	}
	return isset( $_SERVER['REMOTE_ADDR'] ) ? sanitize_text_field( wp_unslash( $_SERVER['REMOTE_ADDR'] ) ) : '';
}

function ce_verify_turnstile( $token, $ip ) {
	if ( ! defined( 'CE_TURNSTILE_SECRET' ) || ! CE_TURNSTILE_SECRET ) {
		return true; // not configured
	}
	if ( ! $token ) {
		return false;
	}
	$res = wp_remote_post(
		'https://challenges.cloudflare.com/turnstile/v0/siteverify',
		array(
			'timeout' => 8,
			'body'    => array( 'secret' => CE_TURNSTILE_SECRET, 'response' => $token, 'remoteip' => $ip ),
		)
	);
	if ( is_wp_error( $res ) ) {
		return false;
	}
	$body = json_decode( wp_remote_retrieve_body( $res ), true );
	return ! empty( $body['success'] );
}

function ce_handle_form( WP_REST_Request $r ) {
	$forms = ce_forms();
	$key   = $r['form'];
	if ( ! isset( $forms[ $key ] ) ) {
		return new WP_Error( 'unknown_form', 'Unknown form', array( 'status' => 404 ) );
	}
	$form  = $forms[ $key ];
	$input = $r->get_json_params();
	$input = is_array( $input ) ? $input : $r->get_body_params();

	// Honeypot: pretend success, store nothing.
	if ( ! empty( $input[ $form['honeypot'] ] ) ) {
		return ce_rest_response( array( 'ok' => true ) );
	}

	// Rate limit: 5 submissions / 10 minutes / IP / form.
	$ip    = ce_client_ip( $r );
	$limit = 'ce_rl_' . md5( $key . '|' . $ip );
	$count = (int) get_transient( $limit );
	if ( $count >= 5 ) {
		return new WP_Error( 'rate_limited', 'Too many submissions. Please try again later.', array( 'status' => 429 ) );
	}

	if ( ! ce_verify_turnstile( isset( $input['turnstileToken'] ) ? (string) $input['turnstileToken'] : '', $ip ) ) {
		return new WP_Error( 'captcha', 'Spam protection check failed. Please reload the page and try again.', array( 'status' => 400 ) );
	}

	$data   = array();
	$errors = array();
	foreach ( $form['fields'] as $name => $def ) {
		list( $label, $required, $type ) = $def;
		$raw = isset( $input[ $name ] ) && is_scalar( $input[ $name ] ) ? (string) $input[ $name ] : '';
		$val = 'textarea' === $type ? sanitize_textarea_field( $raw ) : sanitize_text_field( $raw );
		$val = mb_substr( $val, 0, 'textarea' === $type ? 5000 : 200 );
		if ( 'email' === $type && '' !== $val && ! is_email( $val ) ) {
			$errors[ $name ] = 'Please enter a valid email address.';
		}
		if ( $required && '' === $val ) {
			$errors[ $name ] = sprintf( 'Please enter %s.', strtolower( $label ) );
		}
		$data[ $name ] = $val;
	}
	if ( 'enquiry' === $key && CE_TOPIC_ADVERTISING === $data['interest'] && '' === $data['discipline'] ) {
		$errors['discipline'] = 'Please select an editorial discipline.';
	}
	if ( $errors ) {
		return new WP_REST_Response( array( 'ok' => false, 'errors' => $errors ), 422 );
	}

	set_transient( $limit, $count + 1, 10 * MINUTE_IN_SECONDS );

	// Store a copy.
	$lines = array();
	foreach ( $form['fields'] as $name => $def ) {
		if ( '' !== $data[ $name ] ) {
			$lines[] = $def[0] . ': ' . $data[ $name ];
		}
	}
	$who = isset( $data['name'] ) && '' !== $data['name'] ? $data['name'] : $data['email'];
	if ( ! empty( $data['organisation'] ) ) {
		$who .= ' — ' . $data['organisation'];
	}
	$submission_id = wp_insert_post(
		array(
			'post_type'    => 'ce_submission',
			'post_status'  => 'private',
			'post_title'   => sprintf( '[%s] %s', $form['title'], $who ),
			'post_content' => implode( "\n", $lines ),
			'meta_input'   => array( '_ce_form' => $key, '_ce_data' => $data ),
		)
	);

	// Email.
	$settings   = ce_get_options( 'forms' );
	$s          = isset( $settings['settings'] ) ? $settings['settings'] : array();
	$recipients = array_filter( isset( $s['recipients'] ) ? $s['recipients'] : array(), 'is_email' );
	if ( ! $recipients ) {
		$recipients = array( get_option( 'admin_email' ) );
	}
	$from_name = ! empty( $s['fromName'] ) ? $s['fromName'] : 'Cosmetic Evidence';
	$headers   = array( 'Content-Type: text/plain; charset=UTF-8', 'Reply-To: ' . $who . ' <' . $data['email'] . '>' );
	wp_mail( $recipients, sprintf( '%s: %s', $form['title'], $who ), implode( "\n", $lines ) . "\n\n— " . home_url( '/' ), $headers );

	if ( ! empty( $s['autoReply'] ) && ! empty( $s['replyText'] ) ) {
		wp_mail(
			$data['email'],
			sprintf( '%s — %s', $from_name, $form['title'] ),
			$s['replyText'],
			array( 'Content-Type: text/plain; charset=UTF-8' )
		);
	}

	do_action( 'ce_form_submitted', $key, $data, $submission_id );

	return ce_rest_response( array( 'ok' => true ) );
}

/* Submissions list: show the form type. */
add_filter(
	'manage_ce_submission_posts_columns',
	function ( $cols ) {
		return array_slice( $cols, 0, 2, true ) + array( 'ce_form' => 'Form' ) + array_slice( $cols, 2, null, true );
	}
);
add_action(
	'manage_ce_submission_posts_custom_column',
	function ( $col, $post_id ) {
		if ( 'ce_form' === $col ) {
			echo esc_html( (string) get_post_meta( $post_id, '_ce_form', true ) );
		}
	},
	10,
	2
);
