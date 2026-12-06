    document.addEventListener('click', async function(event) {

        const removeButton =
            event.target.closest('.ecommercecart-cart-remove');

        if (!removeButton) {
            return;
        }

        event.preventDefault();

        const cartItemKey =
            removeButton.getAttribute(
                'data-cart-item-key'
            );

        if (!cartItemKey) {
            console.error(
                'EcommerceCart: Cart item key is missing.'
            );

            return;
        }


        /* =====================================================
         * PREVENT DOUBLE CLICKS
         * ===================================================== */

        if (removeButton.disabled) {
            return;
        }

        removeButton.disabled = true;
        removeButton.textContent = 'Removing…';


        /*
         * Keep this outside the try block so the catch block
         * can safely restore the UI if the request fails.
         */

        let removingLastItem = false;


        try {

            /*
             * First get the current cart.
             * WooCommerce returns a fresh Store API nonce
             * in the response headers.
             */

            const cartResponse =
                await fetch(
                    window.GlissCartSettings.cartApiUrl,
                    {
                        method: 'GET',
                        credentials: 'same-origin'
                    }
                );


            if (!cartResponse.ok) {
                throw new Error(
                    'Could not read the WooCommerce cart.'
                );
            }


            const currentCart =
                await cartResponse.json();


            const nonce =
                cartResponse.headers.get('Nonce');


            if (!nonce) {
                throw new Error(
                    'WooCommerce Store API nonce was not returned.'
                );
            }


            /*
             * Check whether this is the LAST item.
             */

            const currentItems =
                Array.isArray(currentCart.items)
                    ? currentCart.items
                    : [];

            removingLastItem =
                currentItems.length === 1;


            /* =================================================
             * FIND THE ITEM IMMEDIATELY
             * ================================================= */

            const cartItem =
                document.querySelector(
                    '.ecommercecart-cart-item[data-cart-item-key="' +
                    CSS.escape(cartItemKey) +
                    '"]'
                );


            /* =================================================
             * OPTIMISTIC UI
             *
             * Make the item disappear immediately.
             * WooCommerce is updated in the background.
             * ================================================= */

            if (cartItem) {

                cartItem.style.opacity = '0';
                cartItem.style.transition =
                    'opacity 160ms ease';

                setTimeout(function() {

                    if (cartItem) {
                        cartItem.remove();
                    }

                }, 160);
            }


                       /* =================================================
             * LAST ITEM
             *
             * Hide subtotal + footer + divider immediately.
             * ================================================= */

            if (removingLastItem) {

                const footer =
                    document.querySelector(
                        '.ecommercecart-cart-footer'
                    );

                if (footer) {

                    footer.style.display = 'none';
                    footer.style.visibility = 'hidden';
                }


                const summary =
                    document.querySelector(
                        '.ecommercecart-cart-summary-container'
                    );

                if (summary) {

                    summary.style.display = 'none';
                    summary.style.visibility = 'hidden';
                }


                const divider =
                    document.querySelector(
                        '.ecommercecart-cart-summary-divider'
                    );

                if (divider) {

                    divider.style.display = 'none';
                    divider.style.visibility = 'hidden';
                }
            }


            /*
             * Remove the selected cart item from WooCommerce.
             */

            const removeResponse =
                await fetch(
                    window.GlissCartSettings.removeItemUrl
                    + '?key=' +
                    encodeURIComponent(cartItemKey),
                    {
                        method: 'POST',
                        credentials: 'same-origin',
                        headers: {
                            'Nonce': nonce
                        }
                    }
                );


            const data =
                await removeResponse.json();


            if (!removeResponse.ok) {
                throw new Error(
                    data.message ||
                    'WooCommerce could not remove the item.'
                );
            }


            /*
             * Save the refreshed nonce returned by WooCommerce.
             */

            if (
                removeResponse.headers.get('Nonce')
            ) {

                window.ecommercecartNonce =
                    removeResponse.headers.get('Nonce');
            }


            /*
             * Notify the renderer that the cart changed.
             */

           document.body.dispatchEvent(
    new CustomEvent(
        'ecommercecart_cart_updated',
        {
            detail: {
                cart: data
            }
        }
    )
);


        } catch (error) {

            console.error(
                'EcommerceCart Remove Error:',
                error
            );


            /*
             * If removal failed, restore the UI.
             */

            if (removingLastItem) {

                const footer =
                    document.querySelector(
                        '.ecommercecart-cart-footer'
                    );

                if (footer) {

                    footer.style.display = '';
                    footer.style.visibility =
                        'visible';
                }


                const summary =
                    document.querySelector(
                        '.ecommercecart-cart-summary-container'
                    );

                if (summary) {

                    summary.style.display = '';
                    summary.style.visibility =
                        'visible';
                }
            }


            /*
             * Restore the cart item if the WooCommerce
             * request failed.
             */

            const existingItem =
                document.querySelector(
                    '.ecommercecart-cart-item[data-cart-item-key="' +
                    CSS.escape(cartItemKey) +
                    '"]'
                );

            if (!existingItem) {

                /*
                 * The renderer will restore the correct
                 * cart state when we request a refresh.
                 */

                document.body.dispatchEvent(
                    new CustomEvent(
                        'ecommercecart_cart_updated'
                    )
                );
            }


            removeButton.disabled = false;
            removeButton.textContent = 'Remove';


            alert(
                'We could not remove this item. Please try again.'
            );
        }

    });
    
