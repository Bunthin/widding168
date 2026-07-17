import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Wedding } from '../types';
import { CheckCircle2, UserPlus, Heart, ScanLine } from 'lucide-react';

interface GuestViewProps {
  onBack: () => void;
}

export default function GuestView({ onBack }: GuestViewProps) {
  const [weddings, setWeddings] = useState<Wedding[]>([]);
  const [selectedWedding, setSelectedWedding] = useState<Wedding | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    companions: 0,
    relation_type: 'ខាងកូនកំលោះ', // Default: Groom's side
    amount: 0,
    note: ''
  });

  useEffect(() => {
    const fetchWeddings = async () => {
      setLoading(true);
      const { data, error } = await supabase.from('weddings').select('*').order('created_at', { ascending: false });
      if (!error && data) {
        setWeddings(data);
      }
      setLoading(false);
    };
    fetchWeddings();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'companions' || name === 'amount' ? Number(value) : value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedWedding) return;
    setSubmitting(true);

    const { error } = await supabase.from('guests').insert([{
      wedding_id: selectedWedding.id,
      name: formData.name,
      phone: formData.phone,
      companions: formData.companions,
      relation_type: formData.relation_type,
      amount: formData.amount,
      note: formData.note,
      status: 'pending'
    }]);

    setSubmitting(false);
    if (!error) {
      setSuccess(true);
    } else {
      alert('មានបញ្ហាក្នុងការបញ្ជូនទិន្នន័យ (Error submitting data)');
    }
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-slate-50">
        <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-200 max-w-md w-full text-center space-y-6">
          <div className="mx-auto w-16 h-16 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center">
            <CheckCircle2 size={32} />
          </div>
          <div>
            <h2 className="text-xl font-bold tracking-tight text-slate-800 mb-2">ការចុះឈ្មោះទទួលបានជោគជ័យ!</h2>
            <p className="text-sm text-slate-500">
              សូមអរគុណ! ព័ត៌មានរបស់អ្នកត្រូវបានបញ្ជូន។ សូមរង់ចាំការអនុម័ត។ (Status: Pending)
            </p>
          </div>
          <button 
            onClick={onBack}
            className="w-full px-6 py-2.5 bg-pink-600 text-white rounded-lg font-semibold hover:bg-pink-700 transition-colors"
          >
            ត្រឡប់ក្រោយ (Go Back)
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-xl mx-auto space-y-8">
        
        <div className="text-center space-y-3">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-pink-600 text-white rounded-lg text-2xl font-bold shadow-sm">囍</div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-800">ចុះឈ្មោះភ្ញៀវកិត្តិយស</h1>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mt-1">Guest Registration</p>
          </div>
        </div>

        {!selectedWedding ? (
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
            <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-4 border-b border-slate-100 pb-2">សូមជ្រើសរើសកម្មវិធីមង្គលការ (Select Wedding)</h2>
            {loading ? (
              <p className="text-slate-500 text-sm text-center py-6">កំពុងទាញយកទិន្នន័យ...</p>
            ) : (
              <div className="space-y-3">
                {weddings.map(wedding => (
                  <button
                    key={wedding.id}
                    onClick={() => setSelectedWedding(wedding)}
                    className="w-full text-left p-4 rounded-lg border border-slate-200 hover:border-pink-500 hover:bg-pink-50 transition-colors flex items-center justify-between group"
                  >
                    <span className="font-semibold text-slate-700 group-hover:text-pink-700">{wedding.title}</span>
                    <Heart size={16} className="text-slate-400 group-hover:text-pink-500 transition-colors" />
                  </button>
                ))}
                {weddings.length === 0 && (
                  <p className="text-slate-500 text-sm text-center py-6">មិនទាន់មានកម្មវិធីនៅឡើយទេ</p>
                )}
              </div>
            )}
            <button onClick={onBack} className="mt-6 text-xs font-semibold uppercase tracking-wider text-slate-500 hover:text-slate-700 w-full text-center transition-colors">ត្រឡប់ក្រោយ</button>
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden flex flex-col">
            <div className="bg-pink-600 px-6 py-4 text-white flex justify-between items-center shrink-0">
              <h2 className="font-bold tracking-tight">{selectedWedding.title}</h2>
              <button onClick={() => setSelectedWedding(null)} className="text-pink-200 hover:text-white text-xs font-semibold uppercase tracking-wider transition-colors">ប្តូរ (Change)</button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-6 flex-1">
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">ឈ្មោះ (Guest Name) *</label>
                  <input required type="text" name="name" value={formData.name} onChange={handleChange} className="w-full p-2.5 rounded-lg border border-slate-200 text-sm text-slate-800 focus:ring-2 focus:ring-pink-500 outline-none transition-shadow" />
                </div>
                
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">លេខទូរស័ព្ទ (Phone Number) *</label>
                  <input required type="tel" name="phone" value={formData.phone} onChange={handleChange} className="w-full p-2.5 rounded-lg border border-slate-200 text-sm text-slate-800 focus:ring-2 focus:ring-pink-500 outline-none transition-shadow" />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">ចំនួនអ្នកមកជាមួយ</label>
                    <input type="number" min="0" name="companions" value={formData.companions} onChange={handleChange} className="w-full p-2.5 rounded-lg border border-slate-200 text-sm text-slate-800 focus:ring-2 focus:ring-pink-500 outline-none transition-shadow" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">ប្រភេទទំនាក់ទំនង</label>
                    <select name="relation_type" value={formData.relation_type} onChange={handleChange} className="w-full p-2.5 rounded-lg border border-slate-200 text-sm text-slate-800 focus:ring-2 focus:ring-pink-500 outline-none transition-shadow bg-white">
                      <option value="ខាងកូនកំលោះ">ខាងកូនកំលោះ (Groom)</option>
                      <option value="ខាងកូនក្រមុំ">ខាងកូនក្រមុំ (Bride)</option>
                      <option value="មិត្តភក្តិ">មិត្តភក្តិ (Friends)</option>
                      <option value="ផ្សេងៗ">ផ្សេងៗ (Other)</option>
                    </select>
                  </div>
                </div>

                {selectedWedding.khqr_img_url && (
                  <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 mt-6 text-center space-y-4">
                    <div className="flex items-center justify-center space-x-2 text-slate-600">
                      <ScanLine size={18} />
                      <span className="text-sm font-bold uppercase tracking-wider">Scan KHQR</span>
                    </div>
                    <img src={selectedWedding.khqr_img_url} alt="KHQR" className="mx-auto max-w-[200px] rounded-lg shadow-sm border border-slate-200" />
                    <p className="text-xs font-medium text-slate-500">ស្កេនដើម្បីវេរប្រាក់ចងដៃ (Scan to transfer gift money)</p>
                    
                    <div className="text-left mt-4 pt-4 border-t border-slate-200">
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">ចំនួនប្រាក់ចងដៃ (Gift Amount in USD)</label>
                      <div className="relative">
                        <span className="absolute left-3 top-2.5 text-slate-500 font-medium">$</span>
                        <input type="number" step="0.01" min="0" name="amount" value={formData.amount} onChange={handleChange} className="w-full pl-8 pr-3 py-2.5 rounded-lg border border-slate-200 text-sm font-bold text-slate-800 focus:ring-2 focus:ring-pink-500 outline-none transition-shadow" />
                      </div>
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">កំណត់សម្គាល់ (Notes)</label>
                  <textarea name="note" value={formData.note} onChange={handleChange} rows={3} className="w-full p-2.5 rounded-lg border border-slate-200 text-sm text-slate-800 focus:ring-2 focus:ring-pink-500 outline-none transition-shadow" />
                </div>
              </div>

              <button 
                type="submit" 
                disabled={submitting}
                className="w-full flex items-center justify-center space-x-2 bg-pink-600 hover:bg-pink-700 text-white p-3 rounded-lg text-sm font-semibold transition-colors disabled:opacity-50"
              >
                {submitting ? (
                  <span>កំពុងបញ្ជូន...</span>
                ) : (
                  <>
                    <UserPlus size={18} />
                    <span>បញ្ជូនព័ត៌មាន (Submit)</span>
                  </>
                )}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
