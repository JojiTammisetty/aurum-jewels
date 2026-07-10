import React, { useState, useEffect } from 'react';
import { useAuth, authFetch } from '../context/AuthContext';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { Users, Package, Gem, MessageSquare, Calendar, Newspaper, BarChart3, Settings, ArrowLeft, Plus, X, Upload } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { setupStorage } from '../lib/setupSupabase';

type Tab = 'dashboard' | 'products' | 'collections' | 'gold-rates' | 'users' | 'appointments' | 'messages' | 'explore' | 'featured';

const validTabs: Tab[] = ['dashboard', 'products', 'collections', 'gold-rates', 'users', 'appointments', 'messages', 'explore', 'featured'];

export const Admin = () => {
  const { isAdmin, loading: authLoading } = useAuth();
  const { tab: urlTab } = useParams<{ tab: string }>();
  const navigate = useNavigate();
  const [stats, setStats] = useState<any>({});
  const [products, setProducts] = useState<any[]>([]);
  const [collections, setCollections] = useState<any[]>([]);
  const [rates, setRates] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [messages, setMessages] = useState<any[]>([]);
  const [exploreCards, setExploreCards] = useState<any[]>([]);
  const [featured, setFeatured] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showProductModal, setShowProductModal] = useState(false);
  const [showCollectionModal, setShowCollectionModal] = useState(false);
  const [productForm, setProductForm] = useState({ name: '', category: '', price: '', purity: '', description: '', image: '' });
  const [collectionForm, setCollectionForm] = useState({ title: '', description: '', image: '' });
  const [submitting, setSubmitting] = useState(false);
  const [productImagePreview, setProductImagePreview] = useState('');
  const [collectionImagePreview, setCollectionImagePreview] = useState('');

  const tab: Tab = validTabs.includes(urlTab as Tab) ? (urlTab as Tab) : 'dashboard';
  const showMenu = tab === 'dashboard';

  useEffect(() => {
    if (!isAdmin) return;
    setupStorage();
    loadTab(tab);
  }, [tab, isAdmin]);

  const loadTab = async (t: Tab) => {
    setLoading(true);
    try {
      const res = await authFetch(`/api/admin/${t}`);
      const data = await res.json();
      if (data.success) {
        if (t === 'dashboard') setStats(data.stats || {});
        if (t === 'products') setProducts(data.products || []);
        if (t === 'collections') setCollections(data.collections || []);
        if (t === 'gold-rates') setRates(data.rates || []);
        if (t === 'users') setUsers(data.users || []);
        if (t === 'appointments') setAppointments(data.appointments || []);
        if (t === 'messages') setMessages(data.messages || []);
        if (t === 'explore') setExploreCards(data.cards || []);
        if (t === 'featured') setFeatured(data.products || []);
      }
    } catch {}
    setLoading(false);
  };

  const handleTabClick = (t: Tab) => {
    navigate(`/admin/${t}`);
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await authFetch('/api/admin/products', {
        method: 'POST',
        body: JSON.stringify(productForm),
      });
      const data = await res.json();
      if (data.success) {
        setShowProductModal(false);
        setProductForm({ name: '', category: '', price: '', purity: '', description: '', image: '' });
        setProductImagePreview('');
        loadTab('products');
      } else {
        alert(data.message || 'Failed to add product');
      }
    } catch {
      alert('Connection error');
    }
    setSubmitting(false);
  };

  const handleAddCollection = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await authFetch('/api/admin/collections', {
        method: 'POST',
        body: JSON.stringify(collectionForm),
      });
      const data = await res.json();
      if (data.success) {
        setShowCollectionModal(false);
        setCollectionForm({ title: '', description: '', image: '' });
        setCollectionImagePreview('');
        loadTab('collections');
      } else {
        alert(data.message || 'Failed to add collection');
      }
    } catch {
      alert('Connection error');
    }
    setSubmitting(false);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: 'product' | 'collection') => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please select an image file');
      return;
    }

    const fileName = `${type}_${Date.now()}_${file.name}`;
    const filePath = `uploads/${fileName}`;

    // Show preview immediately
    const reader = new FileReader();
    reader.onload = (event) => {
      const preview = event.target?.result as string;
      if (type === 'product') {
        setProductImagePreview(preview);
      } else {
        setCollectionImagePreview(preview);
      }
    };
    reader.readAsDataURL(file);

    // Upload to Supabase
    const { data, error } = await supabase.storage
      .from('images')
      .upload(filePath, file);

    if (error) {
      console.error('Upload error:', error);
      alert('Failed to upload image');
      return;
    }

    const { data: urlData } = supabase.storage
      .from('images')
      .getPublicUrl(filePath);

    if (type === 'product') {
      setProductForm({ ...productForm, image: urlData.publicUrl });
    } else {
      setCollectionForm({ ...collectionForm, image: urlData.publicUrl });
    }
  };

  if (authLoading) return null;
  if (!isAdmin) return <Navigate to="/auth" replace />;

  const tabs: { key: Tab; label: string; icon: any }[] = [
    { key: 'products', label: 'Products', icon: Package },
    { key: 'collections', label: 'Collections', icon: Gem },
    { key: 'explore', label: 'Explore', icon: Newspaper },
    { key: 'featured', label: 'Featured', icon: Settings },
    { key: 'gold-rates', label: 'Gold Rates', icon: Gem },
    { key: 'users', label: 'Users', icon: Users },
    { key: 'appointments', label: 'Appointments', icon: Calendar },
    { key: 'messages', label: 'Messages', icon: MessageSquare },
  ];

  return (
    <div className="page-enter pt-32 pb-24 bg-matte-black min-h-screen">
      <div className="max-w-[1400px] mx-auto px-6 md:px-12">
        {/* Header */}
        <div style={{ textAlign: 'left' }} className="mb-12">
          {!showMenu && (
            <button
              onClick={() => navigate('/admin/dashboard')}
              className="flex items-center gap-2 mb-6 text-champagne hover:text-pure-white transition-colors"
            >
              <ArrowLeft size={18} />
              <span className="font-body text-sm uppercase tracking-widest">Back to Dashboard</span>
            </button>
          )}
          <h1 className="font-heading text-4xl tracking-widest text-pure-white uppercase">
            {showMenu ? 'Admin Panel' : tabs.find(t => t.key === tab)?.label || tab}
          </h1>
          <div className="w-12 h-[1px] bg-champagne mt-4" />
        </div>

        {/* Dashboard Menu */}
        {showMenu ? (
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Left Sidebar Menu */}
            <div className="lg:w-64 flex-shrink-0">
              <div className="flex flex-col gap-2">
                {tabs.map(t => (
                  <button
                    key={t.key}
                    onClick={() => handleTabClick(t.key)}
                    className="flex items-center gap-4 px-6 py-4 border border-gold-dim/30 hover:border-champagne hover:bg-champagne/5 transition-all duration-300"
                  >
                    <t.icon size={20} className="text-champagne" />
                    <span className="font-body text-sm tracking-widest uppercase text-pure-white">{t.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Stats */}
            <div className="flex-1">
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {Object.entries(stats).map(([key, val]) => (
                  <div key={key} className="border border-gold-dim/30 p-6 text-center">
                    <p className="font-heading text-3xl text-champagne">{String(val)}</p>
                    <p className="font-body text-xs tracking-widest uppercase text-mid-grey mt-2">{key.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase())}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          /* Content Page */
          <div className="min-h-[50vh]">
            {loading ? (
              <p className="font-body text-mid-grey text-center py-20">Loading...</p>
            ) : tab === 'products' ? (
              <div>
                <div className="flex justify-end mb-6">
                  <button
                    onClick={() => setShowProductModal(true)}
                    className="flex items-center gap-2 px-4 py-2 border border-champagne text-champagne hover:bg-champagne hover:text-matte-black transition-all duration-300"
                  >
                    <Plus size={16} />
                    <span className="font-body text-sm uppercase tracking-widest">Add Product</span>
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead><tr className="border-b border-gold-dim/30 text-left text-mid-grey text-xs uppercase tracking-widest">
                      <th className="pb-3 pr-4">Name</th><th className="pb-3 pr-4">Category</th><th className="pb-3 pr-4">Price</th><th className="pb-3">Purity</th>
                    </tr></thead>
                    <tbody>
                      {products.map(p => (
                        <tr key={p.id} className="border-b border-gold-dim/10">
                          <td className="py-3 pr-4 text-pure-white">{p.name}</td>
                          <td className="py-3 pr-4 text-mid-grey">{p.category}</td>
                          <td className="py-3 pr-4 text-champagne">₹{Number(p.price).toLocaleString('en-IN')}</td>
                          <td className="py-3 text-mid-grey">{p.purity}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : tab === 'collections' ? (
              <div>
                <div className="flex justify-end mb-6">
                  <button
                    onClick={() => setShowCollectionModal(true)}
                    className="flex items-center gap-2 px-4 py-2 border border-champagne text-champagne hover:bg-champagne hover:text-matte-black transition-all duration-300"
                  >
                    <Plus size={16} />
                    <span className="font-body text-sm uppercase tracking-widest">Add Collection</span>
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead><tr className="border-b border-gold-dim/30 text-left text-mid-grey text-xs uppercase tracking-widest">
                      <th className="pb-3 pr-4">Title</th><th className="pb-3 pr-4">ID</th><th className="pb-3">Active</th>
                    </tr></thead>
                    <tbody>
                      {collections.map(c => (
                        <tr key={c.id} className="border-b border-gold-dim/10">
                          <td className="py-3 pr-4 text-pure-white">{c.title}</td>
                          <td className="py-3 pr-4 text-mid-grey">{c.id}</td>
                          <td className="py-3">{c.is_active ? <span className="text-green-400">Active</span> : <span className="text-red-400">Inactive</span>}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : tab === 'gold-rates' ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead><tr className="border-b border-gold-dim/30 text-left text-mid-grey text-xs uppercase tracking-widest">
                    <th className="pb-3 pr-4">Metal</th><th className="pb-3 pr-4">Purity</th><th className="pb-3">Price</th>
                  </tr></thead>
                  <tbody>
                    {rates.map(r => (
                      <tr key={r.id} className="border-b border-gold-dim/10">
                        <td className="py-3 pr-4 text-pure-white">{r.metal}</td>
                        <td className="py-3 pr-4 text-mid-grey">{r.purity}</td>
                        <td className="py-3 text-champagne">{r.price}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : tab === 'users' ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead><tr className="border-b border-gold-dim/30 text-left text-mid-grey text-xs uppercase tracking-widest">
                    <th className="pb-3 pr-4">Name</th><th className="pb-3 pr-4">Email</th><th className="pb-3 pr-4">Role</th><th className="pb-3">Verified</th>
                  </tr></thead>
                  <tbody>
                    {users.map(u => (
                      <tr key={u.id} className="border-b border-gold-dim/10">
                        <td className="py-3 pr-4 text-pure-white">{u.name}</td>
                        <td className="py-3 pr-4 text-mid-grey">{u.email}</td>
                        <td className="py-3 pr-4 text-champagne uppercase text-xs">{u.role}</td>
                        <td className="py-3">{u.is_verified ? <span className="text-green-400">Yes</span> : <span className="text-red-400">No</span>}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : tab === 'appointments' ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead><tr className="border-b border-gold-dim/30 text-left text-mid-grey text-xs uppercase tracking-widest">
                    <th className="pb-3 pr-4">Name</th><th className="pb-3 pr-4">Email</th><th className="pb-3 pr-4">Type</th><th className="pb-3 pr-4">Date</th><th className="pb-3">Time</th>
                  </tr></thead>
                  <tbody>
                    {appointments.map(a => (
                      <tr key={a.id} className="border-b border-gold-dim/10">
                        <td className="py-3 pr-4 text-pure-white">{a.name}</td>
                        <td className="py-3 pr-4 text-mid-grey">{a.email}</td>
                        <td className="py-3 pr-4 text-champagne">{a.type}</td>
                        <td className="py-3 pr-4 text-mid-grey">{a.date}</td>
                        <td className="py-3 text-mid-grey">{a.time}</td>
                      </tr>
                    ))}
                    {appointments.length === 0 && <tr><td colSpan={5} className="py-3 text-mid-grey text-center">No appointments</td></tr>}
                  </tbody>
                </table>
              </div>
            ) : tab === 'messages' ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead><tr className="border-b border-gold-dim/30 text-left text-mid-grey text-xs uppercase tracking-widest">
                    <th className="pb-3 pr-4">Name</th><th className="pb-3 pr-4">Email</th><th className="pb-3">Message</th>
                  </tr></thead>
                  <tbody>
                    {messages.map(m => (
                      <tr key={m.id} className="border-b border-gold-dim/10">
                        <td className="py-3 pr-4 text-pure-white">{m.name}</td>
                        <td className="py-3 pr-4 text-mid-grey">{m.email}</td>
                        <td className="py-3 text-mid-grey">{m.message}</td>
                      </tr>
                    ))}
                    {messages.length === 0 && <tr><td colSpan={3} className="py-3 text-mid-grey text-center">No messages</td></tr>}
                  </tbody>
                </table>
              </div>
            ) : tab === 'explore' ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead><tr className="border-b border-gold-dim/30 text-left text-mid-grey text-xs uppercase tracking-widest">
                    <th className="pb-3 pr-4">Title</th><th className="pb-3 pr-4">Description</th><th className="pb-3">Active</th>
                  </tr></thead>
                  <tbody>
                    {exploreCards.map(c => (
                      <tr key={c.id} className="border-b border-gold-dim/10">
                        <td className="py-3 pr-4 text-pure-white">{c.title}</td>
                        <td className="py-3 pr-4 text-mid-grey">{c.description?.substring(0, 50)}</td>
                        <td className="py-3">{c.is_active ? <span className="text-green-400">Active</span> : <span className="text-red-400">Inactive</span>}</td>
                      </tr>
                    ))}
                    {exploreCards.length === 0 && <tr><td colSpan={3} className="py-3 text-mid-grey text-center">No explore cards</td></tr>}
                  </tbody>
                </table>
              </div>
            ) : tab === 'featured' ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead><tr className="border-b border-gold-dim/30 text-left text-mid-grey text-xs uppercase tracking-widest">
                    <th className="pb-3 pr-4">Name</th><th className="pb-3 pr-4">Category</th><th className="pb-3">Order</th>
                  </tr></thead>
                  <tbody>
                    {featured.map(p => (
                      <tr key={p.id} className="border-b border-gold-dim/10">
                        <td className="py-3 pr-4 text-pure-white">{p.name}</td>
                        <td className="py-3 pr-4 text-mid-grey">{p.category}</td>
                        <td className="py-3 text-champagne">{p.display_order}</td>
                      </tr>
                    ))}
                    {featured.length === 0 && <tr><td colSpan={3} className="py-3 text-mid-grey text-center">No featured products</td></tr>}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="font-body text-mid-grey text-center py-20">Loading {tab}...</p>
            )}
          </div>
        )}

        {/* Add Product Modal */}
        {showProductModal && (
          <div className="fixed inset-0 z-[2000] bg-matte-black/80 flex items-center justify-center p-4">
            <div className="bg-matte-black border border-gold-dim/50 w-full max-w-lg max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between p-6 border-b border-gold-dim/50">
                <h2 className="font-heading text-xl tracking-widest uppercase text-champagne">Add Product</h2>
                <button onClick={() => setShowProductModal(false)} className="text-pure-white hover:text-champagne">
                  <X size={24} />
                </button>
              </div>
              <form onSubmit={handleAddProduct} className="p-6 space-y-4">
                <input
                  type="text"
                  required
                  placeholder="Product Name"
                  value={productForm.name}
                  onChange={e => setProductForm({ ...productForm, name: e.target.value })}
                  className="w-full bg-transparent border border-gold-dim/50 px-4 py-3 font-body text-sm text-pure-white placeholder:text-mid-grey/50 outline-none focus:border-champagne"
                />
                <input
                  type="text"
                  required
                  placeholder="Category"
                  value={productForm.category}
                  onChange={e => setProductForm({ ...productForm, category: e.target.value })}
                  className="w-full bg-transparent border border-gold-dim/50 px-4 py-3 font-body text-sm text-pure-white placeholder:text-mid-grey/50 outline-none focus:border-champagne"
                />
                <input
                  type="number"
                  required
                  placeholder="Price"
                  value={productForm.price}
                  onChange={e => setProductForm({ ...productForm, price: e.target.value })}
                  className="w-full bg-transparent border border-gold-dim/50 px-4 py-3 font-body text-sm text-pure-white placeholder:text-mid-grey/50 outline-none focus:border-champagne"
                />
                <input
                  type="text"
                  required
                  placeholder="Purity (e.g. 22K, 18K)"
                  value={productForm.purity}
                  onChange={e => setProductForm({ ...productForm, purity: e.target.value })}
                  className="w-full bg-transparent border border-gold-dim/50 px-4 py-3 font-body text-sm text-pure-white placeholder:text-mid-grey/50 outline-none focus:border-champagne"
                />
                <div className="border border-gold-dim/50 p-4">
                  <label className="flex flex-col items-center gap-2 cursor-pointer">
                    <Upload size={24} className="text-champagne" />
                    <span className="font-body text-sm text-mid-grey">
                      {productImagePreview ? 'Change Image' : 'Upload Image'}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileUpload(e, 'product')}
                      className="hidden"
                    />
                  </label>
                  {productImagePreview && (
                    <div className="mt-4 relative">
                      <img src={productImagePreview} alt="Preview" className="w-full h-32 object-cover border border-gold-dim/30" />
                      <button
                        type="button"
                        onClick={() => { setProductForm({ ...productForm, image: '' }); setProductImagePreview(''); }}
                        className="absolute top-2 right-2 p-1 bg-matte-black/80 text-pure-white hover:text-champagne"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  )}
                </div>
                <textarea
                  placeholder="Description"
                  value={productForm.description}
                  onChange={e => setProductForm({ ...productForm, description: e.target.value })}
                  className="w-full bg-transparent border border-gold-dim/50 px-4 py-3 font-body text-sm text-pure-white placeholder:text-mid-grey/50 outline-none focus:border-champagne h-24 resize-none"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 border border-champagne text-champagne font-body text-sm tracking-widest uppercase hover:bg-champagne hover:text-matte-black transition-all duration-300"
                >
                  {submitting ? 'Adding...' : 'Add Product'}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Add Collection Modal */}
        {showCollectionModal && (
          <div className="fixed inset-0 z-[2000] bg-matte-black/80 flex items-center justify-center p-4">
            <div className="bg-matte-black border border-gold-dim/50 w-full max-w-lg max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between p-6 border-b border-gold-dim/50">
                <h2 className="font-heading text-xl tracking-widest uppercase text-champagne">Add Collection</h2>
                <button onClick={() => setShowCollectionModal(false)} className="text-pure-white hover:text-champagne">
                  <X size={24} />
                </button>
              </div>
              <form onSubmit={handleAddCollection} className="p-6 space-y-4">
                <input
                  type="text"
                  required
                  placeholder="Collection Title"
                  value={collectionForm.title}
                  onChange={e => setCollectionForm({ ...collectionForm, title: e.target.value })}
                  className="w-full bg-transparent border border-gold-dim/50 px-4 py-3 font-body text-sm text-pure-white placeholder:text-mid-grey/50 outline-none focus:border-champagne"
                />
                <div className="border border-gold-dim/50 p-4">
                  <label className="flex flex-col items-center gap-2 cursor-pointer">
                    <Upload size={24} className="text-champagne" />
                    <span className="font-body text-sm text-mid-grey">
                      {collectionImagePreview ? 'Change Image' : 'Upload Image'}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileUpload(e, 'collection')}
                      className="hidden"
                    />
                  </label>
                  {collectionImagePreview && (
                    <div className="mt-4 relative">
                      <img src={collectionImagePreview} alt="Preview" className="w-full h-32 object-cover border border-gold-dim/30" />
                      <button
                        type="button"
                        onClick={() => { setCollectionForm({ ...collectionForm, image: '' }); setCollectionImagePreview(''); }}
                        className="absolute top-2 right-2 p-1 bg-matte-black/80 text-pure-white hover:text-champagne"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  )}
                </div>
                <textarea
                  placeholder="Description"
                  value={collectionForm.description}
                  onChange={e => setCollectionForm({ ...collectionForm, description: e.target.value })}
                  className="w-full bg-transparent border border-gold-dim/50 px-4 py-3 font-body text-sm text-pure-white placeholder:text-mid-grey/50 outline-none focus:border-champagne h-24 resize-none"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 border border-champagne text-champagne font-body text-sm tracking-widest uppercase hover:bg-champagne hover:text-matte-black transition-all duration-300"
                >
                  {submitting ? 'Adding...' : 'Add Collection'}
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
