import React, { useState, useRef } from 'react';
import { 
  Upload, 
  FileSpreadsheet, 
  FileText, 
  Download, 
  AlertCircle, 
  CheckCircle2, 
  X,
  Loader2,
  Trash2
} from 'lucide-react';
import * as XLSX from 'xlsx';
import Papa from 'papaparse';
import { Lead, LeadStatus, VISA_TYPES, LEAD_SOURCES, QUALIFICATIONS, COUNTRIES } from '../types';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

interface BulkUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpload: (leads: Omit<Lead, 'id' | 'createdAt' | 'updatedAt' | 'documents' | 'followUps'>[]) => void;
  existingLeads: Lead[];
}

interface UploadError {
  row: number;
  message: string;
}

export const BulkUploadModal: React.FC<BulkUploadModalProps> = ({ 
  isOpen, 
  onClose, 
  onUpload,
  existingLeads
}) => {
  const [file, setFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errors, setErrors] = useState<UploadError[]>([]);
  const [successCount, setSuccessCount] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const downloadTemplate = () => {
    const headers = [
      'Full Name', 'Email', 'Phone', 'Alternate Phone', 'City', 'Home Country', 
      'Country of Interest', 'Course', 'Qualification', 'Visa Type', 
      'Lead Source', 'English Test Score', 'NEET Score', 'Budget', 'Assigned Agent'
    ];
    const ws = XLSX.utils.aoa_to_sheet([headers]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Leads Template');
    XLSX.writeFile(wb, 'lead_upload_template.xlsx');
  };

  const processFile = async (selectedFile: File) => {
    setIsProcessing(true);
    setErrors([]);
    setSuccessCount(0);

    const reader = new FileReader();
    reader.onload = async (e) => {
      const data = e.target?.result;
      let jsonData: any[] = [];

      try {
        if (selectedFile.name.endsWith('.csv')) {
          const results = Papa.parse(data as string, { header: true, skipEmptyLines: true });
          jsonData = results.data;
        } else {
          const workbook = XLSX.read(data, { type: 'binary' });
          const sheetName = workbook.SheetNames[0];
          jsonData = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);
        }

        validateAndSubmit(jsonData);
      } catch (err) {
        setErrors([{ row: 0, message: 'Invalid file format or structure.' }]);
      } finally {
        setIsProcessing(false);
      }
    };

    if (selectedFile.name.endsWith('.csv')) {
      reader.readAsText(selectedFile);
    } else {
      reader.readAsBinaryString(selectedFile);
    }
  };

  const validateAndSubmit = (data: any[]) => {
    const validLeads: Omit<Lead, 'id' | 'createdAt' | 'updatedAt' | 'documents' | 'followUps'>[] = [];
    const newErrors: UploadError[] = [];

    data.forEach((row, index) => {
      const rowIdx = index + 2; // Assuming 1 header row
      const name = row['Full Name'] || row['name'];
      const email = row['Email'] || row['email'];
      const phone = row['Phone'] || row['phone'];

      if (!name) {
        newErrors.push({ row: rowIdx, message: 'Name is required.' });
        return;
      }
      if (!email) {
        newErrors.push({ row: rowIdx, message: 'Email is required.' });
        return;
      }
      if (!phone) {
        newErrors.push({ row: rowIdx, message: 'Phone is required.' });
        return;
      }

      // Check Duplicates in existing leads
      const isDuplicate = existingLeads.some(l => l.email === email || l.phone === String(phone));
      if (isDuplicate) {
        newErrors.push({ row: rowIdx, message: `Duplicate entry: Email/Phone already exists.` });
        return;
      }

      validLeads.push({
        name: String(name),
        email: String(email),
        phone: String(phone),
        alternatePhone: row['Alternate Phone'] || row['alternatePhone'] || '',
        city: row['City'] || row['city'] || '',
        country: row['Home Country'] || row['country'] || '',
        destination: row['Country of Interest'] || row['destination'] || 'Russia',
        course: row['Course'] || row['course'] || 'MBBS',
        qualification: (row['Qualification'] || row['qualification']) as any,
        visaType: (row['Visa Type'] || row['visaType']) as any,
        leadSource: (row['Lead Source'] || row['leadSource']) as any,
        englishTestScore: String(row['English Test Score'] || row['englishTestScore'] || ''),
        neetScore: Number(row['NEET Score'] || row['neetScore'] || 0),
        budget: String(row['Budget'] || row['budget'] || ''),
        counselorName: String(row['Assigned Agent'] || row['counselorName'] || 'Unassigned'),
        status: 'New Lead',
        notes: '',
        score: 50
      });
    });

    if (validLeads.length > 0) {
      onUpload(validLeads);
      setSuccessCount(validLeads.length);
    }
    setErrors(newErrors);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <motion.div 
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white rounded-[2.5rem] w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
      >
        <div className="p-8 border-b border-slate-50 flex items-center justify-between">
           <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center">
                 <FileSpreadsheet className="w-6 h-6 text-indigo-600" />
              </div>
              <div>
                 <h2 className="text-xl font-black text-slate-900 uppercase tracking-tight">Bulk Upload Leads</h2>
                 <p className="text-slate-400 text-[10px] font-black uppercase tracking-widest">Excel or CSV files supported</p>
              </div>
           </div>
           <button onClick={onClose} className="p-2 hover:bg-slate-50 rounded-xl transition-colors">
              <X className="w-6 h-6 text-slate-400" />
           </button>
        </div>

        <div className="p-8 overflow-y-auto custom-scrollbar flex-1">
           <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
              <div className="p-6 bg-slate-50 rounded-3xl border border-dashed border-slate-200">
                 <h3 className="text-xs font-black text-slate-900 uppercase tracking-widest mb-4">Step 1: Download Template</h3>
                 <p className="text-xs text-slate-500 mb-6 leading-relaxed">Ensure your data matches our structure for a smooth import process.</p>
                 <button 
                  onClick={downloadTemplate}
                  className="flex items-center gap-2 px-6 py-2.5 bg-white border border-slate-200 text-slate-900 rounded-xl font-bold text-xs uppercase tracking-widest hover:border-indigo-600 transition-colors shadow-sm"
                 >
                    <Download className="w-4 h-4" />
                    Download Sample
                 </button>
              </div>

              <div className="p-6 bg-indigo-50 rounded-3xl border border-dashed border-indigo-200">
                 <h3 className="text-xs font-black text-indigo-900 uppercase tracking-widest mb-4">Step 2: Upload File</h3>
                 <p className="text-xs text-indigo-700/60 mb-6 leading-relaxed">Drag & drop your populated Excel or CSV file here to begin.</p>
                 <input 
                    type="file" 
                    ref={fileInputRef}
                    accept=".csv, .xlsx, .xls"
                    onChange={(e) => {
                      const selected = e.target.files?.[0];
                      if (selected) {
                        setFile(selected);
                        processFile(selected);
                      }
                    }}
                    className="hidden"
                 />
                 <button 
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isProcessing}
                  className="w-full flex items-center justify-center gap-2 px-6 py-2.5 bg-indigo-600 text-white rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-indigo-700 transition-all disabled:bg-indigo-300"
                 >
                    {isProcessing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                    {isProcessing ? 'Processing...' : 'Choose File'}
                 </button>
              </div>
           </div>

           {/* Results Report */}
           {(errors.length > 0 || successCount > 0) && (
              <div className="space-y-4">
                 <div className="flex items-center justify-between">
                    <h3 className="text-xs font-black text-slate-900 uppercase tracking-widest">Import Report</h3>
                 </div>

                 {successCount > 0 && (
                   <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl flex items-center gap-3">
                      <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                      <span className="text-sm font-bold text-emerald-700">{successCount} leads successfully imported!</span>
                   </div>
                 )}

                 {errors.length > 0 && (
                   <div className="bg-rose-50 border border-rose-100 rounded-2xl overflow-hidden">
                      <div className="p-4 border-b border-rose-100 flex items-center gap-3">
                        <AlertCircle className="w-5 h-5 text-rose-500" />
                        <span className="text-sm font-bold text-rose-700">{errors.length} rows failed validation</span>
                      </div>
                      <div className="max-h-40 overflow-y-auto p-4 space-y-2">
                        {errors.map((err, i) => (
                          <div key={i} className="text-xs text-rose-600 font-medium">
                            <span className="font-bold">Row {err.row}:</span> {err.message}
                          </div>
                        ))}
                      </div>
                   </div>
                 )}
              </div>
           )}
        </div>

        <div className="p-8 bg-slate-50 flex justify-end gap-4">
           <button 
            onClick={onClose}
            className="px-8 py-3 bg-white border border-slate-200 text-slate-600 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-white transition-all shadow-sm"
           >
              Done
           </button>
        </div>
      </motion.div>
    </div>
  );
};
