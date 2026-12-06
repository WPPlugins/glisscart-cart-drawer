    (function () {


        const cartApiUrl =
            window.GlissCartSettings.cartApiUrl;


        /* =====================================================
         * LIVE CART COUNT
         * ===================================================== */

        function createBadges() {

            const cartIcons =
                document.querySelectorAll(
                    '.ecommercecart-cart-icon'
                );


            cartIcons.forEach(
                function (icon) {

                    if (
                        !icon.querySelector(
                            '.ecommercecart-cart-count-badge'
                        )
                    ) {

                        const badge =
                            document.createElement('span');


                        badge.className =
                            'ecommercecart-cart-count-badge is-empty';


                        badge.setAttribute(
                            'aria-hidden',
                            'true'
                        );


                        icon.appendChild(badge);
                    }

                }
            );
        }


        function updateBadges(count) {

            createBadges();


            const badges =
                document.querySelectorAll(
                    '.ecommercecart-cart-count-badge'
                );


            badges.forEach(
                function (badge) {

                    badge.textContent =
                        count;


                    badge.classList.toggle(
                        'is-empty',
                        count < 1
                    );

                }
            );
        }


        async function refreshCartCount() {

            try {

                const response =
                    await fetch(
                        cartApiUrl,
                        {
                            method: 'GET',
                            credentials: 'same-origin',
                            cache: 'no-store'
                        }
                    );


                if (!response.ok) {

                    throw new Error(
                        'Could not retrieve cart.'
                    );
                }


                const cart =
                    await response.json();


                let count = 0;


                if (
                    Array.isArray(
                        cart.items
                    )
                ) {

                    cart.items.forEach(
                        function (item) {

                            const quantity =
                                parseInt(
                                    item.quantity,
                                    10
                                );


                            if (
                                !isNaN(quantity)
                            ) {

                                count +=
                                    quantity;
                            }

                        }
                    );
                }


                updateBadges(count);


            } catch (error) {

                console.error(
                    'EcommerceCart Count Error:',
                    error
                );

            }
        }


        document.addEventListener(
            'DOMContentLoaded',
            function () {

                createBadges();

                refreshCartCount();

            }
        );


        document.body.addEventListener(
            'ecommercecart_cart_updated',
            refreshCartCount
        );


        if (window.jQuery) {

            jQuery(document.body).on(
                'added_to_cart',
                refreshCartCount
            );

        }


        document.body.addEventListener(
            'wc-blocks_added_to_cart',
            refreshCartCount
        );


        /* =====================================================
         * OPEN CART AFTER ADD TO CART
         * ===================================================== */

        function ecommercecartGetPopupId() {

            const popupRoots =
                document.querySelectorAll(
                    '.elementor-location-popup'
                );


            for (
                let i = 0;
                i < popupRoots.length;
                i++
            ) {

                if (
                    popupRoots[i].querySelector(
                        '.ecommercecart-cart-popup'
                    )
                ) {

                    const popupId =
                        popupRoots[i].getAttribute(
                            'data-elementor-id'
                        );


                    if (popupId) {

                        return popupId;
                    }
                }
            }


            return null;
        }


        function openEcommerceCart() {

            const popupId =
                ecommercecartGetPopupId();


            if (
                popupId &&
                typeof elementorProFrontend !== 'undefined' &&
                elementorProFrontend.modules &&
                elementorProFrontend.modules.popup
            ) {

                elementorProFrontend.modules.popup.showPopup(
                    {
                        id: popupId
                    }
                );

            } else {

                console.warn(
                    'EcommerceCart: Cart popup could not be found.'
                );

            }
        }


        if (window.jQuery) {

            jQuery(document.body).on(
                'added_to_cart',
                function () {

                    setTimeout(
                        openEcommerceCart,
                        150
                    );

                }
            );

        }


        document.body.addEventListener(
            'wc-blocks_added_to_cart',
            function () {

                setTimeout(
                    openEcommerceCart,
                    150
                );

            }
        );


        /* =====================================================
         * MOBILE SWIPE-DOWN TO CLOSE CART
         * ===================================================== */

        function initializeSwipeClose() {

            if (
                !window.matchMedia(
                    '(max-width: 767px)'
                ).matches
            ) {

                return;
            }


            const handles =
                document.querySelectorAll(
                    '.ecommercecart-cart-handle'
                );


            handles.forEach(
                function (handle) {

                    /*
                     * Prevent duplicate listeners.
                     */

                    if (
                        handle.dataset
                            .ecommercecartSwipeReady ===
                        'true'
                    ) {

                        return;
                    }


                    handle.dataset
                        .ecommercecartSwipeReady =
                        'true';


                    let startY = 0;
                    let currentY = 0;

                    let dragging = false;

                    let popupContent = null;


                    /* =================================================
                     * POINTER DOWN
                     * ================================================= */

                    handle.addEventListener(
                        'pointerdown',
                        function (event) {

                            if (
                                event.isPrimary === false
                            ) {

                                return;
                            }


                            startY =
                                event.clientY;


                            currentY =
                                startY;


                            dragging =
                                true;


                            /*
                             * Find the real Elementor modal.
                             */

                            const modal =
                                handle.closest(
                                    '.elementor-popup-modal'
                                );


                            /*
                             * The modal contains
                             * .dialog-widget-content.
                             */

                            popupContent =
                                modal
                                    ? modal.querySelector(
                                        '.dialog-widget-content'
                                    )
                                    : null;


                            if (popupContent) {

                                popupContent.style.transition =
                                    'none';

                            }


                            /*
                             * Capture the pointer so that
                             * dragging continues reliably.
                             */

                            if (
                                handle.setPointerCapture
                            ) {

                                try {

                                    handle.setPointerCapture(
                                        event.pointerId
                                    );

                                } catch (error) {

                                    // Ignore pointer capture errors.

                                }
                            }

                        }
                    );


                    /* =================================================
                     * POINTER MOVE
                     * ================================================= */

                    handle.addEventListener(
                        'pointermove',
                        function (event) {

                            if (!dragging) {

                                return;
                            }


                            currentY =
                                event.clientY;


                            let distance =
                                currentY - startY;


                            /*
                             * Only allow downward movement.
                             */

                            if (
                                distance <= 0
                            ) {

                                return;
                            }


                            /*
                             * Do not allow the drawer to
                             * move farther than the viewport.
                             */

                            distance =
                                Math.min(
                                    distance,
                                    window.innerHeight
                                );


                            if (popupContent) {

                                popupContent.style.transform =
                                    'translateY(' +
                                    distance +
                                    'px)';

                            }

                        }
                    );


                    /* =================================================
                     * POINTER UP
                     * ================================================= */

                    handle.addEventListener(
                        'pointerup',
                        function (event) {

                            if (!dragging) {

                                return;
                            }


                            dragging =
                                false;


                            currentY =
                                event.clientY;


                            const distance =
                                currentY - startY;


                            const shouldClose =
                                distance >= 80;


                            if (shouldClose) {

                                closeEcommerceCart(
                                    popupContent
                                );

                            } else {

                                /*
                                 * Not enough movement.
                                 * Snap the drawer back.
                                 */

                                if (popupContent) {

                                    popupContent.style.transition =
                                        'transform 220ms ease';


                                    popupContent.style.transform =
                                        'translateY(0)';


                                    setTimeout(
                                        function () {

                                            if (
                                                popupContent
                                            ) {

                                                popupContent.style.transition =
                                                    '';

                                                popupContent.style.transform =
                                                    '';

                                            }

                                        },
                                        240
                                    );
                                }
                            }


                            /*
                             * Release pointer capture.
                             */

                            if (
                                handle.releasePointerCapture
                            ) {

                                try {

                                    handle.releasePointerCapture(
                                        event.pointerId
                                    );

                                } catch (error) {

                                    // Ignore pointer capture errors.

                                }
                            }

                        }
                    );


                    /* =================================================
                     * POINTER CANCEL
                     * ================================================= */

                    handle.addEventListener(
                        'pointercancel',
                        function () {

                            if (!dragging) {

                                return;
                            }


                            dragging =
                                false;


                            /*
                             * Return the drawer to
                             * its original position.
                             */

                            if (popupContent) {

                                popupContent.style.transition =
                                    'transform 220ms ease';


                                popupContent.style.transform =
                                    'translateY(0)';


                                setTimeout(
                                    function () {

                                        if (
                                            popupContent
                                        ) {

                                            popupContent.style.transition =
                                                '';

                                            popupContent.style.transform =
                                                '';

                                        }

                                    },
                                    240
                                );
                            }

                        }
                    );

                }
            );
        }


        /* =====================================================
         * CLOSE CART
         * ===================================================== */

        function closeEcommerceCart(
            popupContent
        ) {

            if (!popupContent) {

                return;
            }


            /*
             * Completely slide the cart down first.
             */

            popupContent.style.transition =
                'transform 220ms ease';


            popupContent.style.transform =
                'translateY(100%)';


            /*
             * Wait for the animation to finish,
             * then use Elementor's normal close action.
             */

            setTimeout(
                function () {

                    let closeLink = null;


                    /*
                     * Find Elementor's normal X close
                     * action inside the popup.
                     */

                    closeLink =
                        popupContent.querySelector(
                            'a[href*="popup%3Aclose"],' +
                            'a[href*="popup:close"]'
                        );


                    if (closeLink) {

                        closeLink.click();

                        return;
                    }


                    /*
                     * Fallback:
                     * find the popup and trigger
                     * Elementor's hide event.
                     */

                    const modal =
                        popupContent.closest(
                            '.elementor-popup-modal'
                        );


                    const popupRoot =
                        modal
                            ? modal.querySelector(
                                '.elementor-location-popup'
                            )
                            : null;


                    const popupId =
                        popupRoot
                            ? popupRoot.getAttribute(
                                'data-elementor-id'
                            )
                            : null;


                    if (
                        popupId &&
                        window.jQuery
                    ) {

                        jQuery(document).trigger(
                            'elementor/popup/hide',
                            [
                                popupId
                            ]
                        );

                    }

                },
                220
            );
        }

		        /* =====================================================
         * PREMIUM MOBILE CART OPEN
         * ===================================================== */

        function animateEcommerceCartOpen() {

            if (
                !window.matchMedia(
                    '(max-width: 767px)'
                ).matches
            ) {
                return;
            }


            const modals =
                document.querySelectorAll(
                    '.elementor-popup-modal'
                );


            modals.forEach(
                function (modal) {

                    const cartRoot =
                        modal.querySelector(
                            '.ecommercecart-cart-popup'
                        );


                    if (!cartRoot) {
                        return;
                    }


                    /*
                     * Start slightly below the final position.
                     */

                    cartRoot.style.transition =
                        'none';

                    cartRoot.style.transform =
                        'translateY(18px)';


                    /*
                     * Force the starting position to render.
                     */

                    void cartRoot.offsetHeight;


                    /*
                     * Premium 200ms slide-up.
                     */

                    requestAnimationFrame(
                        function () {

                            cartRoot.style.transition =
                                'transform 200ms cubic-bezier(0.22, 1, 0.36, 1)';

                            cartRoot.style.transform =
                                'translateY(0)';

                        }
                    );


                    /*
                     * Remove inline animation styles after
                     * the opening animation finishes.
                     */

                    setTimeout(
    function () {

        resetEcommerceCartPosition();

        animateEcommerceCartOpen();

        initializeSwipeClose();

    },
    100
);

                }
            );
        }


        /* =====================================================
         * RESET CART POSITION
         * ===================================================== */

        function resetEcommerceCartPosition() {


            const modals =
                document.querySelectorAll(
                    '.elementor-popup-modal'
                );


            modals.forEach(
                function (modal) {

                    const cartRoot =
                        modal.querySelector(
                            '.ecommercecart-cart-popup'
                        );


                    if (!cartRoot) {

                        return;
                    }


                    const popupContent =
                        cartRoot.closest(
                            '.dialog-widget-content'
                        );


                    if (popupContent) {

                        popupContent.style.transition =
                            '';


                        popupContent.style.transform =
                            '';

                    }

                }
            );
        }


        /* =====================================================
         * ELEMENTOR POPUP OPEN
         * ===================================================== */

        if (window.jQuery) {

            jQuery(document).on(
                'elementor/popup/show',
                function () {

                    /*
                     * Reset any previous swipe position
                     * before initializing the handle.
                     */

                    setTimeout(
                        function () {

                            resetEcommerceCartPosition();

                            initializeSwipeClose();

                        },
                        100
                    );

                }
            );


            /*
             * Clear the transform after Elementor
             * finishes hiding the popup.
             */

            jQuery(document).on(
                'elementor/popup/hide',
                function () {

                    setTimeout(
                        function () {

                            resetEcommerceCartPosition();

                        },
                        350
                    );

                }
            );

        }


        /*
         * Try to initialize immediately as well.
         */

        initializeSwipeClose();


    })();

    
