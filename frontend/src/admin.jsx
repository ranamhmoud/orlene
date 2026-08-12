import { useEffect, useState } from "react";

function Admin() {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [messages, setMessages] = useState([]);

  const [addProductOpen, setAddProductOpen] = useState(false);
  const [editProductOpen, setEditProductOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);

  // ADD PRODUCT IMAGE
  const [newProductImage, setNewProductImage] = useState(null);
  const [newProductPreview, setNewProductPreview] = useState("");

  // EDIT PRODUCT IMAGE
  const [editProductImage, setEditProductImage] = useState(null);
  const [editProductPreview, setEditProductPreview] = useState("");

  const [newProduct, setNewProduct] = useState({
    name: "",
    description: "",
    price: "",
    category: "Necklaces",
    stock: "",
  });

  // ==========================================
  // LOAD DATA
  // ==========================================

  useEffect(() => {
    fetch("http://localhost:5000/api/messages")
      .then((response) => response.json())
      .then((data) => setMessages(data))
      .catch((error) =>
        console.error("Messages error:", error)
      );

    fetch("http://localhost:5000/api/products")
      .then((response) => response.json())
      .then((data) => setProducts(data))
      .catch((error) =>
        console.error("Products error:", error)
      );

    fetch("http://localhost:5000/api/orders")
      .then((response) => response.json())
      .then((data) => setOrders(data))
      .catch((error) =>
        console.error("Orders error:", error)
      );
  }, []);

  // ==========================================
  // ADD PRODUCT INPUTS
  // ==========================================

  const handleProductChange = (event) => {
    const { name, value } = event.target;

    setNewProduct((prevProduct) => ({
      ...prevProduct,
      [name]: value,
    }));
  };

  // ==========================================
  // ADD PRODUCT IMAGE
  // ==========================================

  const handleNewImageChange = (event) => {
    const file = event.target.files[0];

    if (!file) return;

    setNewProductImage(file);
    setNewProductPreview(URL.createObjectURL(file));
  };

  // ==========================================
  // ADD PRODUCT
  // ==========================================

  const handleAddProduct = async (event) => {
    event.preventDefault();

    const formData = new FormData();

    formData.append("name", newProduct.name);
    formData.append("description", newProduct.description);
    formData.append("price", newProduct.price);
    formData.append("category", newProduct.category);
    formData.append("stock", newProduct.stock);

    if (newProductImage) {
      formData.append("image", newProductImage);
    }

    try {
      const response = await fetch(
        "http://localhost:5000/api/products",
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Could not add product"
        );
      }

      setProducts((prevProducts) => [
        data,
        ...prevProducts,
      ]);

      setNewProduct({
        name: "",
        description: "",
        price: "",
        category: "Necklaces",
        stock: "",
      });

      setNewProductImage(null);
      setNewProductPreview("");
      setAddProductOpen(false);

      alert("Product added successfully!");
    } catch (error) {
      console.error("Add product error:", error);
      alert(error.message);
    }
  };

  // ==========================================
  // DELETE PRODUCT
  // ==========================================

  const handleDeleteProduct = async (productId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmDelete) return;

    try {
      const response = await fetch(
        `http://localhost:5000/api/products/${productId}`,
        {
          method: "DELETE",
        }
      );

      if (!response.ok) {
        throw new Error("Could not delete product");
      }

      setProducts((prevProducts) =>
        prevProducts.filter(
          (product) => product._id !== productId
        )
      );
    } catch (error) {
      console.error("Delete product error:", error);
    }
  };

  // ==========================================
  // OPEN EDIT PRODUCT
  // ==========================================

  const handleOpenEdit = (product) => {
    setEditingProduct({
      ...product,
    });

    setEditProductImage(null);

    setEditProductPreview(
      product.images && product.images.length > 0
        ? product.images[0]
        : ""
    );

    setEditProductOpen(true);
  };

  // ==========================================
  // EDIT INPUTS
  // ==========================================

  const handleEditChange = (event) => {
    const { name, value } = event.target;

    setEditingProduct((prevProduct) => ({
      ...prevProduct,
      [name]: value,
    }));
  };

  // ==========================================
  // EDIT IMAGE
  // ==========================================

  const handleEditImageChange = (event) => {
    const file = event.target.files[0];

    if (!file) return;

    setEditProductImage(file);
    setEditProductPreview(URL.createObjectURL(file));
  };

  // ==========================================
  // UPDATE PRODUCT
  // ==========================================

  const handleUpdateProduct = async (event) => {
    event.preventDefault();

    if (!editingProduct) return;

    const formData = new FormData();

    formData.append("name", editingProduct.name);

    formData.append(
      "description",
      editingProduct.description || ""
    );

    formData.append("price", editingProduct.price);
    formData.append("category", editingProduct.category);
    formData.append("stock", editingProduct.stock);

    // Only send image if admin selected a new one
    if (editProductImage) {
      formData.append("image", editProductImage);
    }

    try {
      const response = await fetch(
        `http://localhost:5000/api/products/${editingProduct._id}`,
        {
          method: "PUT",
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Could not update product"
        );
      }

      setProducts((prevProducts) =>
        prevProducts.map((product) =>
          product._id === data._id ? data : product
        )
      );

      setEditProductOpen(false);
      setEditingProduct(null);
      setEditProductImage(null);
      setEditProductPreview("");

      alert("Product updated successfully!");
    } catch (error) {
      console.error("Update product error:", error);
      alert(error.message);
    }
  };

  // ==========================================
  // UPDATE ORDER STATUS
  // ==========================================

  const handleOrderStatusChange = async (
    orderId,
    newStatus
  ) => {
    try {
      const response = await fetch(
        `http://localhost:5000/api/orders/${orderId}/status`,
        {
          method: "PUT",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            status: newStatus,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Could not update order status"
        );
      }

      setOrders((prevOrders) =>
        prevOrders.map((order) =>
          order._id === orderId ? data : order
        )
      );

      if (
        selectedOrder &&
        selectedOrder._id === orderId
      ) {
        setSelectedOrder(data);
      }
    } catch (error) {
      console.error(
        "Order status update error:",
        error
      );
    }
  };

  // ==========================================
  // UPDATE MESSAGE STATUS
  // ==========================================

  const handleMessageStatusChange = async (
    messageId,
    newStatus
  ) => {
    try {
      const response = await fetch(
        `http://localhost:5000/api/messages/${messageId}/status`,
        {
          method: "PUT",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({
            status: newStatus,
          }),
        }
      );

      const updatedMessage = await response.json();

      if (!response.ok) {
        throw new Error(
          updatedMessage.message ||
            "Could not update message"
        );
      }

      setMessages((prevMessages) =>
        prevMessages.map((message) =>
          message._id === messageId
            ? updatedMessage
            : message
        )
      );
    } catch (error) {
      console.error(
        "Message status update error:",
        error
      );

      alert("Could not update message status");
    }
  };

  // ==========================================
  // DATE
  // ==========================================

  const formatOrderDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleString();
  };

  return (
    <div className="admin-page">

      {/* HEADER */}

      <div className="admin-header">
        <div>
          <p className="section-label">ORLÈNE</p>
          <h1>Admin Dashboard</h1>
        </div>

        <div className="admin-header-actions">
          <a href="/" className="back-store">
            VIEW STORE
          </a>

          <button
            type="button"
            className="admin-logout-button"
            onClick={() => {
              localStorage.removeItem("adminLoggedIn");
              window.location.href = "/admin-login";
            }}
          >
            LOGOUT
          </button>
        </div>
      </div>

      {/* STATS */}

      <div className="admin-stats">
        <div className="stat-card">
          <span>Products</span>
          <strong>{products.length}</strong>
        </div>

        <div className="stat-card">
          <span>Orders</span>
          <strong>{orders.length}</strong>
        </div>

        <div className="stat-card">
          <span>New Orders</span>

          <strong>
            {
              orders.filter(
                (order) => order.status === "New"
              ).length
            }
          </strong>
        </div>
      </div>

      {/* ==========================================
          PRODUCTS
      ========================================== */}

      <section className="admin-section">
        <div className="admin-section-title">
          <h2>Products</h2>

          <button
            type="button"
            className="admin-main-button"
            onClick={() => setAddProductOpen(true)}
          >
            + ADD PRODUCT
          </button>
        </div>

        {products.length === 0 ? (
          <p>No products yet.</p>
        ) : (
          <div className="admin-list">
            {products.map((product) => (
              <div
                className="admin-product"
                key={product._id}
              >
                <div className="admin-product-content">

                  {product.images?.length > 0 && (
                    <img
                      src={product.images[0]}
                      alt={product.name}
                      className="admin-product-image"
                    />
                  )}

                  <div>
                    <p className="admin-small">
                      {product.category}
                    </p>

                    <h3>{product.name}</h3>

                    <p>{product.price} EGP</p>

                    <p>
                      Stock: {product.stock}
                    </p>
                  </div>

                </div>

                <div className="admin-actions">
                  <button
                    type="button"
                    onClick={() =>
                      handleOpenEdit(product)
                    }
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      handleDeleteProduct(product._id)
                    }
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ==========================================
          ORDERS
      ========================================== */}

      <section className="admin-section">
        <div className="admin-section-title">
          <h2>Orders</h2>
        </div>

        {orders.length === 0 ? (
          <p>No orders yet.</p>
        ) : (
          <div className="admin-list">

            {orders.map((order) => (
              <div
                className="admin-order"
                key={order._id}
              >

                <div className="admin-order-main">
                  <p className="admin-small">
                    ORDER #
                    {order._id
                      .slice(-6)
                      .toUpperCase()}
                  </p>

                  <h3>
                    {order.customer?.fullName}
                  </h3>

                  <p>{order.customer?.phone}</p>

                  <p>
                    {order.customer?.governorate}
                  </p>

                  <p>
                    {order.totalAmount} EGP
                  </p>

                  <p className="order-date-small">
                    {formatOrderDate(order.createdAt)}
                  </p>
                </div>

                <div className="admin-order-actions">

                  <button
                    type="button"
                    className="view-order-button"
                    onClick={() =>
                      setSelectedOrder(order)
                    }
                  >
                    VIEW DETAILS
                  </button>

                  <div className="order-status">
                    <select
                      value={order.status}
                      onChange={(event) =>
                        handleOrderStatusChange(
                          order._id,
                          event.target.value
                        )
                      }
                    >
                      <option value="New">New</option>
                      <option value="Confirmed">
                        Confirmed
                      </option>
                      <option value="Shipped">
                        Shipped
                      </option>
                      <option value="Delivered">
                        Delivered
                      </option>
                      <option value="Cancelled">
                        Cancelled
                      </option>
                    </select>
                  </div>

                </div>
              </div>
            ))}

          </div>
        )}
      </section>

      {/* ==========================================
          MESSAGES
      ========================================== */}

      <section className="admin-section">
        <div className="admin-section-title">
          <h2>Messages</h2>
        </div>

        {messages.length === 0 ? (
          <p>No messages yet.</p>
        ) : (
          <div className="admin-list">

            {messages.map((message) => (
              <div
                className="admin-message"
                key={message._id}
              >

                <div>
                  <p className="admin-small">
                    {new Date(
                      message.createdAt
                    ).toLocaleString()}
                  </p>

                  <h3>{message.name}</h3>

                  <p>{message.email}</p>

                  <p className="message-text">
                    {message.message}
                  </p>
                </div>

                <div className="order-status">
                  <select
                    value={message.status}
                    onChange={(event) =>
                      handleMessageStatusChange(
                        message._id,
                        event.target.value
                      )
                    }
                  >
                    <option value="New">New</option>
                    <option value="Read">Read</option>
                  </select>
                </div>

              </div>
            ))}

          </div>
        )}
      </section>

      {/* ==========================================
          ORDER DETAILS MODAL
      ========================================== */}

      {selectedOrder && (
        <div
          className="order-details-overlay"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="order-details-modal"
            onClick={(event) =>
              event.stopPropagation()
            }
          >
            <div className="order-details-header">
              <div>
                <p className="section-label">
                  ORLÈNE ORDER
                </p>

                <h2>Order Details</h2>

                <p className="order-details-number">
                  #
                  {selectedOrder._id
                    .slice(-6)
                    .toUpperCase()}
                </p>
              </div>

              <button
                type="button"
                className="order-details-close"
                onClick={() =>
                  setSelectedOrder(null)
                }
              >
                ×
              </button>
            </div>

            <div className="order-date-box">
              <span>ORDER PLACED</span>

              <strong>
                {formatOrderDate(
                  selectedOrder.createdAt
                )}
              </strong>
            </div>

            <div className="order-details-section">
              <h3>Customer Information</h3>

              <div className="order-details-grid">
                <div>
                  <span>FULL NAME</span>
                  <p>
                    {selectedOrder.customer
                      ?.fullName || "—"}
                  </p>
                </div>

                <div>
                  <span>PHONE NUMBER</span>
                  <p>
                    {selectedOrder.customer
                      ?.phone || "—"}
                  </p>
                </div>

                <div>
                  <span>GOVERNORATE</span>
                  <p>
                    {selectedOrder.customer
                      ?.governorate || "—"}
                  </p>
                </div>

                <div>
                  <span>PAYMENT</span>
                  <p>
                    {selectedOrder.paymentMethod ||
                      "Cash on Delivery"}
                  </p>
                </div>
              </div>

              <div className="order-address">
                <span>DELIVERY ADDRESS</span>

                <p>
                  {selectedOrder.customer
                    ?.address ||
                    "No address available"}
                </p>
              </div>

              {selectedOrder.customer?.notes && (
                <div className="order-notes">
                  <span>CUSTOMER NOTES</span>

                  <p>
                    {
                      selectedOrder.customer
                        .notes
                    }
                  </p>
                </div>
              )}
            </div>

            <div className="order-details-section">
              <h3>Ordered Products</h3>

              <div className="order-products-list">

                {selectedOrder.items?.length > 0 ? (
                  selectedOrder.items.map(
                    (item, index) => (
                      <div
                        className="order-product-item"
                        key={
                          item._id ||
                          `${item.productId}-${index}`
                        }
                      >
                        <div>
                          <strong>
                            {item.name}
                          </strong>

                          <p>
                            Quantity:{" "}
                            {item.quantity}
                          </p>
                        </div>

                        <div className="order-product-price">
                          <span>
                            {item.price} EGP ×{" "}
                            {item.quantity}
                          </span>

                          <strong>
                            {Number(item.price) *
                              item.quantity}{" "}
                            EGP
                          </strong>
                        </div>
                      </div>
                    )
                  )
                ) : (
                  <p>
                    No product details
                    available.
                  </p>
                )}

              </div>
            </div>

            <div className="order-details-summary">
              <div>
                <span>PAYMENT METHOD</span>

                <strong>
                  {selectedOrder.paymentMethod ||
                    "Cash on Delivery"}
                </strong>
              </div>

              <div>
                <span>STATUS</span>

                <select
                  value={selectedOrder.status}
                  onChange={(event) =>
                    handleOrderStatusChange(
                      selectedOrder._id,
                      event.target.value
                    )
                  }
                >
                  <option value="New">New</option>
                  <option value="Confirmed">
                    Confirmed
                  </option>
                  <option value="Shipped">
                    Shipped
                  </option>
                  <option value="Delivered">
                    Delivered
                  </option>
                  <option value="Cancelled">
                    Cancelled
                  </option>
                </select>
              </div>

              <div className="order-grand-total">
                <span>ORDER TOTAL</span>

                <strong>
                  {selectedOrder.totalAmount} EGP
                </strong>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* ==========================================
          ADD PRODUCT
      ========================================== */}

      {addProductOpen && (
        <div
          className="admin-modal-overlay"
          onClick={() =>
            setAddProductOpen(false)
          }
        >
          <div
            className="admin-modal"
            onClick={(event) =>
              event.stopPropagation()
            }
          >
            <div className="admin-modal-header">
              <div>
                <p className="section-label">
                  ORLÈNE
                </p>

                <h2>Add Product</h2>
              </div>

              <button
                type="button"
                className="close-cart"
                onClick={() =>
                  setAddProductOpen(false)
                }
              >
                ×
              </button>
            </div>

            <form
              className="admin-product-form"
              onSubmit={handleAddProduct}
            >
              <label>
                Product Name
                <input
                  type="text"
                  name="name"
                  value={newProduct.name}
                  onChange={handleProductChange}
                  required
                />
              </label>

              <label>
                Description
                <textarea
                  name="description"
                  value={newProduct.description}
                  onChange={handleProductChange}
                  required
                />
              </label>

              <label>
                Price
                <input
                  type="number"
                  name="price"
                  min="0"
                  value={newProduct.price}
                  onChange={handleProductChange}
                  required
                />
              </label>

              <label>
                Category
                <select
                  name="category"
                  value={newProduct.category}
                  onChange={handleProductChange}
                >
                  <option value="Necklaces">
                    Necklaces
                  </option>

                  <option value="Bracelets">
                    Bracelets
                  </option>

                  <option value="Earrings">
                    Earrings
                  </option>

                  <option value="Rings">
                    Rings
                  </option>
                </select>
              </label>

              <label>
                Stock
                <input
                  type="number"
                  name="stock"
                  min="0"
                  value={newProduct.stock}
                  onChange={handleProductChange}
                  required
                />
              </label>

              {/* IMAGE UPLOAD */}

              <label>
                Product Image

                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleNewImageChange}
                />
              </label>

              {newProductPreview && (
                <div className="admin-image-preview">
                  <p>IMAGE PREVIEW</p>

                  <img
                    src={newProductPreview}
                    alt="Product preview"
                  />
                </div>
              )}

              <button
                type="submit"
                className="admin-save-button"
              >
                ADD PRODUCT
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ==========================================
          EDIT PRODUCT
      ========================================== */}

      {editProductOpen && editingProduct && (
        <div
          className="admin-modal-overlay"
          onClick={() => {
            setEditProductOpen(false);
            setEditingProduct(null);
            setEditProductImage(null);
            setEditProductPreview("");
          }}
        >
          <div
            className="admin-modal"
            onClick={(event) =>
              event.stopPropagation()
            }
          >
            <div className="admin-modal-header">
              <div>
                <p className="section-label">
                  ORLÈNE
                </p>

                <h2>Edit Product</h2>
              </div>

              <button
                type="button"
                className="close-cart"
                onClick={() => {
                  setEditProductOpen(false);
                  setEditingProduct(null);
                  setEditProductImage(null);
                  setEditProductPreview("");
                }}
              >
                ×
              </button>
            </div>

            <form
              className="admin-product-form"
              onSubmit={handleUpdateProduct}
            >
              <label>
                Product Name

                <input
                  type="text"
                  name="name"
                  value={editingProduct.name || ""}
                  onChange={handleEditChange}
                  required
                />
              </label>

              <label>
                Description

                <textarea
                  name="description"
                  value={
                    editingProduct.description ||
                    ""
                  }
                  onChange={handleEditChange}
                />
              </label>

              <label>
                Price

                <input
                  type="number"
                  name="price"
                  min="0"
                  value={editingProduct.price}
                  onChange={handleEditChange}
                  required
                />
              </label>

              <label>
                Category

                <select
                  name="category"
                  value={editingProduct.category}
                  onChange={handleEditChange}
                >
                  <option value="Necklaces">
                    Necklaces
                  </option>

                  <option value="Bracelets">
                    Bracelets
                  </option>

                  <option value="Earrings">
                    Earrings
                  </option>

                  <option value="Rings">
                    Rings
                  </option>
                </select>
              </label>

              <label>
                Stock

                <input
                  type="number"
                  name="stock"
                  min="0"
                  value={editingProduct.stock}
                  onChange={handleEditChange}
                  required
                />
              </label>

              {/* CURRENT / NEW IMAGE */}

              <label>
                Change Product Image

                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleEditImageChange}
                />
              </label>

              {editProductPreview && (
                <div className="admin-image-preview">
                  <p>PRODUCT IMAGE</p>

                  <img
                    src={editProductPreview}
                    alt="Product preview"
                  />

                  {!editProductImage && (
                    <span>
                      Current image
                    </span>
                  )}

                  {editProductImage && (
                    <span>
                      New image selected
                    </span>
                  )}
                </div>
              )}

              <button
                type="submit"
                className="admin-save-button"
              >
                SAVE CHANGES
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}

export default Admin;