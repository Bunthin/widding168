import React, { useState } from 'react';
import GuestView from './views/GuestView';
import AdminView from './views/AdminView';
import HostView from './views/HostView';
import { Heart, Settings, User } from 'lucide-react';

type ViewState = 'landing' | 'guest' | 'admin' | 'host';

export default function App() {
  const [view, setView] = useState<ViewState>('landing');

  if (view === 'guest') return <GuestView onBack={() => setView('landing')} />;
  if (view === 'admin') return <AdminView onBack={() => setView('landing')} />;
  if (view === 'host') return <HostView onBack={() => setView('landing')} />;

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="bg-white p-8 md:p-12 rounded-xl shadow-sm border border-slate-200 w-full max-w-2xl text-center space-y-10">
        
        <div className="space-y-4">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-pink-50 text-pink-600 rounded-xl mb-2">
            <div className="flex items-center justify-center text-4xl font-bold tracking-tight">囍</div>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-800">Wedding Guest Portal</h1>
          <p className="text-slate-500 max-w-md mx-auto">
            ប្រព័ន្ធគ្រប់គ្រងភ្ញៀវកិត្តិយសក្នុងកម្មវិធីមង្គលការ
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <button 
            onClick={() => setView('guest')}
            className="flex flex-col items-center p-6 bg-white border border-slate-200 rounded-xl shadow-sm hover:bg-slate-50 transition-colors group"
          >
            <div className="p-3 bg-pink-50 text-pink-600 rounded-lg mb-3">
              <User size={24} />
            </div>
            <span className="font-semibold text-slate-800">ចុះឈ្មោះភ្ញៀវ</span>
            <span className="text-xs text-slate-500 mt-1 uppercase tracking-wider">Guest RSVP</span>
          </button>

          <button 
            onClick={() => setView('host')}
            className="flex flex-col items-center p-6 bg-white border border-slate-200 rounded-xl shadow-sm hover:bg-slate-50 transition-colors group"
          >
            <div className="p-3 bg-blue-50 text-blue-600 rounded-lg mb-3">
              <Heart size={24} />
            </div>
            <span className="font-semibold text-slate-800">ម្ចាស់កម្មវិធី</span>
            <span className="text-xs text-slate-500 mt-1 uppercase tracking-wider">Host Dashboard</span>
          </button>

          <button 
            onClick={() => setView('admin')}
            className="flex flex-col items-center p-6 bg-white border border-slate-200 rounded-xl shadow-sm hover:bg-slate-50 transition-colors group"
          >
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-lg mb-3">
              <Settings size={24} />
            </div>
            <span className="font-semibold text-slate-800">អ្នកសម្របសម្រួល</span>
            <span className="text-xs text-slate-500 mt-1 uppercase tracking-wider">Admin Portal</span>
          </button>
        </div>

        <div className="pt-8 border-t border-slate-100 text-xs font-semibold text-slate-400 uppercase tracking-wider">
          Powered by React & Supabase
        </div>
      </div>
    </div>
  );
}
