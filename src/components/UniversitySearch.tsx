import React, { useState } from 'react';
import { Search, Globe, Filter, Star, Info, ChevronRight } from 'lucide-react';
import { useLeads } from '../context/LeadContext';
import { Country, COUNTRIES } from '../types';
import { cn } from '../lib/utils';

export const UniversitySearch: React.FC = () => {
  const { universities } = useLeads();
  const [selectedCountry, setSelectedCountry] = useState<Country | 'All'>('All');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredUniversities = universities.filter(u => {
    const matchesCountry = selectedCountry === 'All' || u.country === selectedCountry;
    const matchesSearch = u.name.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCountry && matchesSearch;
  });

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">MBBS University Database</h2>
        <p className="text-slate-500 text-sm mt-1">Explore medical universities across preferred destinations with fee structures.</p>
      </div>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input 
            type="text" 
            placeholder="Search by university name..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-100 outline-none transition-shadow"
          />
        </div>
        <div className="flex items-center gap-2">
          {['All' as const, ...COUNTRIES].map(country => (
            <button
              key={country}
              onClick={() => setSelectedCountry(country)}
              className={cn(
                "px-4 py-2 rounded-xl text-sm font-semibold border transition-all",
                selectedCountry === country 
                  ? "bg-blue-600 text-white border-blue-600 shadow-lg shadow-blue-100" 
                  : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
              )}
            >
              {country}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredUniversities.map((uni) => (
          <div key={uni.id} className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden group hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
            <div className="h-40 bg-slate-100 relative overflow-hidden">
               <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
               <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest text-slate-900 flex items-center gap-1.5 shadow-sm">
                  <Globe className="w-3 h-3 text-blue-600" /> {uni.country}
               </div>
               <div className="absolute bottom-4 left-4">
                  <h3 className="text-white font-black text-xl leading-tight drop-shadow-md">{uni.name}</h3>
               </div>
            </div>
            
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Tuition Fee</p>
                   <p className="text-sm font-black text-blue-600 mt-0.5">{uni.tuitionFeePerYear}/yr</p>
                </div>
                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Medium</p>
                   <p className="text-sm font-black text-slate-700 mt-0.5">{uni.medium}</p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                   <span className="flex items-center gap-2"><Star className="w-3 h-3 text-yellow-500" /> Ranking:</span>
                   <span className="text-slate-900 font-bold">{uni.ranking}</span>
                </div>
                <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                   <span className="flex items-center gap-2"><Info className="w-3 h-3 text-blue-500" /> Eligibility:</span>
                   <span className="text-slate-900 font-bold text-right">{uni.eligibility}</span>
                </div>
              </div>

              <button className="w-full py-3 bg-slate-900 text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-slate-800 transition-all active:scale-95 mt-2">
                 Display Details
                 <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredUniversities.length === 0 && (
        <div className="py-20 text-center space-y-4">
          <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-400">
            <Globe className="w-8 h-8" />
          </div>
          <p className="text-slate-500 italic">No universities found for your current selection.</p>
        </div>
      )}
    </div>
  );
};
