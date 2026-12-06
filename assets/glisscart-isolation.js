(function () {
    'use strict';

    var modalSelector = '.elementor-popup-modal';
    var cartMarkerSelector = '.ecommercecart-cart-products';

    function markModal(modal) {
        if (!modal || !modal.querySelector) {
            return;
        }

        if (modal.querySelector(cartMarkerSelector)) {
            modal.classList.add('commerce-cart-isolated-modal');
        }
    }

    function scanNode(node) {
        if (!node || node.nodeType !== 1) {
            return;
        }

        if (node.matches && node.matches(modalSelector)) {
            markModal(node);
        }

        if (node.closest) {
            markModal(node.closest(modalSelector));
        }

        if (node.querySelectorAll) {
            node.querySelectorAll(modalSelector).forEach(markModal);
        }
    }

    function scanDocument() {
        document.querySelectorAll(modalSelector).forEach(markModal);
    }

    function init() {
        scanDocument();

        if (document.documentElement && window.MutationObserver) {
            var observer = new MutationObserver(function (records) {
                records.forEach(function (record) {
                    record.addedNodes.forEach(scanNode);
                });
            });

            observer.observe(document.documentElement, {
                childList: true,
                subtree: true
            });
        }

        if (window.jQuery) {
            window.jQuery(document).on('elementor/popup/show', function () {
                window.requestAnimationFrame(scanDocument);
            });
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init, { once: true });
    } else {
        init();
    }
}());
