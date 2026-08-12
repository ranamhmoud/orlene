import { useEffect, useState } from "react";
import "./App.css";
import orLogo from "./assets/or logo.jpeg";

function App() {
  const [products, setProducts] = useState([]);

  const [wishlist, setWishlist] = useState([]);
  const [wishlistOpen, setWishlistOpen] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");

  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);

  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);

  // SIDE MENU + CATEGORIES + PRODUCT VIEW
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] =
    useState("All");
  const [selectedProduct, setSelectedProduct] =
    useState(null);

  // PROMO CODE
  const [promoCode, setPromoCode] = useState("");
  const [discountPercent, setDiscountPercent] =
    useState(0);
  const [promoMessage, setPromoMessage] = useState("");

  const [currentUser, setCurrentUser] = useState(() => {
    const savedUser = localStorage.getItem("user");

    return savedUser
      ? JSON.parse(savedUser)
      : null;
  });

  const [customer, setCustomer] = useState({
    fullName: "",
    phone: "",
    governorate: "",
    address: "",
    notes: "",
  });

  // ==========================================
  // LOAD PRODUCTS
  // ==========================================

  useEffect(() => {
    fetch("http://localhost:5000/api/products")
      .then((response) => response.json())
      .then((data) => setProducts(data))
      .catch((error) =>
        console.error("Products error:", error)
      );
  }, []);

  // ==========================================
  // CART
  // ==========================================

  const addToCart = (product) => {
    if (product.stock === 0) {
      return;
    }

    setCart((prevCart) => {
      const existingItem = prevCart.find(
        (item) => item._id === product._id
      );

      if (existingItem) {
        if (existingItem.quantity >= product.stock) {
          return prevCart;
        }

        return prevCart.map((item) =>
          item._id === product._id
            ? {
                ...item,
                quantity: item.quantity + 1,
              }
            : item
        );
      }

      return [
        ...prevCart,
        {
          ...product,
          quantity: 1,
        },
      ];
    });

    setCartOpen(true);
  };

  const increaseQuantity = (productId) => {
    setCart((prevCart) =>
      prevCart.map((item) => {
        if (item._id !== productId) {
          return item;
        }

        if (item.quantity >= item.stock) {
          return item;
        }

        return {
          ...item,
          quantity: item.quantity + 1,
        };
      })
    );
  };

  const decreaseQuantity = (productId) => {
    setCart((prevCart) =>
      prevCart
        .map((item) =>
          item._id === productId
            ? {
                ...item,
                quantity: item.quantity - 1,
              }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (productId) => {
    setCart((prevCart) =>
      prevCart.filter(
        (item) => item._id !== productId
      )
    );
  };

  const cartCount = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const cartTotal = cart.reduce(
    (total, item) =>
      total +
      Number(item.price) * item.quantity,
    0
  );

  // ==========================================
  // PROMO CODE CALCULATIONS
  // ==========================================

  const discountAmount =
    (cartTotal * discountPercent) / 100;

  const finalTotal =
    cartTotal - discountAmount;

  const handleApplyPromo = () => {
    const code = promoCode
      .trim()
      .toUpperCase();

    if (code === "ORLENE10") {
      setDiscountPercent(10);

      setPromoMessage(
        "10% discount applied successfully ♡"
      );

      return;
    }

    if (code === "WELCOME20") {
      setDiscountPercent(20);

      setPromoMessage(
        "20% discount applied successfully ♡"
      );

      return;
    }

    setDiscountPercent(0);
    setPromoMessage("Invalid promo code");
  };

  // ==========================================
  // CUSTOMER / CHECKOUT
  // ==========================================

  const handleCustomerChange = (event) => {
    const { name, value } = event.target;

    setCustomer((prevCustomer) => ({
      ...prevCustomer,
      [name]: value,
    }));
  };

  const openCheckout = () => {
    if (cart.length === 0) {
      return;
    }

    setCartOpen(false);
    setCheckoutOpen(true);
    setOrderSuccess(false);
  };

  const handlePlaceOrder = async (event) => {
    event.preventDefault();

    const orderData = {
      customer,

      items: cart.map((item) => ({
        productId: item._id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
      })),

      // PRICE AFTER PROMO DISCOUNT
      totalAmount: finalTotal,

      paymentMethod: "Cash on Delivery",
    };

    try {
      const response = await fetch(
        "http://localhost:5000/api/orders",
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify(orderData),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ||
            "Could not place order"
        );
      }

      setOrderSuccess(true);

      setCart([]);

      // RESET PROMO AFTER ORDER
      setPromoCode("");
      setDiscountPercent(0);
      setPromoMessage("");

      setCustomer({
        fullName: "",
        phone: "",
        governorate: "",
        address: "",
        notes: "",
      });

      // RELOAD PRODUCTS SO STOCK UPDATES
      fetch(
        "http://localhost:5000/api/products"
      )
        .then((response) =>
          response.json()
        )
        .then((productsData) =>
          setProducts(productsData)
        )
        .catch((error) =>
          console.error(
            "Products refresh error:",
            error
          )
        );
    } catch (error) {
      console.error(
        "Order error:",
        error
      );

      alert(error.message);
    }
  };

  // ==========================================
  // WISHLIST
  // ==========================================

  const toggleWishlist = (product) => {
    setWishlist((prevWishlist) => {
      const exists = prevWishlist.some(
        (item) =>
          item._id === product._id
      );

      if (exists) {
        return prevWishlist.filter(
          (item) =>
            item._id !== product._id
        );
      }

      return [
        ...prevWishlist,
        product,
      ];
    });
  };

  const isInWishlist = (productId) => {
    return wishlist.some(
      (item) =>
        item._id === productId
    );
  };

  // ==========================================
  // CONTACT
  // ==========================================

  const handleContactSubmit =
    async (event) => {
      event.preventDefault();

      const form = event.target;

      const messageData = {
        name: form.name.value,
        email: form.email.value,
        message: form.message.value,
      };

      try {
        const response = await fetch(
          "http://localhost:5000/api/messages",
          {
            method: "POST",

            headers: {
              "Content-Type":
                "application/json",
            },

            body: JSON.stringify(
              messageData
            ),
          }
        );

        const data =
          await response.json();

        if (!response.ok) {
          throw new Error(
            data.message ||
              "Could not send message"
          );
        }

        alert(
          "Your message has been sent successfully!"
        );

        form.reset();
      } catch (error) {
        console.error(
          "Contact message error:",
          error
        );

        alert(
          "Could not send your message. Please try again."
        );
      }
    };

  // ==========================================
  // USER LOGOUT
  // ==========================================

  const handleLogout = () => {
    localStorage.removeItem("user");

    setCurrentUser(null);
  };

  // ==========================================
  // PRODUCT FILTERING
  // ==========================================

  const filteredProducts =
    products.filter((product) => {
      const matchesSearch =
        product.name
          .toLowerCase()
          .includes(
            searchTerm.toLowerCase()
          );

      const matchesCategory =
        selectedCategory === "All" ||
        product.category
          ?.toLowerCase() ===
          selectedCategory.toLowerCase();

      return (
        matchesSearch &&
        matchesCategory
      );
    });

  const chooseCategory = (
    category
  ) => {
    setSelectedCategory(category);
    setMenuOpen(false);
  };

  // ==========================================
  // RETURN
  // ==========================================

  return (
    <>
      {/* =========================
          NAVBAR
      ========================= */}

      <header className="navbar new-navbar">
        <button
          type="button"
          className="hamburger-btn"
          onClick={() =>
            setMenuOpen(true)
          }
          aria-label="Open menu"
        >
          <span></span>
          <span></span>
          <span></span>
        </button>

        <a
          href="#home"
          className="navbar-logo"
        >
          ORLÈNE
        </a>

        <div className="navbar-actions">
          <button
            type="button"
            className="navbar-action-btn"
            onClick={() =>
              setWishlistOpen(true)
            }
          >
            ♡

            {wishlist.length > 0 && (
              <span className="nav-count">
                {wishlist.length}
              </span>
            )}
          </button>

          <button
            type="button"
            className="navbar-action-btn"
            onClick={() =>
              setCartOpen(true)
            }
          >
            🛍

            {cartCount > 0 && (
              <span className="nav-count">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* =========================
          SIDE MENU
      ========================= */}

      {menuOpen && (
        <div
          className="menu-overlay"
          onClick={() =>
            setMenuOpen(false)
          }
        >
          <aside
            className="side-menu"
            onClick={(event) =>
              event.stopPropagation()
            }
          >
            <div className="side-menu-header">
              <span className="side-menu-logo">
                ORLÈNE
              </span>

              <button
                type="button"
                className="close-menu"
                onClick={() =>
                  setMenuOpen(false)
                }
              >
                ×
              </button>
            </div>

            {currentUser ? (
              <div className="side-account">
                <span className="side-small-title">
                  MY ACCOUNT
                </span>

                <p>Welcome,</p>

                <strong>
                  {currentUser.name}
                </strong>
              </div>
            ) : (
              <div className="side-account side-auth">
                <span className="side-small-title">
                  MY ACCOUNT
                </span>

                <div>
                  <a href="/login">
                    Login
                  </a>

                  <span>/</span>

                  <a href="/signup">
                    Sign Up
                  </a>
                </div>
              </div>
            )}

            <nav className="side-navigation">
              <a
                href="#home"
                onClick={() =>
                  setMenuOpen(false)
                }
              >
                Home
                <span>→</span>
              </a>

              <a
                href="#products"
                onClick={() =>
                  chooseCategory("All")
                }
              >
                Shop All
                <span>→</span>
              </a>

              <a
                href="#about"
                onClick={() =>
                  setMenuOpen(false)
                }
              >
                About
                <span>→</span>
              </a>

              <a
                href="#contact"
                onClick={() =>
                  setMenuOpen(false)
                }
              >
                Contact
                <span>→</span>
              </a>
            </nav>

            <div className="side-categories">
              <span className="side-small-title">
                SHOP BY CATEGORY
              </span>

              {[
                "Necklaces",
                "Rings",
                "Bracelets",
                "Earrings",
              ].map((category) => (
                <a
                  href="#products"
                  key={category}
                  onClick={() =>
                    chooseCategory(
                      category
                    )
                  }
                >
                  {category}
                </a>
              ))}
            </div>

            <div className="side-menu-footer">
              <button
                type="button"
                onClick={() => {
                  setWishlistOpen(true);
                  setMenuOpen(false);
                }}
              >
                ♡ Wishlist (
                {wishlist.length})
              </button>

              {currentUser && (
                <button
                  type="button"
                  className="side-logout"
                  onClick={() => {
                    handleLogout();
                    setMenuOpen(false);
                  }}
                >
                  Logout
                </button>
              )}
            </div>
          </aside>
        </div>
      )}

      {/* =========================
          MAIN
      ========================= */}

      <main>
        {/* HERO */}

        <section
          className="hero"
          id="home"
        >
          <div className="hero-content">
            <p className="eyebrow">
              TIMELESS JEWELRY
            </p>

            <h1>
              Designed to be
              <br />
              remembered.
            </h1>

            <p className="hero-text">
              Elegant stainless steel
              pieces made for your
              everyday moments.
            </p>

            <a
              href="#products"
              className="shop-button"
            >
              SHOP THE COLLECTION
            </a>
          </div>

          <div className="hero-art">
            <div className="circle">
              <img
                src={orLogo}
                alt="OR Logo"
                className="or-logo-image"
              />
            </div>
          </div>
        </section>

        {/* =========================
            PRODUCTS
        ========================= */}

        <section
          className="products-section"
          id="products"
        >
          <p className="section-label">
            THE COLLECTION
          </p>

          <h2>Our Pieces</h2>

          <div className="product-search">
            <input
              type="text"
              placeholder="Search products..."
              value={searchTerm}
              onChange={(event) =>
                setSearchTerm(
                  event.target.value
                )
              }
            />
          </div>

          <div className="category-filter">
            {[
              "All",
              "Necklaces",
              "Rings",
              "Bracelets",
              "Earrings",
            ].map((category) => (
              <button
                type="button"
                key={category}
                className={
                  selectedCategory ===
                  category
                    ? "category-btn active"
                    : "category-btn"
                }
                onClick={() =>
                  setSelectedCategory(
                    category
                  )
                }
              >
                {category}
              </button>
            ))}
          </div>

          <div className="products-grid">
            {filteredProducts.length ===
            0 ? (
              <p className="no-products">
                No products found.
              </p>
            ) : (
              filteredProducts.map(
                (product) => (
                  <div
                    className="product-card"
                    key={product._id}
                  >
                    <button
                      type="button"
                      className="wishlist-btn"
                      onClick={() =>
                        toggleWishlist(
                          product
                        )
                      }
                    >
                      {isInWishlist(
                        product._id
                      )
                        ? "♥"
                        : "♡"}
                    </button>

                    <div
                      className="product-image clickable-product"
                      onClick={() =>
                        setSelectedProduct(
                          product
                        )
                      }
                    >
                      {product.images
                        ?.length > 0 ? (
                        <img
                          src={
                            product
                              .images[0]
                          }
                          alt={
                            product.name
                          }
                        />
                      ) : (
                        <span>
                          ORLÈNE
                        </span>
                      )}
                    </div>

                    <p className="product-category">
                      {
                        product.category
                      }
                    </p>

                    <h3>
                      {product.name}
                    </h3>

                    <p className="product-price">
                      {product.price} EGP
                    </p>

                    {product.stock > 0 &&
                      product.stock <=
                        3 && (
                        <p className="card-low-stock">
                          Only{" "}
                          {
                            product.stock
                          }{" "}
                          left
                        </p>
                      )}

                    <button
                      type="button"
                      className="quick-view-button"
                      onClick={() =>
                        setSelectedProduct(
                          product
                        )
                      }
                    >
                      VIEW DETAILS
                    </button>

                    <button
                      type="button"
                      className="add-button"
                      onClick={() =>
                        addToCart(
                          product
                        )
                      }
                      disabled={
                        product.stock ===
                        0
                      }
                    >
                      {product.stock ===
                      0
                        ? "OUT OF STOCK"
                        : "ADD TO BAG"}
                    </button>
                  </div>
                )
              )
            )}
          </div>
        </section>

        {/* =========================
            ABOUT
        ========================= */}

        <section
          className="about-section"
          id="about"
        >
          <p className="section-label">
            ABOUT ORLÈNE
          </p>

          <h2>
            Jewelry Made to Be
            Remembered.
          </h2>

          <p className="about-text">
            ORLÈNE is a jewelry brand
            created for timeless
            everyday elegance. Our
            pieces are designed to add
            a refined touch to every
            moment, combining
            simplicity, beauty, and
            modern style.
          </p>

          <p className="about-text">
            From delicate necklaces to
            elegant rings and
            bracelets, every ORLÈNE
            piece is chosen to become
            part of your story.
          </p>
        </section>

        {/* =========================
            CONTACT
        ========================= */}

        <section
          className="contact-section"
          id="contact"
        >
          <p className="section-label">
            GET IN TOUCH
          </p>

          <h2>Contact Us</h2>

          <p className="contact-intro">
            We'd love to hear from you.
            Send us a message and we'll
            get back to you soon.
          </p>

          <form
            className="contact-form"
            onSubmit={
              handleContactSubmit
            }
          >
            <input
              type="text"
              name="name"
              placeholder="Your Name"
              required
            />

            <input
              type="email"
              name="email"
              placeholder="Your Email"
              required
            />

            <textarea
              name="message"
              placeholder="Your Message"
              rows="5"
              required
            ></textarea>

            <button type="submit">
              SEND MESSAGE
            </button>
          </form>
        </section>
      </main>

      {/* =========================
          PRODUCT QUICK VIEW
      ========================= */}

      {selectedProduct && (
        <div
          className="product-modal-overlay"
          onClick={() =>
            setSelectedProduct(null)
          }
        >
          <div
            className="product-modal"
            onClick={(event) =>
              event.stopPropagation()
            }
          >
            <button
              type="button"
              className="product-modal-close"
              onClick={() =>
                setSelectedProduct(
                  null
                )
              }
            >
              ×
            </button>

            <div className="product-modal-image">
              {selectedProduct.images
                ?.length > 0 ? (
                <img
                  src={
                    selectedProduct
                      .images[0]
                  }
                  alt={
                    selectedProduct.name
                  }
                />
              ) : (
                <span>ORLÈNE</span>
              )}
            </div>

            <div className="product-modal-info">
              <p className="modal-category">
                {
                  selectedProduct.category
                }
              </p>

              <h2>
                {selectedProduct.name}
              </h2>

              <p className="modal-price">
                {selectedProduct.price}{" "}
                EGP
              </p>

              <div className="modal-divider"></div>

              <p className="modal-description">
                {selectedProduct.description ||
                  "A timeless ORLÈNE piece designed to add elegance to every moment."}
              </p>

              <div className="stock-information">
                {selectedProduct.stock ===
                0 ? (
                  <span className="out-stock">
                    OUT OF STOCK
                  </span>
                ) : selectedProduct.stock <=
                  3 ? (
                  <span className="low-stock">
                    Only{" "}
                    {
                      selectedProduct.stock
                    }{" "}
                    left
                  </span>
                ) : (
                  <span className="in-stock">
                    IN STOCK
                  </span>
                )}
              </div>

              <button
                type="button"
                className="modal-add-cart"
                disabled={
                  selectedProduct.stock ===
                  0
                }
                onClick={() => {
                  addToCart(
                    selectedProduct
                  );

                  setSelectedProduct(
                    null
                  );
                }}
              >
                {selectedProduct.stock ===
                0
                  ? "OUT OF STOCK"
                  : "ADD TO BAG"}
              </button>

              <button
                type="button"
                className="modal-wishlist"
                onClick={() =>
                  toggleWishlist(
                    selectedProduct
                  )
                }
              >
                {isInWishlist(
                  selectedProduct._id
                )
                  ? "♥  REMOVE FROM WISHLIST"
                  : "♡  ADD TO WISHLIST"}
              </button>

              <div className="product-details-extra">
                <p>
                  STAINLESS STEEL
                </p>

                <p>
                  TIMELESS EVERYDAY
                  JEWELRY
                </p>

                <p>
                  ORLÈNE COLLECTION
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =========================
          CART
      ========================= */}

      {cartOpen && (
        <div
          className="cart-overlay"
          onClick={() =>
            setCartOpen(false)
          }
        >
          <div
            className="cart-drawer"
            onClick={(event) =>
              event.stopPropagation()
            }
          >
            <div className="cart-header">
              <h2>Your Bag</h2>

              <button
                type="button"
                className="close-cart"
                onClick={() =>
                  setCartOpen(false)
                }
              >
                ×
              </button>
            </div>

            {cart.length === 0 ? (
              <p className="empty-cart">
                Your bag is empty.
              </p>
            ) : (
              <>
                <div className="cart-items">
                  {cart.map((item) => (
                    <div
                      className="cart-item"
                      key={item._id}
                    >
                      <div className="cart-item-info">
                        <h3>
                          {item.name}
                        </h3>

                        <p>
                          {item.price} EGP
                        </p>

                        <div className="quantity-controls">
                          <button
                            type="button"
                            onClick={() =>
                              decreaseQuantity(
                                item._id
                              )
                            }
                          >
                            −
                          </button>

                          <span>
                            {item.quantity}
                          </span>

                          <button
                            type="button"
                            onClick={() =>
                              increaseQuantity(
                                item._id
                              )
                            }
                            disabled={
                              item.quantity >=
                              item.stock
                            }
                          >
                            +
                          </button>
                        </div>

                        <button
                          type="button"
                          className="remove-button"
                          onClick={() =>
                            removeFromCart(
                              item._id
                            )
                          }
                        >
                          Remove
                        </button>
                      </div>

                      <strong className="item-total">
                        {Number(
                          item.price
                        ) *
                          item.quantity}{" "}
                        EGP
                      </strong>
                    </div>
                  ))}
                </div>

                <div className="cart-total">
                  <span>Total</span>

                  <strong>
                    {cartTotal.toFixed(
                      2
                    )}{" "}
                    EGP
                  </strong>
                </div>

                <button
                  type="button"
                  className="checkout-button"
                  onClick={openCheckout}
                >
                  CHECKOUT
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* =========================
          WISHLIST
      ========================= */}

      {wishlistOpen && (
        <div
          className="wishlist-overlay"
          onClick={() =>
            setWishlistOpen(false)
          }
        >
          <div
            className="wishlist-drawer"
            onClick={(event) =>
              event.stopPropagation()
            }
          >
            <div className="wishlist-header">
              <h2>My Wishlist</h2>

              <button
                type="button"
                onClick={() =>
                  setWishlistOpen(false)
                }
              >
                ×
              </button>
            </div>

            {wishlist.length === 0 ? (
              <p>
                Your wishlist is empty.
              </p>
            ) : (
              wishlist.map(
                (product) => (
                  <div
                    className="cart-item"
                    key={product._id}
                  >
                    <div>
                      <strong>
                        {product.name}
                      </strong>

                      <p>
                        {product.price}{" "}
                        EGP
                      </p>
                    </div>

                    <div className="wishlist-actions">
                      <button
                        type="button"
                        className="wishlist-add-btn"
                        onClick={() =>
                          addToCart(
                            product
                          )
                        }
                        disabled={
                          product.stock ===
                          0
                        }
                      >
                        {product.stock ===
                        0
                          ? "OUT OF STOCK"
                          : "ADD TO CART"}
                      </button>

                      <button
                        type="button"
                        className="wishlist-remove-btn"
                        onClick={() =>
                          toggleWishlist(
                            product
                          )
                        }
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                )
              )
            )}
          </div>
        </div>
      )}

      {/* =========================
          CHECKOUT
      ========================= */}

      {checkoutOpen && (
        <div
          className="checkout-overlay"
          onClick={() =>
            setCheckoutOpen(false)
          }
        >
          <div
            className="checkout-box"
            onClick={(event) =>
              event.stopPropagation()
            }
          >
            <div className="checkout-header">
              <div>
                <p className="section-label">
                  ORLÈNE
                </p>

                <h2>Checkout</h2>
              </div>

              <button
                type="button"
                className="close-cart"
                onClick={() =>
                  setCheckoutOpen(false)
                }
              >
                ×
              </button>
            </div>

            {orderSuccess ? (
              <div className="order-success">
                <h2>Thank you ♡</h2>

                <p>
                  Your order has been
                  placed successfully.
                </p>

                <button
                  type="button"
                  className="checkout-button"
                  onClick={() =>
                    setCheckoutOpen(false)
                  }
                >
                  CONTINUE SHOPPING
                </button>
              </div>
            ) : (
              <form
                className="checkout-form"
                onSubmit={
                  handlePlaceOrder
                }
              >
                <label>
                  Full Name

                  <input
                    type="text"
                    name="fullName"
                    value={
                      customer.fullName
                    }
                    onChange={
                      handleCustomerChange
                    }
                    required
                  />
                </label>

                <label>
                  Phone Number

                  <input
                    type="tel"
                    name="phone"
                    value={
                      customer.phone
                    }
                    onChange={
                      handleCustomerChange
                    }
                    required
                  />
                </label>

                <label>
                  Governorate

                  <select
                    name="governorate"
                    value={
                      customer.governorate
                    }
                    onChange={
                      handleCustomerChange
                    }
                    required
                  >
                    <option value="">
                      Select governorate
                    </option>

                    <option value="Cairo">
                      Cairo
                    </option>

                    <option value="Giza">
                      Giza
                    </option>

                    <option value="Alexandria">
                      Alexandria
                    </option>

                    <option value="Qalyubia">
                      Qalyubia
                    </option>

                    <option value="Sharqia">
                      Sharqia
                    </option>

                    <option value="Other">
                      Other
                    </option>
                  </select>
                </label>

                <label>
                  Address

                  <textarea
                    name="address"
                    value={
                      customer.address
                    }
                    onChange={
                      handleCustomerChange
                    }
                    required
                  />
                </label>

                <label>
                  Notes

                  <textarea
                    name="notes"
                    value={
                      customer.notes
                    }
                    onChange={
                      handleCustomerChange
                    }
                    placeholder="Optional"
                  />
                </label>

                <div className="payment-box">
                  <span>Payment</span>

                  <strong>
                    Cash on Delivery
                  </strong>
                </div>

                {/* =========================
                    PROMO CODE
                ========================= */}

                <div className="promo-section">
                  <label className="promo-label">
                    PROMO CODE
                  </label>

                  <div className="promo-row">
                    <input
                      type="text"
                      placeholder="Enter promo code"
                      value={promoCode}
                      onChange={(
                        event
                      ) => {
                        setPromoCode(
                          event.target
                            .value
                        );

                        setPromoMessage(
                          ""
                        );
                      }}
                    />

                    <button
                      type="button"
                      onClick={
                        handleApplyPromo
                      }
                    >
                      APPLY
                    </button>
                  </div>

                  {promoMessage && (
                    <p
                      className={
                        discountPercent >
                        0
                          ? "promo-success"
                          : "promo-error"
                      }
                    >
                      {promoMessage}
                    </p>
                  )}
                </div>

                {/* =========================
                    TOTAL SUMMARY
                ========================= */}

                <div className="checkout-summary">
                  <div className="checkout-summary-row">
                    <span>
                      Subtotal
                    </span>

                    <span>
                      {cartTotal.toFixed(
                        2
                      )}{" "}
                      EGP
                    </span>
                  </div>

                  {discountPercent >
                    0 && (
                    <div className="checkout-summary-row discount-row">
                      <span>
                        Discount (
                        {
                          discountPercent
                        }
                        %)
                      </span>

                      <span>
                        -{" "}
                        {discountAmount.toFixed(
                          2
                        )}{" "}
                        EGP
                      </span>
                    </div>
                  )}

                  <div className="checkout-final-total">
                    <span>
                      Total
                    </span>

                    <strong>
                      {finalTotal.toFixed(
                        2
                      )}{" "}
                      EGP
                    </strong>
                  </div>
                </div>

                <button
                  className="place-order-button"
                  type="submit"
                >
                  PLACE ORDER
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}

export default App;