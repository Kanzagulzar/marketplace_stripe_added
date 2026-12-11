import { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { createProduct, updateProduct, getProductById, uploadProductImage } from '../../api/product.api';

export default function ProductForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = Boolean(id);

  const [form, setForm] = useState({
    title: '', description: '', price: '', stock: '', category: '', status: 'draft'
  });
  const [images, setImages] = useState([]); // array of Cloudinary URLs
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(isEditing);

  useEffect(() => {
    if (!isEditing) return;
    getProductById(id).then((res) => {
      const p = res.data;
      setForm({
        title: p.title,
        description: p.description || '',
        price: (p.price / 100).toString(),
        stock: p.stock.toString(),
        category: p.category || '',
        status: p.status
      });
      setImages(p.images || []);
      setLoading(false);
    });
  }, [id, isEditing]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleImageSelect = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    setError('');
    try {
      const res = await uploadProductImage(file);
      setImages((prev) => [...prev, res.data.url]);
    } catch (err) {
      setError(err.response?.data?.error || 'Image upload failed');
    } finally {
      setUploading(false);
      e.target.value = ''; // reset input so the same file can be re-selected if needed
    }
  };

  const handleRemoveImage = (urlToRemove) => {
    setImages((prev) => prev.filter((url) => url !== urlToRemove));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const payload = {
      title: form.title,
      description: form.description,
      price: Math.round(parseFloat(form.price) * 100),
      stock: parseInt(form.stock, 10),
      category: form.category,
      status: form.status,
      images
    };

    try {
      if (isEditing) {
        await updateProduct(id, payload);
      } else {
        await createProduct(payload);
      }
      navigate('/vendor/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save product');
    }
  };

  if (loading) return <p style={{ padding: '2rem' }}>Loading...</p>;

  return (
    <main className="product-form-page">
      <Link className="back-link" to="/vendor/dashboard">← Back to dashboard</Link>
      <div className="product-form-heading">
        <span className="eyebrow">Vendor workspace</span>
        <h1>{isEditing ? 'Edit product' : 'New product'}</h1>
        <p>Manage your product details and images.</p>
      </div>

      <form className="product-form-layout" onSubmit={handleSubmit}>
        <section className="product-form-panel">
          <div className="product-form-panel-heading">
            <h2>Product details</h2>
            <p>Enter the information customers will see.</p>
          </div>

          <div className="product-fields-grid">
            <label className="product-form-field">
              <span>Title</span>
              <input id="product-title" name="title" placeholder="Title" value={form.title} onChange={handleChange} required />
            </label>
            <label className="product-form-field">
              <span>Category</span>
              <input id="product-category" name="category" placeholder="Category" value={form.category} onChange={handleChange} />
            </label>
            <label className="product-form-field">
              <span>Price (USD)</span>
              <input id="product-price" name="price" type="number" step="0.01" min="0" placeholder="Price (USD)" value={form.price} onChange={handleChange} required />
            </label>
            <label className="product-form-field">
              <span>Stock</span>
              <input id="product-stock" name="stock" type="number" min="0" placeholder="Stock" value={form.stock} onChange={handleChange} required />
            </label>
            <label className="product-form-field product-form-field-wide">
              <span>Description</span>
              <textarea id="product-description" name="description" placeholder="Description" value={form.description} onChange={handleChange} rows={5} />
            </label>
            <label className="product-form-field product-form-field-wide">
              <span>Status</span>
              <select id="product-status" name="status" value={form.status} onChange={handleChange}>
                <option value="draft">Draft</option>
                <option value="active">Active</option>
              </select>
            </label>
          </div>

          {error && <p className="product-form-error" role="alert">{error}</p>}

          <button className="product-form-submit" type="submit">
            {isEditing ? 'Save changes' : 'Create product'}
          </button>
        </section>

        <aside className="product-form-panel product-image-panel">
          <div className="product-form-panel-heading">
            <h2>Product images</h2>
            <p>Upload images to show customers your product.</p>
          </div>

          <div className="product-image-preview">
            {images[0] ? (
              <img src={images[0]} alt={form.title ? `${form.title} preview` : 'Product preview'} />
            ) : (
              <div className="product-image-placeholder">
                <span aria-hidden="true">＋</span>
                <p>Product image preview</p>
              </div>
            )}
          </div>

          {images.length > 0 && (
            <div className="product-image-thumbnails">
              {images.map((url, index) => (
                <div className="product-image-thumbnail" key={url}>
                  <img src={url} alt={`${form.title || 'Product'} image ${index + 1}`} />
                  <button
                    type="button"
                    onClick={() => handleRemoveImage(url)}
                    className="icon-button"
                    aria-label={`Remove image ${index + 1}`}
                    style={{
                      position: 'absolute', top: -6, right: -6, width: 18, height: 18, borderRadius: '50%',
                      background: '#c0392b', color: 'white', fontSize: 11, border: 'none', lineHeight: '18px', padding: 0
                    }}
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}

          <label className="product-form-field product-image-upload">
            <span>Images</span>
            <input type="file" accept="image/*" onChange={handleImageSelect} disabled={uploading} />
          </label>
          {uploading && <p className="product-image-uploading">Uploading image...</p>}
        </aside>
      </form>
    </main>
  );
}
