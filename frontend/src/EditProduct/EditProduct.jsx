import './edit-product.css'
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';


export default function EditProduct() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    sku: '',
    title: '',
    category: '',
    description: '',
    price: '',
    quantity: '',
  });
  const [currentImage, setCurrentImage] = useState(null);
  const [newImage, setNewImage] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  // 1. Fetch existing product details to pre-fill the form
  useEffect(() => {
    const fetchProduct = async () => {
      const token = localStorage.getItem('token');

      try {
        const response = await fetch(`http://127.0.0.1:8000/api/v1/products/${id}/`, {
          headers: {
            ...(token && { Authorization: `Token ${token}` }),
          },
        });

        if (!response.ok) {
          setError('Could not load product details.');
          setLoading(false);
          return;
        }

        const data = await response.json();
        setFormData({
          sku: data.sku || '',
          title: data.title || '',
          category: data.category || '',
          description: data.description || '',
          price: data.price ?? '',
          quantity: data.quantity ?? '',
        });
        setCurrentImage(data.image || null);
      } catch (err) {
        setError('Cannot connect to the server. Make sure Django is running.');
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  // 2. Handle text & number input changes
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // 3. Handle new file selection
  const handleImageChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setNewImage(e.target.files[0]);
    }
  };

  // 4. Submit updated product via PUT
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);

    const token = localStorage.getItem('token');

    // Use FormData so image uploads work seamlessly alongside text fields
    const payload = new FormData();
    payload.append('sku', formData.sku);
    payload.append('title', formData.title);
    payload.append('category', formData.category);
    payload.append('description', formData.description);
    payload.append('price', formData.price);
    payload.append('quantity', formData.quantity);

    // Only append 'image' if the user chose a new file (keeps existing image otherwise)
    if (newImage) {
      payload.append('image', newImage);
    }

    try {
      const response = await fetch(`http://127.0.0.1:8000/api/v1/products/${id}/`, {
        method: 'PUT',
        headers: {
          
          ...(token && { Authorization: `Token ${token}` }),
        },
        body: payload,
      });

      const data = await response.json();

      if (!response.ok) {
        const firstKey = Object.keys(data)[0];
        const message = Array.isArray(data[firstKey])
          ? `${firstKey}: ${data[firstKey][0]}`
          : 'Failed to update product. Please check your inputs.';
        setError(message);
        setSaving(false);
        return;
      }

      // Redirect back to products list after saving
      navigate('/viewproducts');
    } catch (err) {
      setError('Cannot connect to the server. Make sure Django is running.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="container-fluid py-4">
        <p className="text-muted">Loading product details...</p>
      </div>
    );
  }

  return (
    <div className="container-fluid">
      {/* HEADER */}
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
        <div>
          <h3 className="mb-1">Edit Product</h3>
          <p className="form-text mb-0">Update product details and stock levels</p>
        </div>
        <Link to="/viewproducts" className="btn btn-outline-secondary">
          Back to Products
        </Link>
      </div>

      {/* FORM CARD */}
      <div className="row">
        <div className="col-12 col-lg-8">
          <div className="bg-white p-4 rounded border">
            {error && (
              <div className="alert alert-danger py-2" role="alert">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="row g-3 mb-3">
                {/* Title */}
                <div className="col-12 col-md-8">
                  <label className="form-label fw-medium" htmlFor="title">
                    Product Title
                  </label>
                  <input
                    id="title"
                    name="title"
                    type="text"
                    className="form-control"
                    maxLength={100}
                    value={formData.title}
                    onChange={handleChange}
                    required
                  />
                </div>

                {/* SKU */}
                <div className="col-12 col-md-4">
                  <label className="form-label fw-medium" htmlFor="sku">
                    SKU
                  </label>
                  <input
                    id="sku"
                    name="sku"
                    type="text"
                    className="form-control"
                    maxLength={50}
                    value={formData.sku}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="row g-3 mb-3">
                {/* Category */}
                <div className="col-12 col-md-4">
                  <label className="form-label fw-medium" htmlFor="category">
                    Category
                  </label>
                  <input
                    id="category"
                    name="category"
                    type="text"
                    className="form-control"
                    maxLength={50}
                    value={formData.category}
                    onChange={handleChange}
                    required
                  />
                </div>

                {/* Price */}
                <div className="col-12 col-md-4">
                  <label className="form-label fw-medium" htmlFor="price">
                    Price (Ksh)
                  </label>
                  <input
                    id="price"
                    name="price"
                    type="number"
                    min="0"
                    className="form-control"
                    value={formData.price}
                    onChange={handleChange}
                    required
                  />
                </div>

                {/* Quantity */}
                <div className="col-12 col-md-4">
                  <label className="form-label fw-medium" htmlFor="quantity">
                    Quantity
                  </label>
                  <input
                    id="quantity"
                    name="quantity"
                    type="number"
                    min="0"
                    className="form-control"
                    value={formData.quantity}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              {/* Description */}
              <div className="mb-3">
                <label className="form-label fw-medium" htmlFor="description">
                  Description
                </label>
                <textarea
                  id="description"
                  name="description"
                  rows="3"
                  maxLength={200}
                  className="form-control"
                  value={formData.description}
                  onChange={handleChange}
                  required
                />
                <div className="form-text text-end">
                  {formData.description.length}/200 characters
                </div>
              </div>

              {/* Image Upload & Preview */}
              <div className="mb-4">
                <label className="form-label fw-medium" htmlFor="image">
                  Product Image (Optional)
                </label>
                {currentImage && !newImage && (
                  <div className="mb-2">
                    <img
                      src={`http://127.0.0.1:8000${currentImage}`}
                      alt={formData.title}
                      style={{
                        width: '72px',
                        height: '72px',
                        objectFit: 'cover',
                        borderRadius: '8px',
                        border: '1px solid #dee2e6',
                      }}
                    />
                    <span className="text-muted small ms-2">Current image</span>
                  </div>
                )}
                <input
                  id="image"
                  name="image"
                  type="file"
                  accept="image/*"
                  className="form-control"
                  onChange={handleImageChange}
                />
              </div>

              {/* Submit Buttons */}
              <div className="d-flex gap-2">
                <button
                  type="submit"
                  className="btn btn-success text-white px-4"
                  disabled={saving}
                >
                  {saving ? 'Saving Changes...' : 'Save Changes'}
                </button>
                <Link to="/viewproducts" className="btn btn-light border">
                  Cancel
                </Link>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
