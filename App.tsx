
import React, { useState, useEffect, useMemo } from 'react';
import { FormInput, FormSelect } from './components/FormInput';
import { ReportPreview } from './components/ReportPreview';
import { ImageEditor } from './components/ImageEditor';
import { generateConclusion } from './services/geminiService';
import { ReportData, getInitialData, ReportType, ClinicSettings } from './types';
import { 
  Sparkles, Activity, FileText, Stethoscope, 
  Baby, Search, Save, Trash2, History,
  DownloadCloud, Settings, X, Image as ImageIcon,
  Calculator, UserCircle, Thermometer, Layers
} from 'lucide-react';

const HISTORY_KEY = 'ecoreport_history_v1';
const CLINIC_KEY = 'ecoreport_clinic_settings';

const App: React.FC = () => {
  const [data, setData] = useState<ReportData>(getInitialData());
  const [history, setHistory] = useState<ReportData[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [editingQueue, setEditingQueue] = useState<string[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    const savedHistory = localStorage.getItem(HISTORY_KEY);
    if (savedHistory) setHistory(JSON.parse(savedHistory));
    
    const savedClinic = localStorage.getItem(CLINIC_KEY);
    if (savedClinic) handleUpdate('clinic', JSON.parse(savedClinic));
  }, []);

  useEffect(() => {
    if (data.lastPeriod && data.lastPeriod.length === 10) {
      const lmpDate = new Date(data.lastPeriod);
      if (!isNaN(lmpDate.getTime())) {
        const fppDate = new Date(lmpDate);
        fppDate.setDate(fppDate.getDate() + 7);
        fppDate.setMonth(fppDate.getMonth() + 9);
        handleUpdate('fpp', fppDate.toISOString().split('T')[0]);

        const today = new Date();
        const diffTime = Math.abs(today.getTime() - lmpDate.getTime());
        const totalDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
        const weeks = Math.floor(totalDays / 7);
        const days = totalDays % 7;
        
        handleUpdate('gaWeeks', weeks.toString());
        handleUpdate('gaDays', days.toString());
      }
    }
  }, [data.lastPeriod]);

  useEffect(() => {
    const age = parseInt(data.patientAge);
    if (!isNaN(age) && age > 10 && age < 60) {
      const risk = 1 / (0.000627 + Math.exp(-16.2395 + 0.286 * age));
      handleUpdate('risks.trisomy21.basal', `1:${Math.round(risk)}`);
    }
  }, [data.patientAge]);

  useEffect(() => {
    const w = parseFloat(data.weight);
    const h = parseFloat(data.height);
    if (w > 0 && h > 0) {
      const hMeters = h / 100;
      const bmiVal = (w / (hMeters * hMeters)).toFixed(1);
      if (data.bmi !== bmiVal) handleUpdate('bmi', bmiVal);
    }
  }, [data.weight, data.height]);

  const handleUpdate = (path: string, value: any) => {
    const keys = path.split('.');
    setData(prev => {
      let newData = { ...prev };
      let current: any = newData;
      for (let i = 0; i < keys.length - 1; i++) {
        current[keys[i]] = { ...current[keys[i]] };
        current = current[keys[i]];
      }
      current[keys[keys.length - 1]] = value;
      return newData;
    });
  };

  const saveToHistory = () => {
    const newHistory = [data, ...history.filter(h => h.id !== data.id)].slice(0, 100);
    setHistory(newHistory);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(newHistory));
    alert("Estudio guardado correctamente.");
  };

  const downloadPDF = () => {
    const element = document.getElementById('report-content');
    if (!element) return;
    const opt = {
      margin: 0,
      filename: `ECO_${data.reportType}_${data.patientName.replace(/\s+/g, '_')}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true, logging: false },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };
    // @ts-ignore
    html2pdf().set(opt).from(element).save();
  };

  const filteredHistory = useMemo(() => {
    return history.filter(h => 
      h.patientName.toLowerCase().includes(searchTerm.toLowerCase()) || 
      h.patientId.includes(searchTerm)
    );
  }, [history, searchTerm]);

  const isGine = data.reportType === 'GINECOLOGICO';

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-slate-100 font-sans text-slate-900">
      {editingQueue.length > 0 && (
        <ImageEditor 
          imageSrc={editingQueue[0]} 
          onSave={(img) => {
            handleUpdate('images', [...data.images, img]);
            setEditingQueue(prev => prev.slice(1));
          }} 
          onCancel={() => setEditingQueue(prev => prev.slice(1))} 
        />
      )}

      {showSettings && (
        <div className="fixed inset-0 z-[100] bg-black/60 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl p-6 relative">
            <button onClick={() => setShowSettings(false)} className="absolute top-4 right-4 p-2"><X size={20}/></button>
            <h2 className="text-xl font-bold mb-6">Configuración Médica</h2>
            <div className="space-y-4">
              <FormInput label="Institución" value={data.clinic.name} onChange={e => handleUpdate('clinic.name', e.target.value)} />
              <FormInput label="Nombre Médico" value={data.clinic.doctorName} onChange={e => handleUpdate('clinic.doctorName', e.target.value)} />
              <FormInput label="Dirección / Contacto (usar comas)" value={data.clinic.address} onChange={e => handleUpdate('clinic.address', e.target.value)} />
            </div>
            <button onClick={() => {
              localStorage.setItem(CLINIC_KEY, JSON.stringify(data.clinic));
              setShowSettings(false);
            }} className="w-full mt-8 py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-black transition-all">Guardar Configuración</button>
          </div>
        </div>
      )}

      <aside className="w-full md:w-[460px] bg-white border-r border-slate-300 overflow-y-auto h-screen p-6 no-print shadow-xl">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-slate-900 rounded-xl text-white shadow-lg"><Stethoscope size={24} /></div>
            <div>
              <h1 className="text-xl font-black text-slate-900 tracking-tighter uppercase">EcoReport MMF</h1>
              <p className="text-[10px] text-blue-600 font-bold uppercase tracking-widest">Dra. Tania Herrera</p>
            </div>
          </div>
          <div className="flex gap-1">
            <button onClick={() => setShowSettings(true)} className="p-2 text-slate-400 hover:text-slate-900" title="Configuración"><Settings size={20}/></button>
            <button onClick={() => setShowHistory(!showHistory)} className="p-2 text-slate-400 hover:text-blue-600" title="Historial"><History size={20}/></button>
          </div>
        </div>

        {!showHistory && (
          <div className="space-y-6 pb-20">
             <nav className="flex flex-col gap-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Tipo de Informe</label>
              <div className="grid grid-cols-1 gap-1 bg-slate-100 p-1 rounded-xl">
                {(['OBSTETRICO_1ER_TRIMESTRE', 'OBSTETRICO_2DO_TRIMESTRE', 'GINECOLOGICO'] as ReportType[]).map(type => (
                  <button key={type} onClick={() => handleUpdate('reportType', type)} className={`py-2 px-3 rounded-lg text-left text-[10px] font-bold transition-all ${data.reportType === type ? 'bg-white shadow-sm text-blue-700' : 'text-slate-500 hover:bg-white/50'}`}>
                    {type.split('_').join(' ')}
                  </button>
                ))}
              </div>
            </nav>

            <section className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-4 shadow-sm">
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 mb-2"><UserCircle size={14} /> Demográficos</h3>
              <FormInput label="Nombre de Paciente" value={data.patientName} onChange={e => handleUpdate('patientName', e.target.value)} />
              <div className="grid grid-cols-2 gap-3">
                <FormInput label="Cédula / Identificación" value={data.patientId} onChange={e => handleUpdate('patientId', e.target.value)} />
                <FormInput label="Número de Celular" value={data.phoneNumber} onChange={e => handleUpdate('phoneNumber', e.target.value)} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <FormInput label="Edad" type="number" value={data.patientAge} onChange={e => handleUpdate('patientAge', e.target.value)} />
                <FormInput label="Etnia" value={data.ethnicity} onChange={e => handleUpdate('ethnicity', e.target.value)} />
              </div>
              <FormInput label="Fecha Última Regla (F.U.M.)" type="date" value={data.lastPeriod} onChange={e => handleUpdate('lastPeriod', e.target.value)} />
            </section>

            {isGine ? (
              <section className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-4">
                <h3 className="text-[10px] font-black text-purple-600 uppercase tracking-widest flex items-center gap-2 mb-2"><Layers size={14} /> Hallazgos Ginecológicos</h3>
                <FormInput label="Posición Uterina" value={data.uterus.position} onChange={e => handleUpdate('uterus.position', e.target.value)} />
                <div className="grid grid-cols-3 gap-2">
                  <FormInput label="Longitud (mm)" value={data.uterus.dimensions.length} onChange={e => handleUpdate('uterus.dimensions.length', e.target.value)} />
                  <FormInput label="Altura (mm)" value={data.uterus.dimensions.height} onChange={e => handleUpdate('uterus.dimensions.height', e.target.value)} />
                  <FormInput label="Ancho (mm)" value={data.uterus.dimensions.width} onChange={e => handleUpdate('uterus.dimensions.width', e.target.value)} />
                </div>
                <FormInput label="Endometrio (mm)" value={data.uterus.endometrium} onChange={e => handleUpdate('uterus.endometrium', e.target.value)} />
                <FormInput label="Miometrio" value={data.uterus.myometrium} onChange={e => handleUpdate('uterus.myometrium', e.target.value)} />
              </section>
            ) : (
              <>
                <section className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-4">
                  <h3 className="text-[10px] font-black text-red-600 uppercase tracking-widest flex items-center gap-2 mb-2"><Activity size={14} /> Tamizaje de Preeclampsia</h3>
                  <div className="grid grid-cols-2 gap-3">
                    <FormInput label="PAM (mmHg)" type="number" value={data.biometry.meanArterialPressure} onChange={e => handleUpdate('biometry.meanArterialPressure', e.target.value)} />
                    <FormInput label="IP Ut. Media" type="number" step="0.01" value={data.biometry.uterineArteryPI} onChange={e => handleUpdate('biometry.uterineArteryPI', e.target.value)} />
                  </div>
                  <FormSelect label="Riesgo de Preeclampsia" options={['Bajo Riesgo', 'Alto Riesgo (<34 sem)', 'Alto Riesgo (<37 sem)']} value={data.risks.preeclampsia} onChange={e => handleUpdate('risks.preeclampsia', e.target.value)} />
                </section>

                <section className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-4">
                  <h3 className="text-[10px] font-black text-green-600 uppercase tracking-widest flex items-center gap-2 mb-2"><Thermometer size={14} /> Tamizaje Parto Pretérmino</h3>
                  <FormInput label="Longitud Cervical (mm)" type="number" value={data.biometry.cervicalLength} onChange={e => handleUpdate('biometry.cervicalLength', e.target.value)} />
                </section>

                <section className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-4">
                  <h3 className="text-[10px] font-black text-blue-600 uppercase tracking-widest flex items-center gap-2 mb-2"><Baby size={14} /> Biometría Fetal</h3>
                  <div className="grid grid-cols-2 gap-3">
                    <FormInput label="DBP (mm)" value={data.biometry.dbp} onChange={e => handleUpdate('biometry.dbp', e.target.value)} />
                    <FormInput label="LF (mm)" value={data.biometry.lf} onChange={e => handleUpdate('biometry.lf', e.target.value)} />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <FormInput label="F.C.F." value={data.biometry.fhr} onChange={e => handleUpdate('biometry.fhr', e.target.value)} />
                    <FormInput label="Peso Est. (g)" value={data.biometry.efw} onChange={e => handleUpdate('biometry.efw', e.target.value)} />
                  </div>
                </section>
              </>
            )}

            <div className="flex flex-col gap-3">
              <label className="flex flex-col items-center justify-center w-full h-24 border-2 border-dashed border-slate-200 rounded-xl cursor-pointer hover:bg-slate-50 transition-all">
                <ImageIcon className="text-slate-300" size={24} />
                <span className="text-[10px] font-bold text-slate-400 uppercase mt-2">Cargar Capturas de Eco</span>
                <input type="file" className="hidden" multiple accept="image/*" onChange={(e) => {
                  if (e.target.files) {
                    Array.from(e.target.files).forEach(file => {
                      const reader = new FileReader();
                      reader.onloadend = () => setEditingQueue(prev => [...prev, reader.result as string]);
                      reader.readAsDataURL(file as unknown as Blob);
                    });
                  }
                }} />
              </label>
              <button onClick={saveToHistory} className="py-3 bg-slate-900 text-white rounded-xl font-bold text-[10px] uppercase hover:bg-black shadow-lg transition-all">Guardar en Historial Local</button>
            </div>
          </div>
        )}

        {showHistory && (
          <div className="space-y-4">
            <button onClick={() => setShowHistory(false)} className="text-xs font-bold text-slate-500 uppercase mb-4 flex items-center gap-2">← Volver al Formulario</button>
            <input type="text" placeholder="Buscar por nombre o ID..." className="w-full px-4 py-2 bg-slate-100 rounded-lg text-sm mb-4 focus:ring-1 focus:ring-blue-500 outline-none" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
            {filteredHistory.length > 0 ? filteredHistory.map(h => (
              <div key={h.id} onClick={() => {setData(h); setShowHistory(false);}} className="p-3 bg-white border rounded-lg cursor-pointer hover:bg-blue-50 transition-all flex justify-between items-center group shadow-sm">
                <div>
                  <p className="font-bold text-xs uppercase truncate w-64 text-slate-800">{h.patientName || 'Sin nombre'}</p>
                  <p className="text-[10px] text-slate-500">{h.date} • {h.reportType.replace('_', ' ')}</p>
                </div>
                <button onClick={(e) => {e.stopPropagation(); setHistory(history.filter(x => x.id !== h.id)); localStorage.setItem(HISTORY_KEY, JSON.stringify(history.filter(x => x.id !== h.id)));}} className="text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 size={16} /></button>
              </div>
            )) : <p className="text-center text-[11px] text-slate-400 uppercase py-10 font-bold">No hay registros guardados</p>}
          </div>
        )}
      </aside>

      <main className="flex-1 p-10 flex flex-col items-center overflow-y-auto h-screen bg-slate-200/50">
        <div className="fixed bottom-10 right-10 flex flex-col gap-4 z-50 no-print">
          <button onClick={async () => {setIsGenerating(true); handleUpdate('conclusion', await generateConclusion(data)); setIsGenerating(false);}} disabled={isGenerating} className="flex items-center gap-3 bg-blue-700 text-white px-8 py-4 rounded-full shadow-2xl hover:scale-105 transition-all disabled:opacity-50 font-bold">
            <Sparkles size={20} className={isGenerating ? 'animate-spin' : ''} />
            <span>{isGenerating ? 'Analizando con IA...' : 'Generar Conclusión Diagnóstica'}</span>
          </button>
          <div className="flex gap-3 justify-end">
            <button onClick={downloadPDF} className="bg-white text-slate-900 p-4 rounded-full shadow-xl border border-slate-200 hover:bg-slate-50 transition-colors" title="Descargar PDF"><DownloadCloud size={24} /></button>
            <button onClick={() => window.print()} className="bg-slate-900 text-white p-4 rounded-full shadow-xl hover:bg-black transition-colors" title="Imprimir"><FileText size={24} /></button>
          </div>
        </div>
        <ReportPreview data={data} />
      </main>
    </div>
  );
};

export default App;
