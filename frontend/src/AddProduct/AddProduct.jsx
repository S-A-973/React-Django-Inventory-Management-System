import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './add-product.css';

export default function AddProduct() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: '',
    sku: '',
    description: '',
    price: '',
    quantity: '',
    category: '',
  });
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const token = localStorage.getItem('token');

    // Use FormData because ProductSerializer includes an ImageField
    const payload = new FormData();
    payload.append('title', formData.title);
    payload.append('sku', formData.sku);
    payload.append('description', formData.description);
    payload.append('price', parseInt(formData.price, 10));
    payload.append('quantity', parseInt(formData.quantity, 10));
    payload.append('category', formData.category);

    if (image) {
      payload.append('image', image);
    }

    try {
      const response = await fetch('http://127.0.0.1:8000/api/v1/products/', {
        method: 'POST',
        headers: {
          // Do not set Content-Type manually when sending FormData
          ...(token && { Authorization: `Token ${token}` }),
        },
        body: payload,
      });

      const data = await response.json();

      if (!response.ok) {
        const firstKey = Object.keys(data)[0];
        const message = Array.isArray(data[firstKey])
          ? `${firstKey}: ${data[firstKey][0]}`
          : 'Failed to add product. Please check all fields.';
        setError(message);
        setLoading(false);
        return;
      }

      navigate('/viewproducts');
    } catch (err) {
      setError('Cannot connect to the server. Make sure Django is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    return (
  return (
  <div className="container-fluid py-2 add-product-page">
    <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
      <div>
        <h3 className="card-title mb-1 fw-bold text-dark">Add New Product</h3>
        <p className="form-text mb-0">Fill in the product details, pricing, and stock quantity</p>
      </div>
      <Link to="/viewproducts" className="btn btn-outline-secondary px-3">
        <i className="bi bi-arrow-left me-1"></i> Back to Products
      </Link>
    </div>

    {error && (
      <div className="alert alert-danger py-2" role="alert">
        {error}
      </div>
    )}

    <form onSubmit={handleSubmit}>
      <div className="main-container row g-4">
        {/* LEFT COLUMN */}
        <div className="col-12 col-lg-7 product-row d-flex flex-column gap-4">
          {/* Section 1: General Information */}
          <div className="row ya-product-namena-description form-section-card mx-0">
            <div className="col-12 px-0">
              <p className="section-heading">
                <i className="bi bi-info-circle me-2 text-success"></i>General Information
              </p>

              <div className="row g-3 mb-3">
                <div className="col-12 col-md-8">
                  <label htmlFor="product-name" className="form-label product-name-label fw-semibold">
                    Product Name
                  </label>
                  <input
                    type="text"
                    name="title"
                    className="form-control custom-input"
                    id="product-name"
                    maxLength={100}
                    placeholder="e.g., Wireless Bluetooth Headphones"
                    value={formData.title}
                    onChange={handleChange}
                    required
                  />
                </div>

                {/* SKU (Required by Product model) */}
                <div className="col-12 col-md-4">
                  <label htmlFor="product-sku" className="form-label fw-semibold">
                    SKU
                  </label>
                  <input
                    type="text"
                    name="sku"
                    className="form-control custom-input"
                    id="product-sku"
                    maxLength={50}
                    placeholder="e.g., WBH-001"
                    value={formData.sku}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div>
                <label htmlFor="product-description" className="form-label product-description-label fw-semibold">
                  Product Description
                </label>
                <textarea
                  name="description"
                  className="form-control custom-input"
                  id="product-description"
                  rows="4"
                  maxLength={200}
                  placeholder="Describe features, dimensions, materials, and warranty..."
                  value={formData.description}
                  onChange={handleChange}
                  required
                ></textarea>
                <div className="form-text text-end">
                  {formData.description.length}/200 characters
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Price & Stock Quantity */}
          <div className="row ya-stock-quantity-na-price form-section-card mx-0">
            <div className="col-12 px-0">
              <p className="section-heading">
                <i className="bi bi-tag me-2 text-success"></i>Pricing & Inventory
              </p>

              <div className="row g-3">
                <div className="col-md-6">
                  <label htmlFor="product-price" className="form-label product-price-label fw-semibold">
                    Price
                  </label>
                  <div className="input-group mb-2">
                    <span className="input-group-text bg-light fw-semibold text-muted">KSh</span>
                    <input
                      type="number"
                      name="price"
                      min="0"
                      className="form-control custom-input"
                      id="product-price"
                      placeholder="0"
                      value={formData.price}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                {/* Quantity (Required by Product model) */}
                <div className="col-md-6">
                  <label htmlFor="product-quantity" className="form-label fw-semibold">
                    Stock Quantity
                  </label>
                  <input
                    type="number"
                    name="quantity"
                    min="0"
                    className="form-control custom-input mb-2"
                    id="product-quantity"
                    placeholder="0"
                    value={formData.quantity}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN */}
        <div className="col-12 col-lg-5 product-row d-flex flex-column gap-4">
          {/* Section 1: Image Upload */}
          <div className="row ya-picha form-section-card mx-0">
            <div className="col-12 px-0">
              <p className="section-heading">
                <i className="bi bi-image me-2 text-success"></i>Product Media
              </p>

              <div className="actual-pic">
                <label htmlFor="product-image" className="form-label product-img-label fw-semibold">
                  Product Image
                </label>
                <label htmlFor="product-image" className="product-upload-zone mb-0">
                  {imagePreview ? (
                    <div className="text-center">
                      <img
                        src={imagePreview}
                        alt="Preview"
                        className="img-preview mb-2"
                      />
                      <small className="text-success fw-semibold d-block">
                        <i className="bi bi-arrow-repeat me-1"></i>Click to change photo
                      </small>
                    </div>
                  ) : (
                    <div className="text-center">
                      <div className="upload-icon-circle mx-auto mb-2">
                        <i className="bi bi-cloud-arrow-up fs-4 text-success"></i>
                      </div>
                      <span className="fw-bold text-dark d-block">Click to upload product photo</span>
                      <small className="text-muted">PNG, JPG, or WEBP (Max 5MB)</small>
                    </div>
                  )}
                  <input
                    type="file"
                    id="product-image"
                    accept="image/*"
                    onChange={handleImageChange}
                    hidden
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Section 2: Category */}
          <div className="row ya-category form-section-card mx-0">
            <div className="col-12 px-0">
              <p className="section-heading">
                <i className="bi bi-folder2-open me-2 text-success"></i>Organization
              </p>

              <div>
                <label htmlFor="product-category" className="form-label product-category-label fw-semibold">
                  Category
                </label>
                <select
                  name="category"
                  className="form-select product-select custom-input"
                  id="product-category"
                  value={formData.category}
                  onChange={handleChange}
                  required
                >
                  <option value="" disabled>Choose a category...</option>
                  <option value="electronics">Electronics</option>
                  <option value="clothing">Clothing & Apparel</option>
                  <option value="home">Home & Kitchen</option>
                  <option value="health">Health & Beauty</option>
                </select>

                <div className="d-flex gap-2 justify-content-end mt-4 pt-3 border-top">
                  <Link to="/viewproducts" className="btn btn-light border px-3">
                    Cancel
                  </Link>
                  <button type="submit" className="btn btn-success px-4 fw-medium" disabled={loading}>
                    <i className="bi bi-plus-lg me-1"></i> {loading ? 'Adding...' : 'Add Item'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </form>
  </div>
);

);

  );
}
