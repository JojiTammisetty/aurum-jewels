import React, { useState, useEffect } from 'react';
import { useAuth, authFetch } from '../context/AuthContext';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { Users, Package, Gem, MessageSquare, Calendar, Newspaper, BarChart3, Settings, ArrowLeft, Plus, X, Upload, Trash2 } from 'lucide-react';
import { setupStorage } from '../lib/setupSupabase';
import { stopLenis, startLenis } from '../hooks/useLenis';

type Tab = 'dashboard' | 'products' | 'collections' | 'gold-rates' | 'users' | 'appointments' | 'messages' | 'explore' | 'featured' | 'signature';

const validTabs: Tab[] = ['dashboard', 'products', 'collections', 'gold-rates', 'users', 'appointments', 'messages', 'explore', 'featured', 'signature'];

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
  const [signatureCollections, setSignatureCollections] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showProductModal, setShowProductModal] = useState(false);
  const [showCollectionModal, setShowCollectionModal] = useState(false);
  const [showExploreModal, setShowExploreModal] = useState(false);
  const [showFeaturedModal, setShowFeaturedModal] = useState(false);
  const [showRateModal, setShowRateModal] = useState(false);
  const [showSignatureModal, setShowSignatureModal] = useState(false);
  const [productForm, setProductForm] = useState({ name: '', category: '', price: '', purity: '', description: '', image: '' });
  const [collectionForm, setCollectionForm] = useState({ title: '', description: '', image: '' });
  const [exploreForm, setExploreForm] = useState({ title: '', description: '', image: '', button_text: 'Explore', button_link: '/store' });
  const [featuredForm, setFeaturedForm] = useState({ product_id: '', display_order: '0' });
  const [rateForm, setRateForm] = useState({ metal: '', purity: '', price: '', unit: 'per gram' });
  const [signatureForm, setSignatureForm] = useState({ title: '', subtitle: '', image: '' });
  const [submitting, setSubmitting] = useState(false);
  const [productImagePreview, setProductImagePreview] = useState('');
  const [collectionImagePreview, setCollectionImagePreview] = useState('');
  const [exploreImagePreview, setExploreImagePreview] = useState('');
  const [signatureImagePreview, setSignatureImagePreview] = useState('');
  const [uploadingImage, setUploadingImage] = useState(false);

  const tab: Tab = validTabs.includes(urlTab as Tab) ? (urlTab as Tab) : 'dashboard';
  const showMenu = tab === 'dashboard';

  const anyModalOpen = showProductModal || showCollectionModal || showExploreModal || showFeaturedModal || showRateModal || showSignatureModal;

  useEffect(() => {
    if (!isAdmin) return;
    setupStorage();
    loadTab(tab);
  }, [tab, isAdmin]);

  useEffect(() => {
    if (anyModalOpen) {
      document.body.style.overflow = 'hidden';
      stopLenis();
    } else {
      document.body.style.overflow = '';
      startLenis();
    }
    return () => {
      document.body.style.overflow = '';
      startLenis();
    };
  }, [anyModalOpen]);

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
        if (t === 'signature') setSignatureCollections(data.collections || []);
      }
    } catch {}
    setLoading(false);
  };

  const handleTabClick = (t: Tab) => {
    navigate(`/admin/${t}`);
  };

  const closeModal = (type: string) => {
    if (type === 'product') { setShowProductModal(false); setProductForm({ name: '', category: '', price: '', purity: '', description: '', image: '' }); setProductImagePreview(''); }
    if (type === 'collection') { setShowCollectionModal(false); setCollectionForm({ title: '', description: '', image: '' }); setCollectionImagePreview(''); }
    if (type === 'explore') { setShowExploreModal(false); setExploreForm({ title: '', description: '', image: '', button_text: 'Explore', button_link: '/store' }); setExploreImagePreview(''); }
    if (type === 'featured') { setShowFeaturedModal(false); setFeaturedForm({ product_id: '', display_order: '0' }); }
    if (type === 'rate') { setShowRateModal(false); setRateForm({ metal: '', purity: '', price: '', unit: 'per gram' }); }
    if (type === 'signature') { setShowSignatureModal(false); setSignatureForm({ title: '', subtitle: '', image: '' }); setSignatureImagePreview(''); }
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await authFetch('/api/admin/products', { method: 'POST', body: JSON.stringify(productForm) });
      const data = await res.json();
      if (data.success) { closeModal('product'); loadTab('products'); }
      else alert(data.message || 'Failed to add product');
    } catch { alert('Connection error'); }
    setSubmitting(false);
  };

  const handleAddCollection = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await authFetch('/api/admin/collections', { method: 'POST', body: JSON.stringify(collectionForm) });
      const data = await res.json();
      if (data.success) { closeModal('collection'); loadTab('collections'); }
      else alert(data.message || 'Failed to add collection');
    } catch { alert('Connection error'); }
    setSubmitting(false);
  };

  const handleAddExplore = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await authFetch('/api/admin/explore', { method: 'POST', body: JSON.stringify(exploreForm) });
      const data = await res.json();
      if (data.success) { closeModal('explore'); loadTab('explore'); }
      else alert(data.message || 'Failed to add explore card');
    } catch { alert('Connection error'); }
    setSubmitting(false);
  };

  const handleAddFeatured = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await authFetch('/api/admin/featured', { method: 'POST', body: JSON.stringify({ product_id: featuredForm.product_id, display_order: parseInt(featuredForm.display_order) || 0 }) });
      const data = await res.json();
      if (data.success) { closeModal('featured'); loadTab('featured'); }
      else alert(data.message || 'Failed to add featured product');
    } catch { alert('Connection error'); }
    setSubmitting(false);
  };

  const handleAddRate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await authFetch('/api/admin/gold-rates', { method: 'POST', body: JSON.stringify(rateForm) });
      const data = await res.json();
      if (data.success) { closeModal('rate'); loadTab('gold-rates'); }
      else alert(data.message || 'Failed to add rate');
    } catch { alert('Connection error'); }
    setSubmitting(false);
  };

  const handleAddSignature = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const id = signatureForm.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      const res = await authFetch('/api/admin/signature', { method: 'POST', body: JSON.stringify({ id, title: signatureForm.title, subtitle: signatureForm.subtitle, image: signatureForm.image }) });
      const data = await res.json();
      if (data.success) { closeModal('signature'); loadTab('signature'); }
      else alert(data.message || 'Failed to add signature collection');
    } catch { alert('Connection error'); }
    setSubmitting(false);
  };

  const handleDelete = async (type: string, id: string) => {
    if (!confirm('Are you sure you want to delete this item?')) return;
    try {
      let url = '';
      if (type === 'product') url = `/api/admin/products/${id}`;
      else if (type === 'collection') url = `/api/admin/collections/${id}`;
      else if (type === 'explore') url = `/api/admin/explore/${id}`;
      else if (type === 'featured') url = `/api/admin/featured/${id}`;
      else if (type === 'rate') url = `/api/admin/gold-rates/${id}`;
      else if (type === 'signature') url = `/api/admin/signature/${id}`;

      if (url) {
        await authFetch(url, { method: 'DELETE' });
        loadTab(tab);
      }
    } catch {}
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: string) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;

    const fileName = `${type}_${Date.now()}_${file.name}`;
    setUploadingImage(true);

    const reader = new FileReader();
    reader.onload = (event) => {
      const preview = event.target?.result as string;
      if (type === 'product') setProductImagePreview(preview);
      else if (type === 'collection') setCollectionImagePreview(preview);
      else if (type === 'explore') setExploreImagePreview(preview);
      else if (type === 'signature') setSignatureImagePreview(preview);
    };
    reader.readAsDataURL(file);

    try {
      const base64 = await new Promise<string>((resolve, reject) => {
        const r = new FileReader();
        r.onload = () => resolve((r.result as string).split(',')[1]);
        r.onerror = reject;
        r.readAsDataURL(file);
      });

      const res = await authFetch('/api/admin/upload', {
        method: 'POST',
        body: JSON.stringify({ file: base64, fileName, contentType: file.type }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.message || 'Upload failed');

      if (type === 'product') setProductForm(prev => ({ ...prev, image: data.url }));
      else if (type === 'collection') setCollectionForm(prev => ({ ...prev, image: data.url }));
      else if (type === 'explore') setExploreForm(prev => ({ ...prev, image: data.url }));
      else if (type === 'signature') setSignatureForm(prev => ({ ...prev, image: data.url }));
    } catch (err: any) {
      alert(err.message || 'Failed to upload image.');
      if (type === 'product') { setProductImagePreview(''); setProductForm(prev => ({ ...prev, image: '' })); }
      else if (type === 'collection') { setCollectionImagePreview(''); setCollectionForm(prev => ({ ...prev, image: '' })); }
      else if (type === 'explore') { setExploreImagePreview(''); setExploreForm(prev => ({ ...prev, image: '' })); }
      else if (type === 'signature') { setSignatureImagePreview(''); setSignatureForm(prev => ({ ...prev, image: '' })); }
    } finally {
      setUploadingImage(false);
    }
  };

  if (authLoading) return null;
  if (!isAdmin) return <Navigate to="/auth" replace />;

  const inputClass = "w-full bg-transparent border border-[#D4AF37]/50 px-4 py-3 font-body text-sm text-white placeholder:text-gray-400 outline-none focus:border-[#D4AF37]";
  const btnClass = "w-full py-3 border border-[#D4AF37] text-[#D4AF37] font-body text-sm tracking-widest uppercase hover:bg-[#D4AF37] hover:text-[#1c1a17] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed";
  const deleteBtnClass = "p-1 text-red-400 hover:text-red-300 transition-colors";

  const tabs: { key: Tab; label: string; icon: any }[] = [
    { key: 'products', label: 'Products', icon: Package },
    { key: 'collections', label: 'Collections', icon: Gem },
    { key: 'explore', label: 'Explore', icon: Newspaper },
    { key: 'featured', label: 'Featured', icon: Settings },
    { key: 'signature', label: 'Signature', icon: Gem },
    { key: 'gold-rates', label: 'Gold Rates', icon: Gem },
    { key: 'users', label: 'Users', icon: Users },
    { key: 'appointments', label: 'Appointments', icon: Calendar },
    { key: 'messages', label: 'Messages', icon: MessageSquare },
  ];

  // Modal classes use explicit hex colors because 'matte-black' is remapped to ivory in the light theme
  const modalOverlayClass = "fixed inset-0 z-[2000] bg-black/70 flex items-center justify-center p-4";
  const modalInnerClass = "w-full max-w-lg";
  const modalBoxClass = "bg-[#1c1a17] border border-[#D4AF37]/50 w-full max-h-[88vh] flex flex-col shadow-2xl";

  const ImageUpload = ({ preview, uploading, type }: { preview: string; uploading: boolean; type: string }) => (
    <div className="border border-gold-dim/50 p-4">
      <label className={`flex flex-col items-center gap-2 ${uploading ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}>
        <Upload size={24} className="text-champagne" />
        <span className="font-body text-sm text-mid-grey">{uploading ? 'Uploading...' : preview ? 'Change Image' : 'Upload Image'}</span>
        <input type="file" accept="image/*" disabled={uploading} onChange={(e) => handleFileUpload(e, type)} className="hidden" />
      </label>
      {preview && (
        <div className="mt-4 relative">
          <img src={preview} alt="Preview" className="w-full h-32 object-cover border border-gold-dim/30" />
          {!uploading && (
            <button type="button" onClick={() => {
              if (type === 'product') { setProductImagePreview(''); setProductForm(prev => ({ ...prev, image: '' })); }
              else if (type === 'collection') { setCollectionImagePreview(''); setCollectionForm(prev => ({ ...prev, image: '' })); }
              else if (type === 'explore') { setExploreImagePreview(''); setExploreForm(prev => ({ ...prev, image: '' })); }
              else if (type === 'signature') { setSignatureImagePreview(''); setSignatureForm(prev => ({ ...prev, image: '' })); }
            }} className="absolute top-2 right-2 p-1 bg-matte-black/80 text-pure-white hover:text-champagne">
              <X size={14} />
            </button>
          )}
        </div>
      )}
    </div>
  );

  return (
    <div className="page-enter pt-32 pb-24 bg-matte-black min-h-screen">
      <div className="max-w-[1400px] mx-auto px-6 md:px-12">
        <div style={{ textAlign: 'left' }} className="mb-12">
          {showMenu ? (
            <button onClick={() => navigate('/')} className="flex items-center gap-2 mb-6 text-champagne hover:text-pure-white transition-colors">
              <ArrowLeft size={18} /><span className="font-body text-sm uppercase tracking-widest">Back to Home</span>
            </button>
          ) : (
            <button onClick={() => navigate('/admin/dashboard')} className="flex items-center gap-2 mb-6 text-champagne hover:text-pure-white transition-colors">
              <ArrowLeft size={18} /><span className="font-body text-sm uppercase tracking-widest">Back to Dashboard</span>
            </button>
          )}
          <h1 className="font-heading text-4xl tracking-widest text-pure-white uppercase">{showMenu ? 'Admin Panel' : tabs.find(t => t.key === tab)?.label || tab}</h1>
          <div className="w-12 h-[1px] bg-champagne mt-4" />
        </div>

        {showMenu ? (
          <div className="flex flex-col lg:flex-row gap-8">
            <div className="lg:w-64 flex-shrink-0">
              <div className="flex flex-col gap-2">
                {tabs.map(t => (
                  <button key={t.key} onClick={() => handleTabClick(t.key)}
                    className="flex items-center gap-4 px-6 py-4 border border-gold-dim/30 hover:border-champagne hover:bg-champagne/5 transition-all duration-300">
                    <t.icon size={20} className="text-champagne" />
                    <span className="font-body text-sm tracking-widest uppercase text-pure-white">{t.label}</span>
                  </button>
                ))}
              </div>
            </div>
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
          <div className="min-h-[50vh]">
            {loading ? (
              <p className="font-body text-mid-grey text-center py-20">Loading...</p>
            ) : tab === 'products' ? (
              <div>
                <div className="flex justify-end mb-6">
                  <button onClick={() => setShowProductModal(true)} className="flex items-center gap-2 px-4 py-2 border border-champagne text-champagne hover:bg-champagne hover:text-matte-black transition-all duration-300">
                    <Plus size={16} /><span className="font-body text-sm uppercase tracking-widest">Add Product</span>
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead><tr className="border-b border-gold-dim/30 text-left text-mid-grey text-xs uppercase tracking-widest">
                      <th className="pb-3 pr-4">Name</th><th className="pb-3 pr-4">Category</th><th className="pb-3 pr-4">Price</th><th className="pb-3 pr-4">Purity</th><th className="pb-3"></th>
                    </tr></thead>
                    <tbody>
                      {products.map(p => (
                        <tr key={p.id} className="border-b border-gold-dim/10">
                          <td className="py-3 pr-4 text-pure-white">{p.name}</td>
                          <td className="py-3 pr-4 text-mid-grey">{p.category}</td>
                          <td className="py-3 pr-4 text-champagne">₹{Number(p.price).toLocaleString('en-IN')}</td>
                          <td className="py-3 pr-4 text-mid-grey">{p.purity}</td>
                          <td className="py-3"><button onClick={() => handleDelete('product', p.id)} className={deleteBtnClass}><Trash2 size={14} /></button></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : tab === 'collections' ? (
              <div>
                <div className="flex justify-end mb-6">
                  <button onClick={() => setShowCollectionModal(true)} className="flex items-center gap-2 px-4 py-2 border border-champagne text-champagne hover:bg-champagne hover:text-matte-black transition-all duration-300">
                    <Plus size={16} /><span className="font-body text-sm uppercase tracking-widest">Add Collection</span>
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead><tr className="border-b border-gold-dim/30 text-left text-mid-grey text-xs uppercase tracking-widest">
                      <th className="pb-3 pr-4">Title</th><th className="pb-3 pr-4">ID</th><th className="pb-3 pr-4">Active</th><th className="pb-3"></th>
                    </tr></thead>
                    <tbody>
                      {collections.map(c => (
                        <tr key={c.id} className="border-b border-gold-dim/10">
                          <td className="py-3 pr-4 text-pure-white">{c.title}</td>
                          <td className="py-3 pr-4 text-mid-grey">{c.id}</td>
                          <td className="py-3 pr-4">{c.is_active ? <span className="text-green-400">Active</span> : <span className="text-red-400">Inactive</span>}</td>
                          <td className="py-3"><button onClick={() => handleDelete('collection', c.id)} className={deleteBtnClass}><Trash2 size={14} /></button></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : tab === 'explore' ? (
              <div>
                <div className="flex justify-end mb-6">
                  <button onClick={() => setShowExploreModal(true)} className="flex items-center gap-2 px-4 py-2 border border-champagne text-champagne hover:bg-champagne hover:text-matte-black transition-all duration-300">
                    <Plus size={16} /><span className="font-body text-sm uppercase tracking-widest">Add Explore Card</span>
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead><tr className="border-b border-gold-dim/30 text-left text-mid-grey text-xs uppercase tracking-widest">
                      <th className="pb-3 pr-4">Title</th><th className="pb-3 pr-4">Description</th><th className="pb-3 pr-4">Link</th><th className="pb-3 pr-4">Active</th><th className="pb-3"></th>
                    </tr></thead>
                    <tbody>
                      {exploreCards.map(c => (
                        <tr key={c.id} className="border-b border-gold-dim/10">
                          <td className="py-3 pr-4 text-pure-white">{c.title}</td>
                          <td className="py-3 pr-4 text-mid-grey max-w-[200px] truncate">{c.description}</td>
                          <td className="py-3 pr-4 text-champagne text-xs">{c.button_link}</td>
                          <td className="py-3 pr-4">{c.is_active ? <span className="text-green-400">Active</span> : <span className="text-red-400">Inactive</span>}</td>
                          <td className="py-3"><button onClick={() => handleDelete('explore', c.id)} className={deleteBtnClass}><Trash2 size={14} /></button></td>
                        </tr>
                      ))}
                      {exploreCards.length === 0 && <tr><td colSpan={5} className="py-3 text-mid-grey text-center">No explore cards</td></tr>}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : tab === 'featured' ? (
              <div>
                <div className="flex justify-end mb-6">
                  <button onClick={() => setShowFeaturedModal(true)} className="flex items-center gap-2 px-4 py-2 border border-champagne text-champagne hover:bg-champagne hover:text-matte-black transition-all duration-300">
                    <Plus size={16} /><span className="font-body text-sm uppercase tracking-widest">Add Featured</span>
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead><tr className="border-b border-gold-dim/30 text-left text-mid-grey text-xs uppercase tracking-widest">
                      <th className="pb-3 pr-4">Name</th><th className="pb-3 pr-4">Category</th><th className="pb-3 pr-4">Price</th><th className="pb-3 pr-4">Order</th><th className="pb-3"></th>
                    </tr></thead>
                    <tbody>
                      {featured.map(p => (
                        <tr key={p.id} className="border-b border-gold-dim/10">
                          <td className="py-3 pr-4 text-pure-white">{p.name}</td>
                          <td className="py-3 pr-4 text-mid-grey">{p.category}</td>
                          <td className="py-3 pr-4 text-champagne">₹{Number(p.price).toLocaleString('en-IN')}</td>
                          <td className="py-3 pr-4 text-mid-grey">{p.display_order}</td>
                          <td className="py-3"><button onClick={() => handleDelete('featured', p.id)} className={deleteBtnClass}><Trash2 size={14} /></button></td>
                        </tr>
                      ))}
                      {featured.length === 0 && <tr><td colSpan={5} className="py-3 text-mid-grey text-center">No featured products</td></tr>}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : tab === 'signature' ? (
              <div>
                <div className="flex justify-end mb-6">
                  <button onClick={() => setShowSignatureModal(true)} className="flex items-center gap-2 px-4 py-2 border border-champagne text-champagne hover:bg-champagne hover:text-matte-black transition-all duration-300">
                    <Plus size={16} /><span className="font-body text-sm uppercase tracking-widest">Add Signature</span>
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead><tr className="border-b border-gold-dim/30 text-left text-mid-grey text-xs uppercase tracking-widest">
                      <th className="pb-3 pr-4">Title</th><th className="pb-3 pr-4">Subtitle</th><th className="pb-3 pr-4">ID</th><th className="pb-3"></th>
                    </tr></thead>
                    <tbody>
                      {signatureCollections.map(c => (
                        <tr key={c.id} className="border-b border-gold-dim/10">
                          <td className="py-3 pr-4 text-pure-white">{c.title}</td>
                          <td className="py-3 pr-4 text-mid-grey">{c.subtitle}</td>
                          <td className="py-3 pr-4 text-champagne">{c.id}</td>
                          <td className="py-3"><button onClick={() => handleDelete('signature', c.id)} className={deleteBtnClass}><Trash2 size={14} /></button></td>
                        </tr>
                      ))}
                      {signatureCollections.length === 0 && <tr><td colSpan={4} className="py-3 text-mid-grey text-center">No signature collections</td></tr>}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : tab === 'gold-rates' ? (
              <div>
                <div className="flex justify-end mb-6">
                  <button onClick={() => setShowRateModal(true)} className="flex items-center gap-2 px-4 py-2 border border-champagne text-champagne hover:bg-champagne hover:text-matte-black transition-all duration-300">
                    <Plus size={16} /><span className="font-body text-sm uppercase tracking-widest">Add Rate</span>
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead><tr className="border-b border-gold-dim/30 text-left text-mid-grey text-xs uppercase tracking-widest">
                      <th className="pb-3 pr-4">Metal</th><th className="pb-3 pr-4">Purity</th><th className="pb-3 pr-4">Price</th><th className="pb-3"></th>
                    </tr></thead>
                    <tbody>
                      {rates.map(r => (
                        <tr key={r.id} className="border-b border-gold-dim/10">
                          <td className="py-3 pr-4 text-pure-white">{r.metal}</td>
                          <td className="py-3 pr-4 text-mid-grey">{r.purity}</td>
                          <td className="py-3 pr-4 text-champagne">{r.price}</td>
                          <td className="py-3"><button onClick={() => handleDelete('rate', r.id)} className={deleteBtnClass}><Trash2 size={14} /></button></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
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
            ) : (
              <p className="font-body text-mid-grey text-center py-20">Loading {tab}...</p>
            )}
          </div>
        )}

        {/* Add Product Modal */}
        {showProductModal && (
          <div className={modalOverlayClass}>
            <div className={modalInnerClass}>
              <div className={modalBoxClass} data-lenis-prevent>
                <div className="flex items-center justify-between p-6 border-b border-[#D4AF37]/50 shrink-0">
                  <h2 className="font-heading text-xl tracking-widest uppercase text-champagne">Add Product</h2>
                  <button onClick={() => closeModal('product')} className="text-white hover:text-champagne"><X size={24} /></button>
                </div>
                <form onSubmit={handleAddProduct} className="p-6 space-y-4 overflow-y-auto flex-1">
                  <input required placeholder="Product Name" value={productForm.name} onChange={e => setProductForm(p => ({ ...p, name: e.target.value }))} className={inputClass} />
                  <input required placeholder="Category" value={productForm.category} onChange={e => setProductForm(p => ({ ...p, category: e.target.value }))} className={inputClass} />
                  <input required type="number" placeholder="Price" value={productForm.price} onChange={e => setProductForm(p => ({ ...p, price: e.target.value }))} className={inputClass} />
                  <input required placeholder="Purity (e.g. 22K)" value={productForm.purity} onChange={e => setProductForm(p => ({ ...p, purity: e.target.value }))} className={inputClass} />
                  <ImageUpload preview={productImagePreview} uploading={uploadingImage} type="product" />
                  <textarea placeholder="Description" value={productForm.description} onChange={e => setProductForm(p => ({ ...p, description: e.target.value }))} className={`${inputClass} h-24 resize-none`} />
                  <button type="submit" disabled={submitting || uploadingImage} className={btnClass}>{submitting ? 'Adding...' : 'Add Product'}</button>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Add Collection Modal */}
        {showCollectionModal && (
          <div className={modalOverlayClass}>
            <div className={modalInnerClass}>
              <div className={modalBoxClass} data-lenis-prevent>
                <div className="flex items-center justify-between p-6 border-b border-[#D4AF37]/50 shrink-0">
                  <h2 className="font-heading text-xl tracking-widest uppercase text-champagne">Add Collection</h2>
                  <button onClick={() => closeModal('collection')} className="text-white hover:text-champagne"><X size={24} /></button>
                </div>
                <form onSubmit={handleAddCollection} className="p-6 space-y-4 overflow-y-auto flex-1">
                  <input required placeholder="Collection Title" value={collectionForm.title} onChange={e => setCollectionForm(c => ({ ...c, title: e.target.value }))} className={inputClass} />
                  <ImageUpload preview={collectionImagePreview} uploading={uploadingImage} type="collection" />
                  <textarea placeholder="Description" value={collectionForm.description} onChange={e => setCollectionForm(c => ({ ...c, description: e.target.value }))} className={`${inputClass} h-24 resize-none`} />
                  <button type="submit" disabled={submitting || uploadingImage} className={btnClass}>{submitting ? 'Adding...' : 'Add Collection'}</button>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Add Explore Modal */}
        {showExploreModal && (
          <div className={modalOverlayClass}>
            <div className={modalInnerClass}>
              <div className={modalBoxClass} data-lenis-prevent>
                <div className="flex items-center justify-between p-6 border-b border-[#D4AF37]/50 shrink-0">
                  <h2 className="font-heading text-xl tracking-widest uppercase text-champagne">Add Explore Card</h2>
                  <button onClick={() => closeModal('explore')} className="text-white hover:text-champagne"><X size={24} /></button>
                </div>
                <form onSubmit={handleAddExplore} className="p-6 space-y-4 overflow-y-auto flex-1">
                  <input required placeholder="Title" value={exploreForm.title} onChange={e => setExploreForm(f => ({ ...f, title: e.target.value }))} className={inputClass} />
                  <input required placeholder="Description" value={exploreForm.description} onChange={e => setExploreForm(f => ({ ...f, description: e.target.value }))} className={inputClass} />
                  <ImageUpload preview={exploreImagePreview} uploading={uploadingImage} type="explore" />
                  <input placeholder="Button Text" value={exploreForm.button_text} onChange={e => setExploreForm(f => ({ ...f, button_text: e.target.value }))} className={inputClass} />
                  <input placeholder="Button Link" value={exploreForm.button_link} onChange={e => setExploreForm(f => ({ ...f, button_link: e.target.value }))} className={inputClass} />
                  <button type="submit" disabled={submitting || uploadingImage} className={btnClass}>{submitting ? 'Adding...' : 'Add Explore Card'}</button>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Add Featured Modal */}
        {showFeaturedModal && (
          <div className={modalOverlayClass}>
            <div className={modalInnerClass}>
              <div className={modalBoxClass} data-lenis-prevent>
                <div className="flex items-center justify-between p-6 border-b border-[#D4AF37]/50 shrink-0">
                  <h2 className="font-heading text-xl tracking-widest uppercase text-champagne">Add Featured Product</h2>
                  <button onClick={() => closeModal('featured')} className="text-white hover:text-champagne"><X size={24} /></button>
                </div>
                <form onSubmit={handleAddFeatured} className="p-6 space-y-4 overflow-y-auto flex-1">
                  <select value={featuredForm.product_id} onChange={e => setFeaturedForm(f => ({ ...f, product_id: e.target.value }))} required className={inputClass}>
                    <option value="">Select a product</option>
                    {products.map(p => <option key={p.id} value={p.id}>{p.name} (₹{Number(p.price).toLocaleString('en-IN')})</option>)}
                  </select>
                  <input type="number" placeholder="Display Order" value={featuredForm.display_order} onChange={e => setFeaturedForm(f => ({ ...f, display_order: e.target.value }))} className={inputClass} />
                  <button type="submit" disabled={submitting} className={btnClass}>{submitting ? 'Adding...' : 'Add Featured'}</button>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Add Gold Rate Modal */}
        {showRateModal && (
          <div className={modalOverlayClass}>
            <div className={modalInnerClass}>
              <div className={modalBoxClass} data-lenis-prevent>
                <div className="flex items-center justify-between p-6 border-b border-[#D4AF37]/50 shrink-0">
                  <h2 className="font-heading text-xl tracking-widest uppercase text-champagne">Add Gold Rate</h2>
                  <button onClick={() => closeModal('rate')} className="text-white hover:text-champagne"><X size={24} /></button>
                </div>
                <form onSubmit={handleAddRate} className="p-6 space-y-4 overflow-y-auto flex-1">
                  <input required placeholder="Metal (e.g. Gold)" value={rateForm.metal} onChange={e => setRateForm(r => ({ ...r, metal: e.target.value }))} className={inputClass} />
                  <input required placeholder="Purity (e.g. 24K Gold)" value={rateForm.purity} onChange={e => setRateForm(r => ({ ...r, purity: e.target.value }))} className={inputClass} />
                  <input required placeholder="Price (e.g. ₹7,150/g)" value={rateForm.price} onChange={e => setRateForm(r => ({ ...r, price: e.target.value }))} className={inputClass} />
                  <button type="submit" disabled={submitting} className={btnClass}>{submitting ? 'Adding...' : 'Add Rate'}</button>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Add Signature Modal */}
        {showSignatureModal && (
          <div className={modalOverlayClass}>
            <div className={modalInnerClass}>
              <div className={modalBoxClass} data-lenis-prevent>
                <div className="flex items-center justify-between p-6 border-b border-[#D4AF37]/50 shrink-0">
                  <h2 className="font-heading text-xl tracking-widest uppercase text-champagne">Add Signature Collection</h2>
                  <button onClick={() => closeModal('signature')} className="text-white hover:text-champagne"><X size={24} /></button>
                </div>
                <form onSubmit={handleAddSignature} className="p-6 space-y-4 overflow-y-auto flex-1">
                  <input required placeholder="Title (e.g. The Royal Collection)" value={signatureForm.title} onChange={e => setSignatureForm(s => ({ ...s, title: e.target.value }))} className={inputClass} />
                  <input required placeholder="Subtitle (e.g. High Jewellery)" value={signatureForm.subtitle} onChange={e => setSignatureForm(s => ({ ...s, subtitle: e.target.value }))} className={inputClass} />
                  <ImageUpload preview={signatureImagePreview} uploading={uploadingImage} type="signature" />
                  <button type="submit" disabled={submitting || uploadingImage} className={btnClass}>{submitting ? 'Adding...' : 'Add Signature'}</button>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
