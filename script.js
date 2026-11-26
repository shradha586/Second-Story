
document.addEventListener("DOMContentLoaded", () => {

    /* =================================================
       SECOND STORY: MAIN SETUP
    ================================================= */

    const $ = (selector, parent = document) =>
        parent.querySelector(selector);

    const $$ = (selector, parent = document) =>
        [...parent.querySelectorAll(selector)];

    const money = value =>
        "₹" + Number(value || 0).toLocaleString("en-IN");

    const readStorage = (key, fallback = []) => {
        try {
            return JSON.parse(localStorage.getItem(key)) || fallback;
        } catch {
            return fallback;
        }
    };

    const saveStorage = (key, value) => {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch {
            console.warn("Browser storage is unavailable.");
        }
    };


    /* =================================================
       PRODUCT DATA
    ================================================= */

    const productCards = $$(".product-card");

    function getProduct(card) {
        const image = $("img", card);
        const nameElement = $("h3", card);
        const priceElement = $(".product-price", card);

        return {
            id: card.dataset.productId || "",
            name: card.dataset.name || nameElement?.textContent.trim() || "Vintage Find",
            category: card.dataset.category || "Other",
            type: card.dataset.type || "Not specified",
            price: Number(card.dataset.price || 0),
            brand: card.dataset.brand || "Not specified",
            color: card.dataset.color || "Not specified",
            condition: card.dataset.condition || "Not specified",
            material: card.dataset.material || "Not specified",
            era: card.dataset.era || "Not specified",
            size: card.dataset.size || "",
            sizes: (card.dataset.sizes || card.dataset.size || "")
                .split(",").map(s => s.trim()).filter(Boolean),
            dial: card.dataset.dial || "Not specified",
            strap: card.dataset.strap || "Not specified",
            working: card.dataset.working || "Not specified",
            measurements: card.dataset.measurements || "Not specified",
            availability: card.dataset.availability || "In Stock",
            image: image?.getAttribute("src") || "",
            imageAlt: image?.alt || "Vintage product",
            description: card.dataset.description || $("p", card)?.textContent.trim() || "A special find from the Second Story archive.",
            card
        };
    }

    let products = productCards
        .map(getProduct)
        .filter(product => product.id);

    function findProduct(id) {
        return products.find(product => product.id === id);
    }


    /* =================================================
       WISHLISTS
    ================================================= */

    let wishlist = readStorage("secondStoryWishlist");
    let diwaliWishlist = readStorage("secondStoryDiwaliWishlist");

    const wishlistContainer = $("#wishlist-products");
    const diwaliContainer = $("#diwali-wishlist-products");

    function addUnique(array, productId) {
        if (!array.includes(productId)) {
            array.push(productId);
        }
    }

    function createWishlistCard(product, type) {
        const article = document.createElement("article");
        article.className = "product-card";

        const image = document.createElement("img");
        image.src = product.image;
        image.alt = product.imageAlt;

        const title = document.createElement("h3");
        title.textContent = product.name;

        const price = document.createElement("p");
        price.textContent = money(product.price);

        const remove = document.createElement("button");
        remove.type = "button";
        remove.textContent = "REMOVE";
        remove.className = "add-to-bag";
        remove.addEventListener("click", () => {
            if (type === "normal") {
                wishlist = wishlist.filter(id => id !== product.id);
                saveStorage("secondStoryWishlist", wishlist);
            } else {
                diwaliWishlist = diwaliWishlist.filter(id => id !== product.id);
                saveStorage("secondStoryDiwaliWishlist", diwaliWishlist);
            }

            renderWishlists();
            updateHeartButtons();
        });

        article.append(image, title, price, remove);
        return article;
    }

    function renderWishlist(container, list, type, emptyMessage) {
        if (!container) return;

        container.replaceChildren();

        const savedProducts = list
            .map(findProduct)
            .filter(Boolean);

        if (savedProducts.length === 0) {
            const message = document.createElement("p");
            message.className = type === "normal"
                ? "empty-wishlist"
                : "empty-diwali-wishlist";
            message.textContent = emptyMessage;
            container.appendChild(message);
            return;
        }

        savedProducts.forEach(product => {
            container.appendChild(createWishlistCard(product, type));
        });
    }

    function renderWishlists() {
        renderWishlist(
            wishlistContainer,
            wishlist,
            "normal",
            "Your wishlist is waiting for its first favourite."
        );

        renderWishlist(
            diwaliContainer,
            diwaliWishlist,
            "diwali",
            "Your festive wishlist is waiting for something special."
        );
    }

    function updateHeartButtons() {
        $$(".wishlist-add").forEach(button => {
            const card = button.closest(".product-card");
            const id = card?.dataset.productId;

            const saved = wishlist.includes(id);

            button.classList.toggle("is-saved", saved);
            button.textContent = saved ? "♥" : "♡";
            button.setAttribute(
                "aria-label",
                saved ? "Remove from wishlist" : "Add to wishlist"
            );
        });
    }

    function toggleWishlist(productId) {
        if (wishlist.includes(productId)) {
            wishlist = wishlist.filter(id => id !== productId);
        } else {
            addUnique(wishlist, productId);
        }

        saveStorage("secondStoryWishlist", wishlist);
        renderWishlists();
        updateHeartButtons();
    }

    function addToDiwaliWishlist(productId) {
        addUnique(diwaliWishlist, productId);
        saveStorage("secondStoryDiwaliWishlist", diwaliWishlist);
        renderWishlists();

        alert("Added to your Diwali Wishlist! 🪔");
    }

    renderWishlists();
    updateHeartButtons();


    /* =================================================
       PRODUCT DETAILS POP-UP
    ================================================= */

    const productDialog = $("#product-details-dialog");
    let selectedProduct = null;

    function setField(id, value) {
        const field = $("#" + id);
        if (field) field.value = value || "Not specified";
    }

    function showDetailField(selector, visible) {
        $$(selector, productDialog).forEach(field => {
            field.hidden = !visible;
        });
    }

    function openProductDetails(product) {
        if (!productDialog || !product) return;

        selectedProduct = product;

        $("#detail-name").textContent = product.name;
        $("#detail-price").textContent = money(product.price);
        $("#detail-description").textContent = product.description;

        const detailImage = $("#detail-image");
        detailImage.src = product.image;
        detailImage.alt = product.imageAlt;

        setField("detail-type", product.type);
        setField("detail-brand", product.brand);
        setField("detail-color", product.color);
        setField("detail-condition", product.condition);
        setField("detail-material", product.material);
        setField("detail-measurements", product.measurements);
        setField("detail-dial", product.dial);
        setField("detail-strap", product.strap);
        setField("detail-working", product.working);

        const isClothing = product.category.toLowerCase() === "clothing";
        const isWatch = product.category.toLowerCase() === "watches";

        showDetailField(".clothing-detail", isClothing);
        showDetailField(".watch-detail", isWatch);
        showDetailField(".other-detail", !isClothing && !isWatch);

        const sizeSelect = $("#detail-size");
        sizeSelect.innerHTML = "";

        const defaultOption = document.createElement("option");
        defaultOption.value = "";
        defaultOption.textContent = "Select size";
        sizeSelect.appendChild(defaultOption);

        const availableSizes = product.sizes.length
            ? product.sizes
            : ["XS", "S", "M", "L", "XL", "XXL"];

        availableSizes.forEach(size => {
            const option = document.createElement("option");
            option.value = size;
            option.textContent = size;
            sizeSelect.appendChild(option);
        });

        sizeSelect.value = "";

        if (typeof productDialog.showModal === "function") {
            productDialog.showModal();
        } else {
            productDialog.setAttribute("open", "");
        }
    }

    function closeProductDetails() {
        if (productDialog?.open) {
            productDialog.close();
        }
    }

    $(".product-dialog-close")?.addEventListener("click", closeProductDetails);

    productDialog?.addEventListener("click", event => {
        if (event.target === productDialog) {
            closeProductDetails();
        }
    });


    /* =================================================
       SHOPPING BAG
    ================================================= */

    let shoppingBag = readStorage("secondStoryBag");

    const bagButton = $("#bag-toggle");
const bagPanel = $(".bag-panel");
const bagItemsContainer = $("#bag-items");
const bagTotal = $("#bag-total");
const bagCount = $("#bag-count");

    function saveBag() {
        saveStorage("secondStoryBag", shoppingBag);
        renderBag();
    }

    function addToBag(product, size = "") {
        if (!product) return;

        const existing = shoppingBag.find(item =>
            item.id === product.id && item.size === size
        );

        if (existing) {
            existing.quantity += 1;
        } else {
            shoppingBag.push({
                id: product.id,
                size,
                quantity: 1
            });
        }

        saveBag();
        closeProductDetails();
        alert(product.name + " added to your shopping bag! 🛍");
    }

    function renderBag() {
        if (!bagItemsContainer) return;

        bagItemsContainer.replaceChildren();

        let total = 0;
        let count = 0;

        shoppingBag.forEach((item, index) => {
            const product = findProduct(item.id);

            if (!product) return;

            const itemTotal = product.price * item.quantity;
            total += itemTotal;
            count += item.quantity;

            const row = document.createElement("div");
            row.className = "bag-item";

            const details = document.createElement("div");

            const name = document.createElement("strong");
            name.textContent = product.name;

            const info = document.createElement("p");
            info.textContent =
                (item.size ? "Size: " + item.size + " | " : "") +
                "Qty: " + item.quantity;

            const price = document.createElement("p");
            price.textContent = money(itemTotal);

            details.append(name, info, price);

            const remove = document.createElement("button");
            remove.type = "button";
            remove.textContent = "Remove";
            remove.addEventListener("click", () => {
                shoppingBag.splice(index, 1);
                saveBag();
            });

            row.append(details, remove);
            bagItemsContainer.appendChild(row);
        });

        if (shoppingBag.length === 0) {
            const empty = document.createElement("p");
            empty.textContent = "Your shopping bag is empty.";
            bagItemsContainer.appendChild(empty);
        }

        if (bagTotal) bagTotal.textContent = money(total);
        if (bagCount) bagCount.textContent = count;
    }

    renderBag();

    $$(".add-to-bag").forEach(button => {
        if (button.closest(".wishlist-products, .diwali-wishlist-products")) {
            return;
        }

        button.addEventListener("click", event => {
            event.stopPropagation();

            const card = button.closest(".product-card");
            const product = card ? getProduct(card) : null;

            if (!product?.id) {
                alert("This collection card is not a product listing yet.");
                return;
            }

            if (product.category.toLowerCase() === "clothing") {
                openProductDetails(product);
                return;
            }

            addToBag(product);
        });
    });

    $(".detail-add-to-bag")?.addEventListener("click", () => {
        if (!selectedProduct) return;

        const isClothing =
            selectedProduct.category.toLowerCase() === "clothing";

        const size = $("#detail-size").value;

        if (isClothing && !size) {
            alert("Please select a clothing size first.");
            $("#detail-size").focus();
            return;
        }

        addToBag(selectedProduct, size);
    });


    /* =================================================
       PRODUCT BUTTONS AND WISHLIST BUTTONS
    ================================================= */

    document.addEventListener("click", event => {
        const openButton = event.target.closest(".product-open");

        if (openButton) {
            const card = openButton.closest(".product-card");
            const product = card ? getProduct(card) : null;

            if (product?.id) {
                openProductDetails(product);
            }
        }

        const heartButton = event.target.closest(".wishlist-add");

        if (heartButton) {
            event.stopPropagation();

            const card = heartButton.closest(".product-card");
            const id = card?.dataset.productId;

            if (id) toggleWishlist(id);
        }
    });

    $(".detail-add-to-wishlist")?.addEventListener("click", () => {
        if (!selectedProduct) return;

        toggleWishlist(selectedProduct.id);
        closeProductDetails();
    });

    $(".detail-add-to-diwali")?.addEventListener("click", () => {
        if (!selectedProduct) return;

        addToDiwaliWishlist(selectedProduct.id);
        closeProductDetails();
    });


    /* =================================================
       FILTER PRODUCTS
    ================================================= */

    const filterContainer = $("#filtered-products");

    function checkedValues(name) {
        return $$(`input[name="${name}"]:checked`)
            .map(input => input.value);
    }

    function applyFilters() {
        if (!filterContainer) return;

        const minPrice = Number($("#min-price")?.value || 0);
        const maxPriceInput = $("#max-price")?.value;
        const maxPrice = maxPriceInput === ""
            ? Infinity
            : Number(maxPriceInput);

        if (maxPrice < minPrice) {
            alert("Maximum price must be greater than minimum price.");
            return;
        }

        const categories = checkedValues("category");
        const sizes = checkedValues("size");
        const colors = checkedValues("color");
        const brands = checkedValues("brand");
        const conditions = checkedValues("condition");
        const eras = checkedValues("era");
        const materials = checkedValues("material");
        const availability = checkedValues("availability");

        const filtered = products.filter(product => {
            const matchesPrice =
                product.price >= minPrice &&
                product.price <= maxPrice;

            const matchesCategory =
                categories.length === 0 ||
                categories.includes(product.category);

            const matchesSize =
                sizes.length === 0 ||
                sizes.some(size => product.sizes.includes(size));

            const matchesColor =
                colors.length === 0 ||
                colors.includes(product.color);

            const matchesBrand =
                brands.length === 0 ||
                brands.includes(product.brand);

            const matchesCondition =
                conditions.length === 0 ||
                conditions.includes(product.condition);

            const matchesEra =
                eras.length === 0 ||
                eras.includes(product.era);

            const matchesMaterial =
                materials.length === 0 ||
                materials.includes(product.material);

            const matchesAvailability =
                availability.length === 0 ||
                availability.includes(product.availability);

            return matchesPrice &&
                matchesCategory &&
                matchesSize &&
                matchesColor &&
                matchesBrand &&
                matchesCondition &&
                matchesEra &&
                matchesMaterial &&
                matchesAvailability;
        });

        const sort = $("#sort-products")?.value || "newest";

        if (sort === "price-low") {
            filtered.sort((a, b) => a.price - b.price);
        }

        if (sort === "price-high") {
            filtered.sort((a, b) => b.price - a.price);
        }

        filterContainer.replaceChildren();

        if (filtered.length === 0) {
            const message = document.createElement("p");
            message.textContent = "No products match those filters. Try changing your selections.";
            filterContainer.appendChild(message);
            return;
        }

        filtered.forEach(product => {
            const card = product.card.cloneNode(true);
            card.dataset.productId = product.id;
            filterContainer.appendChild(card);
        });

        filterContainer.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });
    }

    $(".apply-filters")?.addEventListener("click", applyFilters);

    $(".clear-filters")?.addEventListener("click", () => {
        $$('.filter-sidebar input').forEach(input => {
            if (input.type === "checkbox") input.checked = false;
            else input.value = "";
        });

        const sort = $("#sort-products");
        if (sort) sort.value = "newest";

        filterContainer?.replaceChildren();
    });

    $("#sort-products")?.addEventListener("change", applyFilters);


    /* =================================================
       SEARCH PANEL
    ================================================= */

    const searchPanel = $(".search-panel");
    const searchInput = $("#site-search");
    const searchResults = $("#search-results");

    function openPanel(panel) {
        [searchPanel, $(".profile-panel"), bagPanel]
            .filter(Boolean)
            .forEach(item => item.classList.remove("active"));

        panel?.classList.add("active");
    }

    $(".search-button")?.addEventListener("click", () => {
        if (searchPanel?.classList.contains("active")) {
            searchPanel.classList.remove("active");
        } else {
            openPanel(searchPanel);
            searchInput?.focus();
        }
    });

    searchInput?.addEventListener("input", () => {
        const query = searchInput.value.trim().toLowerCase();

        searchResults.replaceChildren();

        if (!query) return;

        const matches = products.filter(product =>
            [
                product.name,
                product.category,
                product.type,
                product.brand,
                product.color,
                product.era
            ].join(" ").toLowerCase().includes(query)
        );

        if (matches.length === 0) {
            const message = document.createElement("p");
            message.textContent = "No matching finds yet.";
            searchResults.appendChild(message);
            return;
        }

        matches.forEach(product => {
            const link = document.createElement("a");
            link.href = "#new-arrivals";
            link.textContent = product.name + " | " + money(product.price);

            link.addEventListener("click", event => {
                event.preventDefault();
                searchPanel.classList.remove("active");
                openProductDetails(product);
            });

            searchResults.appendChild(link);
        });
    });


    /* =================================================
       PROFILE PANEL
    ================================================= */

    const profilePanel = $(".profile-panel");

    $(".profile-button")?.addEventListener("click", () => {
        openPanel(profilePanel);
    });

    $("#profile-form")?.addEventListener("submit", event => {
        event.preventDefault();

        const message = $(".profile-message");

        if (message) {
            message.textContent =
                "This is a demo profile form. Account creation needs a secure account service.";
        }
    });


    /* =================================================
       SHOPPING BAG PANEL
    ================================================= */

    bagButton?.addEventListener("click", () => {
        openPanel(bagPanel);
    });


    /* =================================================
       NAVBAR WISHLIST BUTTON
    ================================================= */

    $(".wishlist-button")?.addEventListener("click", () => {
        $("#wishlist")?.scrollIntoView({
            behavior: "smooth"
        });
    });


    /* =================================================
       CLOSE PANELS
    ================================================= */

    $$(".panel-close").forEach(button => {
        button.addEventListener("click", () => {
            button.closest(".search-panel, .profile-panel, .bag-panel")
                ?.classList.remove("active");
        });
    });

    document.addEventListener("click", event => {
        const panels = [searchPanel, profilePanel, bagPanel];

        const clickedInsidePanel = panels.some(panel =>
            panel?.contains(event.target)
        );

        const clickedPanelButton = [
            $(".search-button"),
            $(".profile-button"),
            $(".shopping-bag-button")
        ].some(button => button?.contains(event.target));

        if (!clickedInsidePanel && !clickedPanelButton) {
            panels.forEach(panel => panel?.classList.remove("active"));
        }
    });


    /* =================================================
       HAMBURGER MENU
    ================================================= */

    const hamburger = $(".hamburger-menu");

    document.addEventListener("click", event => {
        if (hamburger?.open && !hamburger.contains(event.target)) {
            hamburger.open = false;
        }
    });


    /* =================================================
       TELEPHONE CUSTOM CURSOR
    ================================================= */

    const cursor = $(".custom-cursor");

    if (cursor && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {

        document.addEventListener("mousemove", event => {
            cursor.style.left = event.clientX + "px";
            cursor.style.top = event.clientY + "px";
        });

        document.addEventListener("mouseover", event => {
            if (event.target.closest("a, button, summary, select")) {
                cursor.style.width = "58px";
                cursor.style.height = "58px";
            } else {
                cursor.style.width = "45px";
                cursor.style.height = "45px";
            }
        });
    }


    /* =================================================
       SPARKLE EFFECT
    ================================================= */

    document.addEventListener("click", event => {
        if (event.target.closest("input, textarea, select")) return;

        const sparkle = document.createElement("span");
        sparkle.className = "sparkle";
        sparkle.textContent = "✦";

        sparkle.style.left = event.clientX + "px";
        sparkle.style.top = event.clientY + "px";

        document.body.appendChild(sparkle);

        sparkle.addEventListener("animationend", () => {
            sparkle.remove();
        });
    });


    /* =================================================
       SCROLL REVEAL ANIMATION
    ================================================= */

    const sections = $$("main section");

    if ("IntersectionObserver" in window) {
        const observer = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("visible");
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.12
        });

        sections.forEach(section => {
            section.classList.add("reveal");
            observer.observe(section);
        });
    } else {
        sections.forEach(section => section.classList.add("visible"));
    }


    /* =================================================
       FOOTER YEAR
    ================================================= */

    const copyright = $(".footer-copyright");

    if (copyright) {
        copyright.textContent =
            "© " + new Date().getFullYear() +
            " Second Story. All rights reserved.";
    }


    /* =================================================
       CHECKOUT PLACEHOLDER
    ================================================= */

    $(".checkout-button")?.addEventListener("click", () => {
        alert(
            "Checkout is not connected yet. A secure payment and order system will be needed."
        );
    });


    /* =================================================
       FILTER PANEL TOGGLE
    ================================================= */

    const filterToggle = $(".filter-toggle");
    const filterSidebar = $(".filter-sidebar");

    filterToggle?.addEventListener("click", () => {
        if (!filterSidebar) return;

        const isHidden = filterSidebar.hidden;
        filterSidebar.hidden = !isHidden;

        filterToggle.textContent = isHidden
            ? "⚙ HIDE FILTERS"
            : "⚙ FILTER & SORT";
    });

    if (filterSidebar) {
        filterSidebar.hidden = true;
    }

    console.log("Second Story is ready! ✦");

});
const pageIntro = document.querySelector("#page-intro");

if (pageIntro) {
    window.addEventListener("load", () => {
        setTimeout(() => {
            pageIntro.classList.add("hide");
        }, 900);
    });
}

/* ==========================================
   LIGHT / DARK MODE TOGGLE
========================================== */

const themeToggle = document.getElementById("theme-toggle");

// Load previously selected theme
function loadTheme() {

    const savedTheme = localStorage.getItem("secondStoryTheme");

    if (savedTheme === "dark") {

        document.body.classList.add("dark-mode");

    } else {

        document.body.classList.remove("dark-mode");
    }

    updateThemeButton();
}


// Update the toggle icon
function updateThemeButton() {

    if (!themeToggle) return;

    const isDark = document.body.classList.contains("dark-mode");

    themeToggle.textContent = isDark ? "☀" : "☾";

    themeToggle.setAttribute(
        "aria-label",
        isDark ? "Switch to light mode" : "Switch to dark mode"
    );

    themeToggle.title = isDark
        ? "Switch to light mode"
        : "Switch to dark mode";
}


// Switch between themes
themeToggle?.addEventListener("click", () => {

    document.body.classList.toggle("dark-mode");

    const isDark = document.body.classList.contains("dark-mode");

    localStorage.setItem(
        "secondStoryTheme",
        isDark ? "dark" : "light"
    );

    updateThemeButton();

});


// Apply saved theme when the page loads
loadTheme();
setTimeout(() => {
    document.getElementById("page-intro")?.classList.add("hide");
}, 3200);