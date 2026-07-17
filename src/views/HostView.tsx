import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Wedding, Guest } from '../types';
import { Download, Users, DollarSign, Search, LogOut } from 'lucide-react';
import * as XLSX from 'xlsx';

interface HostViewProps {
  onBack: () => void;
}

export default function HostView({ onBack }: HostViewProps) {
  const [wedding, setWedding] = useState<Wedding | null>(null);
  const [guests, setGuests] = useState<Guest[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  
  // Login State
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setLoginError('');

    const { data, error } = await supabase
      .from('weddings')
      .select('*')
      .eq('host_username', username)
      .eq('host_password', password)
      .single();

    if (error || !data) {
      setLoginError('ឈ្មោះគណនី ឬលេខសម្ងាត់មិនត្រឹមត្រូវ');
    } else {
      setWedding(data);
      fetchGuests(data.id);
    }
    setLoading(false);
  };

  const fetchGuests = async (weddingId: string) => {
    const { data, error } = await supabase
      .from('guests')
      .select('*')
      .eq('wedding_id', weddingId)
      .order('created_at', { ascending: false });
    
    if (!error && data) {
      setGuests(data);
    }
  };

  const exportToExcel = () => {
    const ws = XLSX.utils.json_to_sheet(guests.map(g => ({
      'ឈ្មោះ (Name)': g.name,
      'លេខទូរស័ព្ទ (Phone)': g.phone,
      'អ្នកមកជាមួយ (Companions)': g.companions,
      'ទំនាក់ទំនង (Relation)': g.relation_type,
      'ប្រាក់ចងដៃ (Amount USD)': g.amount,
      'ស្ថានភាព (Status)': g.status,
      'កំណត់សម្គាល់ (Notes)': g.note,
      'កាលបរិច្ឆេទ (Date)': new Date(g.created_at).toLocaleDateString()
    })));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Guests");
    XLSX.writeFile(wb, `wedding_guests_${wedding?.title}.xlsx`);
  };

  if (!wedding) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
        <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200 w-full max-w-md">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-pink-600 text-white rounded-lg mb-4 text-2xl font-bold">囍</div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-800">Host Login</h2>
            <p className="text-slate-500 text-sm font-semibold uppercase tracking-wider mt-1">ចូលគណនីម្ចាស់កម្មវិធី</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            {loginError && <div className="p-3 bg-red-50 text-red-600 border border-red-200 rounded-lg text-sm font-medium">{loginError}</div>}
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">ឈ្មោះគណនី (Username)</label>
              <input required type="text" value={username} onChange={e => setUsername(e.target.value)} className="w-full p-2.5 rounded-lg border border-slate-200 text-sm focus:ring-2 focus:ring-pink-500 outline-none transition-shadow text-slate-800" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">លេខសម្ងាត់ (Password)</label>
              <input required type="password" value={password} onChange={e => setPassword(e.target.value)} className="w-full p-2.5 rounded-lg border border-slate-200 text-sm focus:ring-2 focus:ring-pink-500 outline-none transition-shadow text-slate-800" />
            </div>
            <button type="submit" disabled={loading} className="w-full bg-pink-600 text-white p-2.5 rounded-lg text-sm font-semibold hover:bg-pink-700 transition-colors">
              {loading ? 'កំពុងចូល...' : 'ចូល (Login)'}
            </button>
            <button type="button" onClick={onBack} className="w-full p-2.5 text-sm font-semibold text-slate-500 hover:text-slate-700 transition-colors">ត្រឡប់ក្រោយ</button>
          </form>
        </div>
      </div>
    );
  }

  const approvedGuests = guests.filter(g => g.status === 'approved');
  const totalRegistered = guests.length;
  const actualAttendees = approvedGuests.reduce((acc, g) => acc + 1 + g.companions, 0);
  const totalMoney = approvedGuests.reduce((acc, g) => acc + Number(g.amount || 0), 0);
  
  const filteredGuests = guests.filter(g => 
    g.name.toLowerCase().includes(search.toLowerCase()) || 
    (g.phone && g.phone.includes(search))
  );

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white px-6 py-4 rounded-xl shadow-sm border border-slate-200">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-pink-600 rounded-lg flex items-center justify-center text-white text-2xl font-bold">囍</div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-800">{wedding.title}</h1>
              <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider mt-0.5">Host Dashboard</p>
            </div>
          </div>
          <div className="flex space-x-3 w-full md:w-auto">
            <button onClick={exportToExcel} className="flex-1 md:flex-none flex items-center justify-center space-x-2 px-4 py-2 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg hover:bg-emerald-100 transition-colors text-sm font-semibold">
              <Download size={16} />
              <span>ទាញយក Excel</span>
            </button>
            <button onClick={() => setWedding(null)} className="flex items-center justify-center px-4 py-2 bg-white border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 transition-colors">
              <LogOut size={16} />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 shrink-0">
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center space-x-4">
            <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
              <Users size={32} strokeWidth={1.5} />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">ចុះឈ្មោះសរុប (Registered)</p>
              <h3 className="text-2xl font-bold text-slate-800">{totalRegistered}</h3>
            </div>
          </div>
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center space-x-4">
            <div className="p-3 bg-pink-50 text-pink-600 rounded-lg">
              <Users size={32} strokeWidth={1.5} />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">អ្នកចូលរួមជាក់ស្តែង (Attendees)</p>
              <h3 className="text-2xl font-bold text-slate-800">{actualAttendees}</h3>
            </div>
          </div>
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex items-center space-x-4">
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg">
              <DollarSign size={32} strokeWidth={1.5} />
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">សរុបប្រាក់ចងដៃ (Amount)</p>
              <h3 className="text-2xl font-bold text-slate-800">${totalMoney.toFixed(2)}</h3>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 flex flex-col overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-4 shrink-0">
            <h3 className="font-bold text-slate-800">បញ្ជីភ្ញៀវ (Guest List)</h3>
            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3 top-2.5 text-slate-400" size={16} />
              <input 
                type="text" 
                placeholder="ស្វែងរកឈ្មោះ ឬលេខទូរស័ព្ទ..." 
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
                  <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">ឈ្មោះ</th>
                  <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">មកជាមួយ</th>
                  <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">ទំនាក់ទំនង</th>
                  <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider">ប្រាក់ចងដៃ</th>
                  <th className="px-6 py-3 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">ស្ថានភាព</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredGuests.map(g => (
                  <tr key={g.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-slate-700 text-sm">{g.name}</div>
                      <div className="text-xs text-slate-500">{g.phone || '-'}</div>
                    </td>
                    <td className="px-6 py-4 text-slate-500 text-sm">{g.companions} នាក់</td>
                    <td className="px-6 py-4 text-slate-500 text-sm">{g.relation_type}</td>
                    <td className="px-6 py-4 font-bold text-slate-700 text-sm">${g.amount}</td>
                    <td className="px-6 py-4 text-center">
                      {g.status === 'approved' 
                        ? <span className="px-3 py-1 rounded-full text-xs font-bold status-approved">អនុម័តរួច</span>
                        : <span className="px-3 py-1 rounded-full text-xs font-bold status-pending">រង់ចាំ</span>
                      }
                    </td>
                  </tr>
                ))}
                {filteredGuests.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-slate-500 text-sm">គ្មានទិន្នន័យ (No Data)</td>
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
