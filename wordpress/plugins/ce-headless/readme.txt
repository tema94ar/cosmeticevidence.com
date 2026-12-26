=== Cosmetic Evidence — Headless CMS ===
Requires at least: 6.4
Requires PHP: 7.4
Requires: Secure Custom Fields (free) or ACF PRO
License: GPLv2 or later

Content model and API for the Next.js website of COSMETIC EVIDENCE MAGAZINE.

== Where to edit what ==

* Site content → Header & footer: menu, header button, footer columns.
* Site content → Homepage: all homepage blocks, featured articles, events, SEO.
* Site content → Inner page texts: Issues, Articles, Topics, About, Partners (+ SEO of each).
* Site content → Advertising spaces: placeholders HP-01 … TP-02; upload a banner when a space is sold.
* Site content → Forms (administrators): who receives enquiries, confirmation email.
* Articles: title, text (block editor; H2 headings form “In this article”), Excerpt = card text,
  Featured image, discipline, format, issue, lead, reading time, references, SEO.
* Issues: number (= URL), status, cover, contents (articles in order), SEO.
* Articles → Disciplines / Formats: names, icons, taglines, editorial scope.
* Pages: new standard pages (privacy policy, contact…) assembled from sections.
* Submissions: copies of every form submission.
* Tools → Cosmetic Evidence: import starter content, refresh the website.

== wp-config.php ==

define( 'CE_FRONTEND_URL', 'https://cosmetic-evidence.com' );  // Next.js site
define( 'CE_SECRET', '…long random string…' );                  // = WP_SHARED_SECRET in Next.js
define( 'CE_TURNSTILE_SECRET', '…' );                           // optional, Cloudflare Turnstile

Email: install an SMTP plugin (e.g. WP Mail SMTP) so notifications are delivered reliably.

== API (GET, public) ==

/wp-json/ce/v1/site | home | pages | ads | disciplines | formats | issues | issues/{id}
| articles | articles/{slug} | builder-pages | builder-page?path=…
POST /wp-json/ce/v1/forms/{enquiry|newsletter|bid|book-call|become-client}

CRM: add_action( 'ce_form_submitted', function ( $form, $data, $submission_id ) { … }, 10, 3 );
