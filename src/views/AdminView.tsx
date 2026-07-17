import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Wedding, Guest } from '../types';
import { Settings, Plus, Check, Trash2, Search, LogOut } from 'lucide-react';

interface AdminViewProps {
  onBack: () => void;
}

export default function AdminView({ onBack }: AdminViewProps) {
  const [isAdminAuth, setIsAdminAuth] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loading, setLoading] = useState(false);

  const [weddings, setWeddings] = useState<Wedding[]>([]);
  const [selectedWeddingId, setSelectedWeddingId] = useState<string>('');
  const [guests, setGuests] = useState<Guest[]>([]);
  const [search, setSearch] = useState('');

  // Create Wedding State
  const [showCreate, setShowCreate] = useState(false);
  const [newWedding, setNewWedding] = useState({ title: '', host_username: '', host_password: '', khqr_img_url: '' });

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setLoginError('');
    
    // Check against admins table
    const { data, error } = await supabase
      .from('admins')
      .select('*')
      .eq('username', username)
      .eq('password', password)
      .single();

    if (error || !data) {
      setLoginError('Admin username or password incorrect');
    } else {
      setIsAdminAuth(true);
      fetchWeddings();
    }
    setLoading(false);
  };

  const fetchWeddings = async () => {
    const { data, error } = await supabase.from('weddings').select('*').order('created_at', { ascending: false });
    if (!error && data) {
      setWeddings(data);
      if (data.length > 0) {
        setSelectedWeddingId(data[0].id);
        fetchGuests(data[0].id);
      }
    }
  };

  const fetchGuests = async (weddingId: string) => {
    const { data, error } = await supabase
      .from('guests')
      .select('*')
      .eq('wedding_id', weddingId)
      .order('created_at', { ascending: false });
    if (!error && data) setGuests(data);
  };

  useEffect(() => {
    if (selectedWeddingId) fetchGuests(selectedWeddingId);
  }, [selectedWeddingId]);

  const handleCreateWedding = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await supabase.from('weddings').insert([newWedding]);
    if (!error) {
      setShowCreate(false);
      setNewWedding({ title: '', host_username: '', host_password: '', khqr_img_url: '' });
      fetchWeddings();
    } else {
      alert('Error creating wedding: ' + error.message);
    }
  };

  const approveGuest = async (id: string) => {
    const { error } = await supabase.from('guests').update({ status: 'approved' }).eq('id', id);
    if (!error) {
      setGuests(guests.map(g => g.id === id ? { ...g, status: 'approved' } : g));
    }
  };

  const deleteGuest = async (id: string) => {
    if (!confirm('តើអ្នកពិតជាចង់លុបទិន្នន័យនេះមែនទេ?')) return;
    const { error } = await supabase.from('guests').delete().eq('id', id);
    if (!error) {
      setGuests(guests.filter(g => g.id !== id));
    }
  };

  if (!isAdminAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4 font-sans">
        <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200 w-full max-w-md">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-pink-600 text-white rounded-lg mb-4 text-2xl font-bold">囍</div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-800">Admin Control Panel</h2>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            {loginError && <div className="p-3 bg-red-50 text-red-600 border border-red-200 rounded-lg text-sm font-medium">{loginError}</div>}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Admin Username</label>
              <input required type="text" value={username} onChange={e => setUsername(e.target.value)} className="w-full p-2.5 rounded-lg bg-white border border-slate-200 text-slate-800 focus:ring-2 focus:ring-pink-500 outline-none transition-shadow" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1">Admin Password</label>
              <input required type="password" value={password} onChange={e => setPassword(e.target.value)} className="w-full p-2.5 rounded-lg bg-white border border-slate-200 text-slate-800 focus:ring-2 focus:ring-pink-500 outline-none transition-shadow" />
            </div>
            <button type="submit" disabled={loading} className="w-full bg-pink-600 text-white p-2.5 rounded-lg font-semibold hover:bg-pink-700 transition-colors">
              {loading ? 'Authenticating...' : 'Login to Admin'}
            </button>
            <button type="button" onClick={onBack} className="w-full p-2.5 text-sm font-semibold text-slate-500 hover:text-slate-700 transition-colors">Cancel</button>
          </form>
        </div>
      </div>
    );
  }

  const filteredGuests = guests.filter(g => g.name.toLowerCase().includes(search.toLowerCase()) || (g.phone && g.phone.includes(search)));

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="bg-white border border-slate-200 shadow-sm rounded-xl px-6 py-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-pink-600 rounded-lg flex items-center justify-center text-white text-2xl font-bold">囍</div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-800">Admin Dashboard</h1>
              <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider mt-0.5">Wedding Coordinator Control Panel</p>
            </div>
          </div>
          <div className="flex gap-3 w-full md:w-auto">
            <select 
              value={selectedWeddingId} 
              onChange={e => setSelectedWeddingId(e.target.value)}
              className="bg-white border border-slate-200 text-slate-700 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-pink-500 outline-none flex-grow font-medium"
            >
              <option value="" disabled>Select Wedding</option>
              {weddings.map(w => <option key={w.id} value={w.id}>{w.title}</option>)}
            </select>
            <button onClick={() => setShowCreate(!showCreate)} className="px-4 py-2 bg-pink-600 text-white rounded-lg text-sm font-semibold hover:bg-pink-700 transition-colors flex items-center justify-center">
              <Plus size={18} />
            </button>
            <button onClick={onBack} className="px-4 py-2 bg-white border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 transition-colors flex items-center justify-center">
              <LogOut size={18} />
            </button>
          </div>
        </div>

        {/* Create Form */}
        {showCreate && (
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <h2 className="font-bold text-slate-800 mb-4">Create New Wedding Profile</h2>
            <form onSubmit={handleCreateWedding} className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Wedding Title</label>
                <input required type="text" value={newWedding.title} onChange={e => setNewWedding({...newWedding, title: e.target.value})} className="w-full p-2.5 rounded-lg border border-slate-200 text-sm focus:ring-2 focus:ring-pink-500 outline-none" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">KHQR ImgBB URL</label>
                <input type="url" value={newWedding.khqr_img_url} onChange={e => setNewWedding({...newWedding, khqr_img_url: e.target.value})} className="w-full p-2.5 rounded-lg border border-slate-200 text-sm focus:ring-2 focus:ring-pink-500 outline-none" placeholder="https://i.ibb.co/..." />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Host Username</label>
                <input required type="text" value={newWedding.host_username} onChange={e => setNewWedding({...newWedding, host_username: e.target.value})} className="w-full p-2.5 rounded-lg border border-slate-200 text-sm focus:ring-2 focus:ring-pink-500 outline-none" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Host Password</label>
                <input required type="text" value={newWedding.host_password} onChange={e => setNewWedding({...newWedding, host_password: e.target.value})} className="w-full p-2.5 rounded-lg border border-slate-200 text-sm focus:ring-2 focus:ring-pink-500 outline-none" />
              </div>
              <div className="md:col-span-2 pt-2">
                <button type="submit" className="px-6 py-2.5 bg-pink-600 text-white rounded-lg text-sm font-semibold hover:bg-pink-700 transition-colors">Create Event</button>
              </div>
            </form>
          </div>
        )}

        {/* Guests Table */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-4 shrink-0">
            <h3 className="font-bold text-slate-800">Guest Management</h3>
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-2.5 text-slate-400" size={16} />
              <input 
                type="text" 
                placeholder="Search guests..." 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-pink-500 outline-none text-slate-600"
              />
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-50 sticky top-0 border-b border-slate-100">
                <tr>
                  <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">ឈ្មោះភ្ញៀវ</th>
                  <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">ទំនាក់ទំនង</th>
                  <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">មកជាមួយ</th>
                  <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">ប្រាក់ចងដៃ</th>
                  <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">ស្ថានភាព</th>
                  <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredGuests.map(g => (
                  <tr key={g.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-slate-700 text-sm">{g.name}</div>
                      <div className="text-xs text-slate-500">{g.phone || 'No phone'}</div>
                    </td>
                    <td className="px-6 py-4 text-slate-500 text-sm">{g.relation_type}</td>
                    <td className="px-6 py-4 text-slate-500 text-sm">{g.companions} នាក់</td>
                    <td className="px-6 py-4 font-bold text-slate-700 text-sm">${g.amount}</td>
                    <td className="px-6 py-4 text-center">
                      {g.status === 'approved' 
                        ? <span className="px-3 py-1 rounded-full text-xs font-bold status-approved">Approved</span>
                        : <span className="px-3 py-1 rounded-full text-xs font-bold status-pending">Pending</span>
                      }
                    </td>
                    <td className="px-6 py-4 text-right space-x-2">
                      {g.status === 'pending' && (
                        <button onClick={() => approveGuest(g.id)} className="text-slate-400 hover:text-emerald-600 transition-colors" title="Approve">
                          <Check size={20} />
                        </button>
                      )}
                      <button onClick={() => deleteGuest(g.id)} className="text-slate-400 hover:text-red-600 transition-colors" title="Delete">
                        <Trash2 size={20} />
                      </button>
                    </td>
                  </tr>
                ))}
                {filteredGuests.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-6 py-8 text-center text-slate-500 text-sm">No guests found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}
