    document.addEventListener('click', async function(event) {

        const quantityButton = event.target.closest('.ecommercecart-cart-qty');

        if (!quantityButton) {
            return;
        }

        event.preventDefault();

        const cartItemKey = quantityButton.getAttribute('data-cart-item-key');
        const isPlus = quantityButton.classList.contains('ecommercecart-cart-plus');
        const isMinus = quantityButton.classList.contains('ecommercecart-cart-minus');

        if (!cartItemKey || (!isPlus && !isMinus)) {
            return;
        }

        const cartItem = quantityButton.closest('.ecommercecart-cart-item');
        const quantityElement = cartItem
            ? cartItem.querySelector('.ecommercecart-cart-quantity')
            : null;

        if (!quantityElement) {
            return;
        }

        // Prevent multiple requests at the same time.
        const buttons = cartItem.querySelectorAll('.ecommercecart-cart-qty');

        buttons.forEach(button => {
            button.disabled = true;
        });

        try {

            /*
             * Get the current cart and a valid Store API nonce.
             */
            const cartResponse = await fetch(
                window.GlissCartSettings.cartApiUrl,
                {
                    method: 'GET',
                    credentials: 'same-origin'
                }
            );

            if (!cartResponse.ok) {
                throw new Error('Could not retrieve the cart.');
            }

            const cartData = await cartResponse.json();

            const nonce = cartResponse.headers.get('Nonce');

            if (!nonce) {
                throw new Error('WooCommerce Store API nonce is missing.');
            }

            /*
             * Find this specific cart item.
             */
            const currentItem = cartData.items.find(
                item => item.key === cartItemKey
            );

            if (!currentItem) {
                throw new Error('Cart item could not be found.');
            }

            let currentQuantity = parseInt(
                currentItem.quantity,
                10
            );

            if (isNaN(currentQuantity)) {
                currentQuantity = 1;
            }

            /*
             * Determine the new quantity.
             */
            let newQuantity = isPlus
                ? currentQuantity + 1
                : currentQuantity - 1;

            /*
             * Never allow quantity below WooCommerce's minimum.
             */
            const minimum = currentItem.quantity_limits &&
                            currentItem.quantity_limits.minimum
                ? parseInt(
                    currentItem.quantity_limits.minimum,
                    10
                )
                : 1;

            const maximum = currentItem.quantity_limits &&
                            currentItem.quantity_limits.maximum
                ? parseInt(
                    currentItem.quantity_limits.maximum,
                    10
                )
                : 9999;

            newQuantity = Math.max(
                minimum,
                Math.min(newQuantity, maximum)
            );

            /*
             * If minus was pressed at the minimum quantity,
             * do nothing.
             */
            if (newQuantity === currentQuantity) {
                buttons.forEach(button => {
                    button.disabled = false;
                });

                return;
            }

            /*
             * Update the WooCommerce cart item.
             */
            const updateUrl =
                window.GlissCartSettings.updateItemUrl
                + '?key='
                + encodeURIComponent(cartItemKey)
                + '&quantity='
                + encodeURIComponent(newQuantity);

            const updateResponse = await fetch(
                updateUrl,
                {
                    method: 'POST',
                    credentials: 'same-origin',
                    headers: {
                        'Nonce': nonce
                    }
                }
            );

            const updatedCart = await updateResponse.json();

            if (!updateResponse.ok) {
                throw new Error(
                    updatedCart.message ||
                    'WooCommerce could not update the quantity.'
                );
            }

            /*
             * Update the visible quantity.
             */
            const updatedItem = updatedCart.items.find(
                item => item.key === cartItemKey
            );

            if (updatedItem) {
                quantityElement.textContent =
                    updatedItem.quantity;
            }

            /*
             * Keep the latest nonce available.
             */
            const newNonce = updateResponse.headers.get('Nonce');

            if (newNonce) {
                window.ecommercecartNonce = newNonce;
            }

            /*
             * Tell other EcommerceCart cart code that the cart changed.
             */
            document.body.dispatchEvent(
                new CustomEvent('ecommercecart_cart_updated', {
                    detail: updatedCart
                })
            );

        } catch (error) {

            console.error(
                'EcommerceCart Quantity Error:',
                error
            );

            alert(
                'We could not update the quantity. Please try again.'
            );

        } finally {

            buttons.forEach(button => {
                button.disabled = false;
            });
        }

    });
    
