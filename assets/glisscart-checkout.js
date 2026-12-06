    (function () {

        /* =====================================================
         * UPDATE CHECKOUT BUTTON
         * ===================================================== */

        function updateCheckoutButton( amount ) {

            const button = document.querySelector(
                '.ecommercecart-cart-checkout-button .elementor-button'
            );

            if (!button) {
                return;
            }

            const buttonText = button.querySelector(
                '.elementor-button-text'
            );

            if (!buttonText) {
                return;
            }


            /*
             * If the cart is empty, remove the amount.
             */

            if (!amount) {

                buttonText.innerHTML =
                    '<span class="ecommercecart-checkout-label">' +
                        'Continue' +
                    '</span>';

                return;
            }


            /*
             * Cart has items.
             */

            buttonText.innerHTML =
                '<span class="ecommercecart-checkout-label">' +
                    'Continue' +
                '</span>' +

                '<span class="ecommercecart-checkout-total">' +
                    amount +
                '</span>';
        }


        /* =====================================================
         * CART FINISHED RENDERING
         * ===================================================== */

        document.body.addEventListener(
            'ecommercecart_cart_rendered',
            function (event) {

                const hasItems =
                    event.detail &&
                    event.detail.hasItems;


                /* =================================================
                 * CART FOOTER
                 * ================================================= */

                const footer =
                    document.querySelector(
                        '.ecommercecart-cart-footer'
                    );

                if (footer) {

                    if (hasItems) {

                        footer.style.display = '';
                        footer.style.visibility =
                            'visible';

                    } else {

                        footer.style.display = 'none';
                        footer.style.visibility =
                            'hidden';

                    }
                }


                /* =================================================
                 * CART SUBTOTAL
                 * ================================================= */

                const summary =
                    document.querySelector(
                        '.ecommercecart-cart-summary-container'
                    );

                if (summary) {

                    if (hasItems) {

                        summary.style.display = '';
                        summary.style.visibility =
                            'visible';

                    } else {

                        summary.style.display = 'none';
                        summary.style.visibility =
                            'hidden';

                    }
                }


                /* =================================================
                 * CART SUMMARY DIVIDER
                 * ================================================= */

                const divider =
                    document.querySelector(
                        '.ecommercecart-cart-summary-divider'
                    );

                if (divider) {

                    if (hasItems) {

                        divider.style.display = '';
                        divider.style.visibility =
                            'visible';

                    } else {

                        divider.style.display = 'none';
                        divider.style.visibility =
                            'hidden';

                    }
                }


                /* =================================================
                 * UPDATE CONTINUE BUTTON AMOUNT
                 * ================================================= */

                const amount =
                    event.detail &&
                    event.detail.subtotal
                        ? event.detail.subtotal
                        : '';

                updateCheckoutButton(
                    amount
                );

            }
        );


        /* =====================================================
         * ELEMENTOR POPUP OPEN
         * ===================================================== */

        if (window.jQuery) {

            jQuery(document).on(
                'elementor/popup/show',
                function () {

                    /*
                     * Hide the footer immediately while
                     * the cart state is being determined.
                     */

                    const footer =
                        document.querySelector(
                            '.ecommercecart-cart-footer'
                        );

                    if (footer) {

                        footer.style.visibility =
                            'hidden';
                    }


                    /*
                     * Hide the subtotal immediately while
                     * the cart state is being determined.
                     */

                    const summary =
                        document.querySelector(
                            '.ecommercecart-cart-summary-container'
                        );

                    if (summary) {

                        summary.style.visibility =
                            'hidden';
                    }


                    /*
                     * Hide the subtotal divider immediately while
                     * the cart state is being determined.
                     */

                    const divider =
                        document.querySelector(
                            '.ecommercecart-cart-summary-divider'
                        );

                    if (divider) {

                        divider.style.visibility =
                            'hidden';
                    }


                    /*
                     * The renderer normally refreshes when
                     * the popup opens. This simply reads the
                     * already-rendered subtotal if available.
                     */

                    setTimeout(
                        function () {

                            const subtotal =
                                document.querySelector(
                                    '.ecommercecart-cart-summary-total'
                                );

                            const amount =
                                subtotal
                                    ? subtotal.textContent.trim()
                                    : '';

                            updateCheckoutButton(
                                amount
                            );

                        },
                        150
                    );

                }
            );
        }


        /* =====================================================
         * CHECKOUT REDIRECT
         * ===================================================== */

        document.addEventListener(
            'click',
            function (event) {

                const checkoutButton =
                    event.target.closest(
                        '.ecommercecart-cart-checkout-button'
                    );

                if (!checkoutButton) {
                    return;
                }

                event.preventDefault();

                window.location.href =
                    window.GlissCartSettings.checkoutUrl;
            }
        );

    })();
    
