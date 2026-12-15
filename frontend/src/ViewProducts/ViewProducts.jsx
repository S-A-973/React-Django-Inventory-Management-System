import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import './view-products.css';

export default function ViewProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const REORDER_THRESHOLD = 5; // Adjust this number as needed

  // GET PRODUCTS FROM DJANGO
  const fetchProducts = async () => {
    const token = localStorage.getItem('token');

    try {
      
      const response = await fetch('http://127.0.0.1:8000/api/v1/products/', {
        headers: {
          'Content-Type': 'application/json',
          ...(token && { Authorization: `Token ${token}` }),
        },
      });

      if (!response.ok) {
        setError('Failed to fetch products.');
        setLoading(false);
        return;
      }

      const data = await response.json();
      setProducts(data);
    } catch (err) {
      setError('Cannot connect to the server. Make sure Django is running.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);


  


  // DELETE PRODUCT
  const handleDelete = async (id, productTitle) => {
    const confirmDelete = window.confirm(`Are you sure you want to delete "${productTitle}"?`);
    if (!confirmDelete) return;

    const token = localStorage.getItem('token');

    try {
      const response = await fetch(`http://127.0.0.1:8000/api/v1/products${id}/`, {
        method: 'DELETE',
        headers: {
          ...(token && { Authorization: `Token ${token}` }),
        },
      });

      if (response.ok) {
        setProducts(products.filter((item) => item.id !== id));
      } else {
        alert('Failed to delete product.');
      }
    } catch (err) {
      alert('Network error while deleting product.');
    }
  };



  // HANDLE EDIT
  

  const lowStockCount = products.filter((p) => p.quantity <= REORDER_THRESHOLD).length;

  return (
    <div className="container-fluid">
      {/* TOP OF MAIN CONTENT */}
      <div className="head d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4">
        <div className="title">
          <h3 className="mb-1">Products</h3>
          <p className="form-text mb-0">View all your products in one place</p>
        </div>

        <div className="addprod">
          <Link to="/addproduct" className="btn btn-success text-white">
            Add Products
          </Link>
        </div>
      </div>

      {/* WARN BAR */}
      <div className="warnbar mb-4">
        <span>
          The following <strong>{lowStockCount}</strong> products are below the reorder quantity ({REORDER_THRESHOLD})
        </span>
        <Link to="/lowquantityitems" className="warnbar-link">
          View low quantity items
        </Link>
      </div>

      {/* PRODUCTS TABLE */}
      <div className="row">
        <div className="col-12">
          {error && <div className="alert alert-danger">{error}</div>}

          {loading ? (
            <p className="text-muted">Loading products...</p>
          ) : (
            <div className="table-responsive bg-white rounded border">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th>#</th>
                    <th>Image</th>
                    <th>Title</th>
                    <th>SKU</th>
                    <th>Category</th>
                    <th>Price (Ksh)</th>
                    <th>Quantity</th>
                    <th className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.length === 0 ? (
                    <tr>
                      <td colSpan="8" className="text-center py-4 text-muted">
                        No products found. Click "Add Products" to get started.
                      </td>
                    </tr>
                  ) : (
                    products.map((product, index) => (
                      <tr key={product.id}>
                        <td>{index + 1}</td>
                        <td>
                          {product.image ? (
                            <img
                              src={`http://127.0.0.1:8000${product.image}`}
                              alt={product.title}
                              style={{ width: '42px', height: '42px', objectFit: 'cover', borderRadius: '6px' }}
                            />
                          ) : (
                            <span className="text-muted small">No img</span>
                          )}
                        </td>
                        <td className="fw-medium">{product.title}</td>
                        <td>{product.sku}</td>
                        <td>{product.category}</td>
                        <td>Ksh {product.price.toLocaleString()}</td>
                        <td>
                          <span
                            className={`badge ${
                              product.quantity <= REORDER_THRESHOLD
                                ? 'bg-warning text-dark'
                                : 'bg-success-subtle text-success'
                            }`}
                          >
                            {product.quantity}
                          </span>
                        </td>
                        <td className="text-end">
                          <div className="d-inline-flex gap-2">
                            <Link
                              to={`/editproduct/${product.id}`}
                              className="btn btn-sm btn-outline-primary"
                            >
                              Edit
                            </Link>
                            <button
                              type="button"
                              onClick={() => handleDelete(product.id, product.title)}
                              className="btn btn-sm btn-outline-danger"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
