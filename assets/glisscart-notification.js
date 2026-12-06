    (function () {

        const cartApiUrl =
            window.GlissCartSettings.cartApiUrl;


        let notificationElement = null;

        let hideTimer = null;

        let processTimer = null;

        let previousCart = null;

        let lastShownSignature = '';

        let lastShownTime = 0;

        let ecommerceCartAudioContext = null;


        /* =====================================================
         * SOFT ADD-TO-CART POP SOUND
         * ===================================================== */

        function getEcommerceCartAudioContext() {

            const AudioContext =
                window.AudioContext ||
                window.webkitAudioContext;


            if (!AudioContext) {
                return null;
            }


            if (!ecommerceCartAudioContext) {

                try {

                    ecommerceCartAudioContext =
                        new AudioContext();

                } catch (error) {

                    return null;
                }
            }


            if (
                ecommerceCartAudioContext.state ===
                'suspended'
            ) {

                ecommerceCartAudioContext
                    .resume()
                    .catch(
                        function () {}
                    );
            }


            return ecommerceCartAudioContext;
        }


        /*
         * Unlock the audio context from a real user
         * interaction before the notification needs it.
         */

        function unlockEcommerceCartAudio() {

            getEcommerceCartAudioContext();

        }


        document.addEventListener(
            'pointerdown',
            function (event) {

                const target =
                    event.target;


                if (
                    !target ||
                    typeof target.closest !==
                        'function'
                ) {
                    return;
                }


                const trigger =
                    target.closest(
                        '.ajax_add_to_cart, ' +
                        '.add_to_cart_button, ' +
                        '.single_add_to_cart_button, ' +
                        'form.cart button[type="submit"], ' +
                        'form.cart input[type="submit"]'
                    );


                if (trigger) {

                    unlockEcommerceCartAudio();

                }

            },
            true
        );


        function playEcommerceCartPopSound() {

            try {

                const audioContext =
                    getEcommerceCartAudioContext();


                if (!audioContext) {
                    return;
                }


                const now =
                    audioContext.currentTime;


                const oscillator =
                    audioContext.createOscillator();


                const gainNode =
                    audioContext.createGain();


                oscillator.type =
                    'sine';


                oscillator.frequency.setValueAtTime(
                    520,
                    now
                );


                oscillator.frequency.exponentialRampToValueAtTime(
                    760,
                    now + 0.07
                );


                gainNode.gain.setValueAtTime(
                    0.0001,
                    now
                );


                gainNode.gain.exponentialRampToValueAtTime(
                    0.045,
                    now + 0.012
                );


                gainNode.gain.exponentialRampToValueAtTime(
                    0.0001,
                    now + 0.12
                );


                oscillator.connect(
                    gainNode
                );


                gainNode.connect(
                    audioContext.destination
                );


                oscillator.start(
                    now
                );


                oscillator.stop(
                    now + 0.13
                );

            } catch (error) {

                console.warn(
                    'EcommerceCart: Notification sound unavailable.'
                );

            }

        }


        /* =====================================================
         * CREATE NOTIFICATION
         * ===================================================== */

        function getNotificationElement() {

            if (notificationElement) {
                return notificationElement;
            }


            notificationElement =
                document.createElement('div');


            notificationElement.className =
                'ecommercecart-add-notification';


            notificationElement.setAttribute(
                'role',
                'status'
            );


            notificationElement.setAttribute(
                'aria-live',
                'polite'
            );


            notificationElement.innerHTML =

                '<div class="ecommercecart-add-notification-image">' +

                    '<img alt="">' +

                '</div>' +

                '<div class="ecommercecart-add-notification-copy">' +

                    '<span class="ecommercecart-add-notification-name"></span>' +

                    '<span class="ecommercecart-add-notification-separator">·</span>' +

                    '<span class="ecommercecart-add-notification-status">' +

                        'Added to your cart' +

                    '</span>' +

                '</div>';


            document.body.appendChild(
                notificationElement
            );


            return notificationElement;
        }


        /* =====================================================
         * SHOW NOTIFICATION
         * ===================================================== */

        function showNotification(item) {

            if (!item) {
                return;
            }


            const notification =
                getNotificationElement();


            const image =
                notification.querySelector(
                    '.ecommercecart-add-notification-image img'
                );


            const name =
                notification.querySelector(
                    '.ecommercecart-add-notification-name'
                );


            const imageUrl =
                item.images &&
                item.images.length &&
                (
                    item.images[0].thumbnail ||
                    item.images[0].src
                )
                    ? (
                        item.images[0].thumbnail ||
                        item.images[0].src
                    )
                    : '';


            name.textContent =
                item.name || 'Item';


            image.alt =
                item.name || '';


            if (imageUrl) {

                image.src =
                    imageUrl;

                image.style.display =
                    'block';

            } else {

                image.removeAttribute(
                    'src'
                );

                image.style.display =
                    'none';

            }


            notification.setAttribute(
                'aria-label',
                (
                    item.name ||
                    'Item'
                ) +
                ' added to your bag'
            );


            if (hideTimer) {

                clearTimeout(
                    hideTimer
                );

                hideTimer = null;
            }


            notification.classList.remove(
                'is-visible'
            );


            void notification.offsetWidth;


            requestAnimationFrame(
                function () {

                    notification.classList.add(
                        'is-visible'
                    );

                }
            );


            hideTimer =
                setTimeout(
                    function () {

                        notification.classList.remove(
                            'is-visible'
                        );

                    },
                    2700
                );
        }


        /* =====================================================
         * GET CURRENT CART
         * ===================================================== */

        async function getCurrentCart() {

            const response =
                await fetch(
                    cartApiUrl,
                    {
                        method: 'GET',

                        credentials:
                            'same-origin',

                        cache: 'no-store'
                    }
                );


            if (!response.ok) {

                throw new Error(
                    'Could not retrieve cart.'
                );
            }


            return await response.json();
        }


        /* =====================================================
         * FIND ADDED ITEM
         * ===================================================== */

        function findAddedItem(
            currentCart,
            productIds
        ) {

            const items =
                Array.isArray(
                    currentCart.items
                )
                    ? currentCart.items
                    : [];


            if (!items.length) {
                return null;
            }


            /*
             * Try the product / variation ID first.
             */

            if (
                Array.isArray(productIds) &&
                productIds.length
            ) {

                const matchedItem =
                    items.find(
                        function (item) {

                            return productIds.indexOf(
                                String(item.id)
                            ) !== -1;

                        }
                    );


                if (matchedItem) {
                    return matchedItem;
                }
            }


            /*
             * Compare against the previous cart.
             */

            if (previousCart) {

                const previousItems =
                    Array.isArray(
                        previousCart.items
                    )
                        ? previousCart.items
                        : [];


                const previousQuantities = {};


                previousItems.forEach(
                    function (item) {

                        previousQuantities[
                            item.key
                        ] =
                            parseInt(
                                item.quantity,
                                10
                            ) || 0;

                    }
                );


                const changedItems =
                    items.filter(
                        function (item) {

                            const currentQuantity =
                                parseInt(
                                    item.quantity,
                                    10
                                ) || 0;


                            const previousQuantity =
                                previousQuantities[
                                    item.key
                                ] || 0;


                            return (
                                !previousQuantities.hasOwnProperty(
                                    item.key
                                ) ||
                                currentQuantity >
                                    previousQuantity
                            );

                        }
                    );


                if (changedItems.length) {

                    return changedItems[
                        changedItems.length - 1
                    ];
                }


                return null;
            }


            return items[
                items.length - 1
            ] || null;
        }


        /* =====================================================
         * PROCESS ADD
         * ===================================================== */

        async function processAddToCart(
            productIds
        ) {

            try {

                const currentCart =
                    await getCurrentCart();


                const item =
                    findAddedItem(
                        currentCart,
                        productIds
                    );


                previousCart =
                    currentCart;


                if (!item) {
                    return;
                }


                const signature =
                    String(item.key) +
                    ':' +
                    String(item.quantity);


                const now =
                    Date.now();


                if (
                    signature ===
                        lastShownSignature &&
                    now -
                        lastShownTime <
                        1200
                ) {

                    return;
                }


                lastShownSignature =
                    signature;


                lastShownTime =
                    now;


                playEcommerceCartPopSound();


                showNotification(
                    item
                );


            } catch (error) {

                console.error(
                    'EcommerceCart Notification Error:',
                    error
                );

            }
        }


        /* =====================================================
         * PROCESS NORMAL SINGLE-PRODUCT ADD
         * ===================================================== */

        async function processPendingSingleProductAdd() {

            let rawCookie = null;


            /*
             * Find the temporary server-side cookie.
             */

            const cookies =
                document.cookie.split(';');


            cookies.forEach(
                function (cookie) {

                    const parts =
                        cookie.trim().split('=');


                    if (
                        parts[0] ===
                        'ecommercecart_pending_notification'
                    ) {

                        rawCookie =
                            parts.slice(1).join('=');

                    }

                }
            );


            if (!rawCookie) {
                return;
            }


            let pendingData = null;


            try {

                pendingData =
                    JSON.parse(
                        decodeURIComponent(
                            rawCookie
                        )
                    );

            } catch (error) {

                return;
            }


            if (
                !pendingData ||
                !pendingData.product_id
            ) {

                return;
            }


            /*
             * Ignore stale markers.
             */

            if (
                pendingData.timestamp &&
                (
                    Date.now() / 1000
                ) -
                    Number(
                        pendingData.timestamp
                    ) >
                    30
            ) {

                return;
            }


            try {

                const currentCart =
                    await getCurrentCart();


                const productId =
                    String(
                        pendingData.product_id
                    );


                const item =
                    Array.isArray(
                        currentCart.items
                    )
                        ? currentCart.items.find(
                            function (cartItem) {

                                return (
                                    String(
                                        cartItem.id
                                    ) ===
                                    productId
                                );

                            }
                        )
                        : null;


                /*
                 * The product was successfully added,
                 * so show our notification.
                 */

                if (item) {

                    showNotification(
                        item
                    );


                    /*
                     * Clear the marker only after
                     * the notification has been shown.
                     */

                    clearPendingNotificationCookie();

                }

            } catch (error) {

                console.error(
                    'EcommerceCart Pending Notification Error:',
                    error
                );

            }
        }


        /* =====================================================
         * CLEAR PENDING COOKIE
         * ===================================================== */

        function clearPendingNotificationCookie() {

            document.cookie =
                'ecommercecart_pending_notification=' +
                '; expires=Thu, 01 Jan 1970 00:00:00 GMT' +
                '; path=/';

        }


        /* =====================================================
         * QUEUE AJAX NOTIFICATION
         * ===================================================== */

        function queueNotification(
            productIds
        ) {

            if (processTimer) {

                clearTimeout(
                    processTimer
                );
            }


            processTimer =
                setTimeout(
                    function () {

                        processAddToCart(
                            productIds
                        );

                    },
                    100
                );
        }


        /* =====================================================
         * KEEP SNAPSHOT IN SYNC
         * ===================================================== */

        document.body.addEventListener(
            'ecommercecart_cart_updated',
            function (event) {

                if (
                    event.detail &&
                    event.detail.cart
                ) {

                    previousCart =
                        event.detail.cart;
                }

            }
        );


        /* =====================================================
         * STANDARD WOOCOMMERCE AJAX
         * ===================================================== */

        if (window.jQuery) {

            jQuery(document.body).on(
                'added_to_cart',
                function (
                    event,
                    fragments,
                    cartHash,
                    button
                ) {

                    const productIds = [];


                    if (button) {

                        const $button =
                            jQuery(button);


                        const productId =
                            $button.attr(
                                'data-product_id'
                            );


                        const variationId =
                            $button.attr(
                                'data-variation_id'
                            );


                        if (variationId) {

                            productIds.push(
                                String(
                                    variationId
                                )
                            );
                        }


                        if (productId) {

                            productIds.push(
                                String(
                                    productId
                                )
                            );
                        }

                    }


                    queueNotification(
                        productIds
                    );

                }
            );

        }


        /* =====================================================
         * WOOCOMMERCE BLOCKS
         * ===================================================== */

        document.body.addEventListener(
            'wc-blocks_added_to_cart',
            function () {

                queueNotification(
                    []
                );

            }
        );


        /* =====================================================
         * NORMAL SINGLE-PRODUCT ADD SOUND
         * ===================================================== */

        document.addEventListener(
            'submit',
            function (event) {

                const form =
                    event.target;


                if (
                    !form ||
                    !form.matches('form.cart')
                ) {
                    return;
                }


                /*
                 * Play immediately from the user's
                 * interaction because this form uses
                 * WooCommerce's normal page submission.
                 */

                playEcommerceCartPopSound();

            },
            true
        );


        /* =====================================================
         * INITIAL CART SNAPSHOT
         * ===================================================== */

        async function primeCartSnapshot() {

            try {

                previousCart =
                    await getCurrentCart();

            } catch (error) {

                previousCart =
                    null;

            }
        }


        /* =====================================================
         * INITIALIZE
         * ===================================================== */

        if (
            document.readyState ===
            'loading'
        ) {

            document.addEventListener(
                'DOMContentLoaded',
                function () {

                    primeCartSnapshot();

                    processPendingSingleProductAdd();

                }
            );

        } else {

            primeCartSnapshot();

            processPendingSingleProductAdd();

        }

    })();

    
