import { useState, useEffect } from "react";
import "./point-of-sale.css";

export default function PointOfSale() {
  const [products, setProducts] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(false);

  // 1. Fetch products from your Django ProductListAPIView
  const fetchProducts = async () => {
    try {
      const response = await fetch("http://127.0.0.1:8000/api/v1/products/");
      if (response.ok) {
        const data = await response.json();
        setProducts(data);
      }
    } catch (error) {
      console.error("Error fetching products:", error);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // 2. Click a product card to add it to the cart (or increment quantity)
  const handleAddToCart = (product) => {
    if (product.quantity <= 0) {
      alert(`${product.title} is out of stock!`);
      return;
    }

    setCart((prevCart) => {
      const existingItem = prevCart.find((item) => item.id === product.id);
      if (existingItem) {
        if (existingItem.quantity >= product.quantity) {
          alert(`Only ${product.quantity} in stock!`);
          return prevCart;
        }
        return prevCart.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prevCart, { ...product, quantity: 1 }];
    });
  };

  // 3. Increment or decrement a specific item inside the cart
  const handleIncrement = (id) => {
    setCart((prevCart) =>
      prevCart.map((item) => {
        if (item.id === id) {
          if (item.quantity >= item.maxStock) return item;
          return { ...item, quantity: item.quantity + 1 };
        }
        return item;
      })
    );
  };

  const handleDecrement = (id) => {
    setCart((prevCart) =>
      prevCart
        .map((item) =>
          item.id === id ? { ...item, quantity: item.quantity - 1 } : item
        )
        .filter((item) => item.quantity > 0) 
    );
  };

  const handleResetCart = () => {
    setCart([]);
  };

  
  const handleCheckout = async () => {
    if (cart.length === 0) {
      alert("Your cart is empty!");
      return;
    }

    setLoading(true);
    const token = localStorage.getItem("token");

    try {
      const response = await fetch("http://127.0.0.1:8000/api/checkout/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Token ${token}` } : {}),
        },
        body: JSON.stringify({
          items: cart.map((item) => ({
            id: item.id,
            quantity: item.quantity,
          })),
        }),
      });

      const data = await response.json();

      if (response.ok) {
        alert(`Sale #${data.sale_id} completed! Total: Ksh ${data.total_amount}`);
        setCart([]);
        fetchProducts(); // Refresh product stock numbers immediately
      } else {
        alert(data.error || "Checkout failed.");
      }
    } catch (error) {
      console.error("Checkout error:", error);
      alert("Network error during checkout.");
    } finally {
      setLoading(false);
    }
  };

  // Filter products by search input
  const filteredProducts = products.filter((p) =>
    p.title?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Calculate total Ksh amount
  const totalAmount = cart.reduce(
    (sum, item) => sum + parseFloat(item.price) * item.quantity,
    0
  );

  return (
    <div className="container-fluid main-area py-2">
      <div className="row g-4">
        {/* LEFT SIDE: Search & Product Grid */}
        <div className="col-12 col-lg-7 search-products">
          <div className="search-bar mb-4">
            <input
              type="search"
              name="search-product"
              className="form-control pos-search-input"
              placeholder="Search by product name or SKU..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="row row-cols-1 row-cols-sm-2 row-cols-md-3 g-3 display-products">
            {filteredProducts.map((product) => (
              <div className="col" key={product.id}>
                <div
                  onClick={() =>
                    handleAddToCart({ ...product, maxStock: product.quantity })
                  }
                  className="product-card h-100 d-flex flex-column justify-content-between"
                >
                  <div>
                    <div className="img-wrapper mb-2">
                      <img
                        className="product-img"
                        src={
                          product.image
                            ? product.image.startsWith('http')
                              ? product.image
                              : `http://127.0.0.1:8000${product.image}`
                            : 'https://placehold.co'
                        }
                        alt={product.title}
                      />
                    </div>

                    <h6 className="product-title mb-1">{product.title}</h6>
                  </div>

                  <div className="mt-2">
                    <div className="product-price">Ksh {product.price}</div>
                    <p className="form-text mb-0 stock-badge">
                      In stock: {product.quantity}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT SIDE: Current Sale / Cart Panel */}
        <div className="col-12 col-lg-5">
          <div className="current-sale sticky-lg-top">
            <div className="sale-header d-flex justify-content-between align-items-center pb-3 mb-3 border-bottom">
              <h4 className="mb-0 fw-semibold">Current Sale</h4>
              <div className="d-flex align-items-center gap-2">
                <span className="badge bg-light text-dark border">
                  {cart.length} Item(s)
                </span>
                {cart.length > 0 && (
                  <button
                    type="button"
                    onClick={handleResetCart}
                    className="btn btn-sm btn-outline-danger"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>

            <div className="cart-items-container mb-3">
              {cart.length === 0 ? (
                <p className="text-muted text-center py-4 mb-0">
                  Click a product on the left to add it to the sale.
                </p>
              ) : (
                cart.map((item) => (
                  <div
                    key={item.id}
                    className="product-cart d-flex justify-content-between align-items-center"
                  >
                    <div>
                      <p className="mb-0 fw-medium cart-item-name">
                        {item.title}
                      </p>
                      <small className="text-muted">
                        Ksh {item.price} each
                      </small>
                    </div>

                    <div className="qty-controls d-flex align-items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleDecrement(item.id)}
                        className="qty-btn"
                      >
                        −
                      </button>
                      <span className="display-quantity">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => handleIncrement(item.id)}
                        className="qty-btn"
                      >
                        +
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="sale-footer pt-3 border-top">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <span className="text-muted fw-medium">Total Amount</span>
                <h4 className="mb-0 fw-bold total-amount">
                  Ksh {totalAmount.toFixed(2)}
                </h4>
              </div>

              <button
                type="button"
                onClick={handleCheckout}
                disabled={loading || cart.length === 0}
                className="btn check-out w-100"
              >
                {loading ? "Processing..." : "Complete Checkout"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
