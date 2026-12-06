        (function () {

            /* =====================================================
             * HELPERS
             * ===================================================== */

            function escapeHTML(value) {

                if (
                    value === null ||
                    value === undefined
                ) {
                    return '';
                }

                return String(value)
                    .replace(/&/g, '&amp;')
                    .replace(/</g, '&lt;')
                    .replace(/>/g, '&gt;')
                    .replace(/"/g, '&quot;')
                    .replace(/'/g, '&#039;');
            }


            function stripHTML(value) {

                if (!value) {
                    return '';
                }

                const temporary =
                    document.createElement('div');

                temporary.innerHTML = value;

                return temporary.textContent ||
                       temporary.innerText ||
                       '';
            }


            function formatMinorAmount(
                amount,
                totals
            ) {

                const minorUnit =
                    parseInt(
                        totals?.currency_minor_unit || 2,
                        10
                    );

                const rawAmount =
                    parseInt(
                        amount || 0,
                        10
                    );

                const divisor =
                    Math.pow(
                        10,
                        minorUnit
                    );

                const number =
                    rawAmount / divisor;

                const formatted =
                    new Intl.NumberFormat(
                        undefined,
                        {
                            minimumFractionDigits:
                                minorUnit,

                            maximumFractionDigits:
                                minorUnit
                        }
                    ).format(number);

                const prefix =
                    totals?.currency_prefix ||
                    totals?.currency_symbol ||
                    '';

                const suffix =
                    totals?.currency_suffix ||
                    '';

                return prefix +
                       formatted +
                       suffix;
            }


            function formatItemPrice(item) {

                if (
                    !item ||
                    !item.prices
                ) {
                    return '';
                }

                return formatMinorAmount(
                    item.prices.price,
                    item.prices
                );
            }


            function getVariationText(item) {

                const values = [];

                if (
                    Array.isArray(item.variation)
                ) {

                    item.variation.forEach(
                        function (variation) {

                            if (
                                variation &&
                                variation.value
                            ) {

                                values.push(
                                    stripHTML(
                                        variation.value
                                    )
                                );
                            }
                        }
                    );
                }

                if (
                    !values.length &&
                    Array.isArray(item.item_data)
                ) {

                    item.item_data.forEach(
                        function (data) {

                            const value =
                                data.value ||
                                data.display ||
                                '';

                            if (value) {

                                values.push(
                                    stripHTML(
                                        value
                                    )
                                );
                            }
                        }
                    );
                }

                return values
                    .filter(Boolean)
                    .join(' / ');
            }


            /* =====================================================
             * PRODUCT CART RENDER
             * ===================================================== */

            function renderCart(root, cart) {

                if (
                    !cart ||
                    !Array.isArray(cart.items)
                ) {

                    root.innerHTML =
                        '<div class="ecommercecart-modern-cart-empty">' +
                            '<p class="ecommercecart-modern-cart-empty-title">' +
                                'Unable to load your bag' +
                            '</p>' +
                            '<p class="ecommercecart-modern-cart-empty-text">' +
                                'Please refresh and try again.' +
                            '</p>' +
                        '</div>';

                    return;
                }

if (!cart.items.length) {

    root.innerHTML =
        '<div class="ecommercecart-modern-cart-empty">' +

            '<svg ' +
                'class="ecommercecart-modern-cart-empty-icon" ' +
                'viewBox="0 0 24 24" ' +
                'width="48" ' +
                'height="48" ' +
                'fill="none" ' +
                'stroke="#250902" ' +
                'stroke-width="1.8" ' +
                'stroke-linecap="round" ' +
                'stroke-linejoin="round" ' +
                'style="display:block;margin:0 auto 20px;" ' +
                'aria-hidden="true">' +

                '<path d="M3 4h2l2.3 11.2a2 2 0 0 0 2 1.6h7.9a2 2 0 0 0 1.9-1.5L21 8H6.2" />' +
                '<circle cx="10" cy="20" r="1.2" />' +
                '<circle cx="18" cy="20" r="1.2" />' +

            '</svg>' +

            '<p class="ecommercecart-modern-cart-empty-title">' +
                'Your cart is empty' +
            '</p>' +

            '<p class="ecommercecart-modern-cart-empty-text">' +
                'Discover something you\'ll love.' +
            '</p>' +

            '<a ' +
                'class="ecommercecart-modern-cart-empty-button" ' +
                'href="' + window.GlissCartSettings.shopUrl + '">' +
                'Continue Shopping' +
            '</a>' +

        '</div>';

    return;
}

                let html =
                    '<div class="ecommercecart-modern-cart-list">';


                cart.items.forEach(
                    function (item) {

                        const image =
                            item.images &&
                            item.images.length
                                ? (
                                    item.images[0].thumbnail ||
                                    item.images[0].src
                                )
                                : '';

                        const imageAlt =
                            item.images &&
                            item.images.length &&
                            item.images[0].alt
                                ? item.images[0].alt
                                : item.name;

                        const variation =
                            getVariationText(item);

                        const price =
                            formatItemPrice(item);


                        html +=
                            '<div ' +
                            'class="ecommercecart-cart-item" ' +
                            'data-cart-item-key="' +
                            escapeHTML(item.key) +
                            '">';


                        /* IMAGE */

                        html +=
                            '<div class="ecommercecart-cart-item-image">';

                        if (image) {

                            html +=
                                '<img ' +
                                'src="' +
                                escapeHTML(image) +
                                '" ' +
                                'alt="' +
                                escapeHTML(imageAlt) +
                                '" ' +
                                'loading="eager" ' +
                                '>';
                        }

                        html +=
                            '</div>';


                        /* INFORMATION */

                        html +=
                            '<div class="ecommercecart-cart-item-info">';

                        html +=
                            '<div class="ecommercecart-cart-item-name">' +
                                escapeHTML(item.name) +
                            '</div>';


                        if (variation) {

                            html +=
                                '<div class="ecommercecart-cart-item-variation">' +
                                    escapeHTML(variation) +
                                '</div>';
                        }


                        html +=
                            '<div class="ecommercecart-cart-item-price">' +
                                escapeHTML(price) +
                            '</div>';


                        html +=
                            '<button ' +
                            'type="button" ' +
                            'class="ecommercecart-cart-remove" ' +
                            'data-cart-item-key="' +
                            escapeHTML(item.key) +
                            '" ' +
                            'aria-label="Remove ' +
                            escapeHTML(item.name) +
                            ' from your bag">' +
                                'Remove' +
                            '</button>';


                        html +=
                            '</div>';


                        /* QUANTITY */

                        html +=
                            '<div class="ecommercecart-cart-item-actions" ' +
                            'aria-label="Quantity for ' +
                            escapeHTML(item.name) +
                            '">';


                        html +=
                            '<button ' +
                            'type="button" ' +
                            'class="ecommercecart-cart-qty ecommercecart-cart-minus" ' +
                            'data-cart-item-key="' +
                            escapeHTML(item.key) +
                            '" ' +
                            'aria-label="Decrease quantity of ' +
                            escapeHTML(item.name) +
                            '">' +
                                '−' +
                            '</button>';


                        html +=
                            '<span ' +
                            'class="ecommercecart-cart-quantity" ' +
                            'aria-live="polite">' +
                                escapeHTML(item.quantity) +
                            '</span>';


                        html +=
                            '<button ' +
                            'type="button" ' +
                            'class="ecommercecart-cart-qty ecommercecart-cart-plus" ' +
                            'data-cart-item-key="' +
                            escapeHTML(item.key) +
                            '" ' +
                            'aria-label="Increase quantity of ' +
                            escapeHTML(item.name) +
                            '">' +
                                '+' +
                            '</button>';


                        html +=
                            '</div>';


                        html +=
                            '</div>';
                    }
                );


                html +=
                    '</div>';

                root.innerHTML = html;
            }


            /* =====================================================
             * SUMMARY RENDER
             * ===================================================== */

            function renderSummary(root, cart) {

                if (
                    !cart ||
                    !cart.totals
                ) {
                    return;
                }


                let itemCount = 0;

                if (
                    Array.isArray(cart.items)
                ) {

                    cart.items.forEach(
                        function (item) {

                            const quantity =
                                parseInt(
                                    item.quantity,
                                    10
                                );

                            if (!isNaN(quantity)) {
                                itemCount += quantity;
                            }
                        }
                    );
                }


                const itemLabel =
                    itemCount === 1
                        ? '1 item'
                        : itemCount + ' items';


                const subtotal =
                    formatMinorAmount(
                        cart.totals.total_items,
                        cart.totals
                    );


                root.innerHTML =
                    '<div class="ecommercecart-cart-summary-row">' +

                        '<div>' +

                            '<div class="ecommercecart-cart-summary-heading">' +
                                'Subtotal' +
                            '</div>' +

                            '<div ' +
                            'class="ecommercecart-cart-summary-meta">' +
                                escapeHTML(itemLabel) +
                            '</div>' +

                        '</div>' +

                        '<div ' +
                        'class="ecommercecart-cart-summary-total">' +
                            escapeHTML(subtotal) +
                        '</div>' +

                    '</div>';
            }


/* =====================================================
 * REFRESH
 * ===================================================== */

async function refreshEverything(passedCart = null) {
    const cartRoots =
        document.querySelectorAll(
            '.ecommercecart-modern-cart'
        );

    const summaryRoots =
        document.querySelectorAll(
            '.ecommercecart-cart-summary'
        );

    /*
     * We only need one cart request.
     *
     * The same cart response is then used for:
     * - Products
     * - Subtotal
     * - Continue button synchronization
     */

    let endpoint = '';

    if (cartRoots.length) {

        endpoint =
            cartRoots[0].dataset.cartEndpoint;

    } else if (summaryRoots.length) {

        endpoint =
            summaryRoots[0].dataset.cartEndpoint;
    }

    if (!endpoint) {
        return;
    }


    try {

        let cart = passedCart;

if (!cart) {

    let lastError = null;

    for (
        let attempt = 0;
        attempt < 2;
        attempt++
    ) {

        try {

            const response =
                await fetch(
                    endpoint,
                    {
                        method: 'GET',

                        credentials:
                            'same-origin',

                        cache:
                            'no-store'
                    }
                );


            if (!response.ok) {

                throw new Error(
                    'Cart request failed.'
                );
            }


            cart =
                await response.json();

            break;

        } catch (error) {

            lastError = error;


            if (attempt === 0) {

                await new Promise(
                    function (resolve) {

                        setTimeout(
                            resolve,
                            150
                        );

                    }
                );

            }

        }

    }


    if (!cart) {

        throw lastError ||
            new Error(
                'Cart request failed.'
            );

    }
}

        /*
         * Render products using
         * this exact cart response.
         */

        cartRoots.forEach(
            function (root) {

                renderCart(
                    root,
                    cart
                );

            }
        );


        /*
         * Render subtotal using
         * the SAME cart response.
         */

        summaryRoots.forEach(
            function (root) {

                renderSummary(
                    root,
                    cart
                );

            }
        );


        /*
         * Tell the Continue button
         * that the cart has finished
         * rendering.
         */

        let subtotal = '';

        if (
            cart &&
            cart.totals
        ) {

            subtotal =
                formatMinorAmount(
                    cart.totals.total_items,
                    cart.totals
                );
        }


       document.body.dispatchEvent(
    new CustomEvent(
        'ecommercecart_cart_rendered',
        {
            detail: {
                subtotal: subtotal,

                hasItems:
                    Array.isArray(
                        cart.items
                    ) &&
                    cart.items.length > 0
            }
        }
    )
);

    } catch (error) {

        console.error(
            'EcommerceCart Modern Cart Error:',
            error
        );


        cartRoots.forEach(
            function (root) {

                root.innerHTML =
                    '<div class="ecommercecart-modern-cart-empty">' +
                        '<p class="ecommercecart-modern-cart-empty-title">' +
                            'Unable to load your bag' +
                        '</p>' +
                        '<p class="ecommercecart-modern-cart-empty-text">' +
                            'Please refresh and try again.' +
                        '</p>' +
                    '</div>';

            }
        );
    }
}




/* =====================================================
 * OUR CART UPDATE EVENT
 * ===================================================== */

document.body.addEventListener(
    'ecommercecart_cart_updated',
    function (event) {

        const updatedCart =
            event.detail &&
            event.detail.cart;

        refreshEverything(
            updatedCart || null
        );

    }
);




/* =====================================================
 * TRADITIONAL WOO AJAX ADD
 * ===================================================== */

if (window.jQuery) {

    jQuery(document).on(
        'elementor/popup/show',
        function () {

            refreshEverything();

        }
    );
}

/* =====================================================
 * WOO BLOCKS ADD
 * ===================================================== */

document.body.addEventListener(
    'wc-blocks_added_to_cart',
    function () {

        setTimeout(
            refreshEverything,
            100
        );

    }
);


})(); 
