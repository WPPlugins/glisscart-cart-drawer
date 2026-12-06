=== GlissCart — Cart Drawer & Side Cart ===
Contributors: markjnrstudio
Tags: woocommerce, elementor, cart-drawer, side-cart, mini-cart
Requires at least: 6.2
Tested up to: 7.1
Requires PHP: 7.4
Stable tag: 0.4.4
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

A slide-out WooCommerce cart drawer built for Elementor, with live cart controls, cart count, add-to-cart notices and checkout access.

== Description ==

GlissCart packages a branded cart-drawer popup template and its supporting WooCommerce cart integration. It provides a dashboard importer, live cart quantity and removal controls, a cart-count badge, add-to-cart notifications, checkout access, and popup-scoped styling intended to reduce conflicts with global theme and Elementor styles.

The plugin requires WooCommerce, Elementor and Elementor Pro. It is intended for site administrators familiar with Elementor templates and WooCommerce setup. GlissCart is an independent integration and is not an official WooCommerce or Elementor product.

Features:

* Import the included Elementor Cart Drawer popup into the site's Elementor template library.
* Update cart quantities and remove cart items through the WooCommerce Store API.
* Display a live cart count on cart icon widgets using the `ecommercecart-cart-icon` CSS class.
* Show an add-to-cart notification and provide a checkout action.
* Load local JavaScript and CSS assets through WordPress enqueue APIs.
* Apply popup-scoped CSS isolation and provide setup/cache troubleshooting guidance in the dashboard.

Important: if you previously installed the original EcommerceCart snippets manually, disable any separately enabled Code Snippets copies before using GlissCart. The bundled integration uses GlissCart-prefixed PHP callbacks while retaining the established public shortcode tags and DOM classes. The close icon is bundled locally and assigned its plugin-local URL during template import. The template retains Elementor global colour references; those colours may need to be recreated on another site.

== Installation ==

1. Install and activate WooCommerce, Elementor and Elementor Pro.
2. Upload the GlissCart ZIP through Plugins > Add New Plugin > Upload Plugin, or copy the plugin folder into `/wp-content/plugins/`.
3. Activate GlissCart.
4. Open GlissCart in the WordPress dashboard and choose **Install GlissCart Cart Drawer Template**.
5. Open your Elementor header, add the CSS class `ecommercecart-cart-icon` to the cart icon widget, and set its Popup dynamic action to open the imported GlissCart Cart Drawer.
6. Test add-to-cart, notifications, cart count, item quantity, removal, subtotal and checkout on desktop and mobile.

If you previously installed the original EcommerceCart snippets manually through Code Snippets or custom code, disable those separate copies before using GlissCart. New installations do not need this migration step.

If your caching plugin serves stale WooCommerce cart data, configure it to exclude the WooCommerce Store API cart route. For LiteSpeed Cache, add `^/wp-json/wc/store/v1/cart` to Cache > Excludes > Do Not Cache URIs, save, and purge the cache.

== Frequently Asked Questions ==

= Which plugins are required? =

WooCommerce, Elementor and Elementor Pro must all be installed and active. The popup uses Elementor Pro functionality.

= Why should I deactivate separate Code Snippets copies? =

If you previously enabled the original EcommerceCart snippets separately, GlissCart detects known legacy function names and avoids loading duplicate integrations. Disable those older copies and reload. The bundled callbacks use GlissCart-prefixed function names; established shortcode tags and DOM classes are retained for compatibility.

= The cart count or contents do not update. What should I check? =

Check whether your caching layer is caching the WooCommerce Store API cart route. Exclude `/wp-json/wc/store/v1/cart` from caching, purge the cache, and retest. Do not disable all caching unless needed for diagnosis.

= Does this plugin replace other Elementor popups? =

When the dashboard importer succeeds, it replaces only the previously tracked GlissCart popup identified by this plugin. Other Elementor popups are intended to be left alone.

= Does the bundled template use any external assets? =

The packaged JSON contains no remote close-icon URL. During import, GlissCart assigns the close-icon widget the URL of the SVG bundled in `assets/`. The icon therefore loads from the installed plugin. The template still contains Elementor global colour references, which may need to be recreated on a different site.

== Screenshots ==

1. The populated GlissCart side cart open over a WooCommerce storefront, showing product details, quantity controls, item removal, subtotal and checkout.
2. The empty GlissCart side cart open over a WooCommerce storefront, with an empty-cart message and Continue Shopping action.
3. The populated GlissCart cart drawer in a mobile layout, showing product details, quantity controls, subtotal and checkout.

== Changelog ==

= 0.4.4 =
* Use GlissCart-specific prefixes for internal PHP callbacks, option keys, transients, error codes and admin form action/nonce identifiers; preserve established public shortcode tags and frontend CSS classes for compatibility.

= 0.4.3 =
* Remove the remote close-icon URL from the distributed template and PHP; assign the bundled SVG URL to the icon in memory during import.

= 0.4.2 =
* Change the directory display name to GlissCart — Cart Drawer & Side Cart, removing the restricted WooCommerce term from the name while retaining accurate integration details in the description.

= 0.4.1 =
* Refine the admin shopping-bag icon with a lighter outline and more negative space.
* Rename the bundled template file and Elementor template title to GlissCart Cart Drawer, updating all importer references.
* Simplify the setup checklist and move the legacy Code Snippets migration advice into a conditional note.
* Prefix the three reported global PHP callbacks with `glisscart_` while preserving public shortcode tags.

= 0.4.0 =
* Establish GlissCart as a distinctive product brand and update the text domain for the proposed slug `glisscart-cart-drawer`.
* Extract front-end CSS and JavaScript into local assets and enqueue them through WordPress APIs.
* Pass dynamic WooCommerce endpoint URLs through `wp_add_inline_script()` instead of interpolating PHP inside raw script tags.
* Preserve the imported cart template JSON content and existing cart integration behaviour.

= 0.3.5 =
* Bundle the close-icon SVG locally and rewrite the icon URL only in the in-memory import copy, preserving the packaged Elementor JSON.
* Update setup and success messaging to describe the local icon behaviour.

= 0.3.4 =
* Move the translators comment directly above the translatable template-status string so Plugin Check can detect it.

= 0.3.3 =
* Rename the bundled template JSON file to a WordPress.org-friendly filename without changing its contents.
* Escape the template ID output and add direct-access protection to bundled PHP includes.
* Add the Tested up to readme field.

= 0.3.2 =
* Set the WordPress.org contributor username to markjnrstudio.
* Align the plugin version, runtime version constant, readme stable tag and preparation package version.
