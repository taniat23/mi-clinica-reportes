
import React from 'react';
import { ReportData } from '../types';
import { Instagram, Image as ImageIcon } from 'lucide-react';

interface ReportPreviewProps {
  data: ReportData;
}

// Icono de WhatsApp oficial en SVG para mayor fidelidad de marca
const WhatsAppIcon = ({ size = 12 }: { size?: number }) => (
  <svg 
    width={size} 
    height={size} 
    viewBox="0 0 24 24" 
    fill="currentColor" 
    className="inline-block"
  >
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.335-1.662c1.72.937 3.659 1.432 5.631 1.433h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
  </svg>
);

export const ReportPreview: React.FC<ReportPreviewProps> = ({ data }) => {
  const isGine = data.reportType === 'GINECOLOGICO';
  const isScreening = data.reportType === 'OBSTETRICO_1ER_TRIMESTRE';
  const isStructural = data.reportType === 'OBSTETRICO_2DO_TRIMESTRE';

  const renderContactInfo = (address: string) => {
    const parts = address.split(',');
    return (
      <div className="flex flex-wrap justify-end gap-x-3 text-slate-500">
        {parts.map((part, index) => {
          const trimmed = part.trim();
          const lower = trimmed.toLowerCase();

          // Manejo de Instagram
          if (lower.includes('instagram')) {
            const handle = trimmed.split('@')[1] || trimmed.replace(/instagram\s*/i, '').replace(/\s+/g, '') || 'doctorataniaherrera';
            return (
              <a 
                key={index}
                href={`https://instagram.com/${handle}`} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-red-600 font-bold flex items-center gap-1 hover:text-red-700 transition-colors"
              >
                <Instagram size={12} /> {trimmed}
              </a>
            );
          }

          // Manejo de WhatsApp (detecta "whatsapp" o "whastapp")
          if (lower.includes('whatsapp') || lower.includes('whastapp')) {
            const phoneDigits = trimmed.replace(/\D/g, '');
            // Si el número no tiene código de país (ej. 8 dígitos de Panamá), añadimos 507
            const waLink = phoneDigits.length <= 8 ? `507${phoneDigits}` : phoneDigits;
            return (
              <a 
                key={index}
                href={`https://wa.me/${waLink}`} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-green-600 font-bold flex items-center gap-1 hover:text-green-700 transition-colors"
              >
                <WhatsAppIcon size={12} /> {trimmed}
              </a>
            );
          }

          return (
            <span key={index} className="flex items-center">
              {trimmed}
              {index < parts.length - 1 && <span className="ml-3 text-slate-300">|</span>}
            </span>
          );
        })}
      </div>
    );
  };

  return (
    <div id="report-content" className="report-preview bg-white text-black mx-auto font-serif shadow-2xl relative"
         style={{ width: '210mm', minHeight: '297mm', padding: '20mm', boxSizing: 'border-box' }}>
      
      {/* HEADER PROFESIONAL */}
      <header className="flex justify-between items-start border-b-2 border-slate-900 pb-6 mb-8">
        <div className="w-2/3">
          <h1 className="text-2xl font-black text-slate-900 uppercase tracking-tighter leading-none mb-1">
            {isStructural ? 'ECOGRAFIA ESTRUCTURAL FETAL' : (isScreening ? 'TAMIZAJE DE 1ER TRIMESTRE' : 'ECOGRAFIA GINECOLOGICA VAGINAL')}
          </h1>
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest tracking-[0.2em]">{data.clinic.name}</p>
        </div>
        <div className="text-right text-[10px] leading-tight font-medium flex flex-col items-end">
          <p className="font-black text-slate-900 text-[12px] mb-0.5">{data.clinic.doctorName}</p>
          <p className="text-slate-600 mb-2 italic">{data.clinic.specialty}</p>
          {renderContactInfo(data.clinic.address)}
        </div>
      </header>

      {/* DATOS PACIENTE GRID */}
      <section className="mb-8 grid grid-cols-2 gap-x-12 text-[11px] leading-relaxed border-b border-slate-200 pb-6">
        <div className="space-y-1">
          <p><strong>Paciente:</strong> <span className="uppercase font-bold text-[12px]">{data.patientName || '---'}</span></p>
          <p><strong>ID/Cédula:</strong> <span className="font-medium">{data.patientId || '---'}</span></p>
          <p><strong>Edad:</strong> {data.patientAge || '--'} años</p>
          <p><strong>Celular:</strong> {data.phoneNumber || '---'}</p>
          <p><strong>Antropometría:</strong> {data.weight}kg / {data.height}cm / <span className="font-bold underline">IMC {data.bmi}</span></p>
        </div>
        <div className="space-y-1 text-right">
          <p><strong>Fecha:</strong> {data.date}</p>
          <p><strong>F.U.M:</strong> {data.lastPeriod || '---'}</p>
          {isGine ? (
            <p><strong>Ciclo:</strong> Regular / Fase Proliferativa</p>
          ) : (
            <p><strong>F.P.P (Naegele):</strong> <span className="font-bold text-blue-700">{data.fpp || '---'}</span></p>
          )}
          <p><strong>G/P/A/C:</strong> {data.parity}</p>
          <p><strong>Origen:</strong> {data.ethnicity}</p>
        </div>
      </section>

      {/* RESULTADOS GINECOLÓGICOS O OBSTÉTRICOS */}
      {isGine ? (
        <section className="space-y-6">
          <div className="border border-slate-200 rounded-lg p-4 bg-slate-50/50">
            <h3 className="text-[10px] font-black uppercase text-slate-400 mb-3 tracking-widest border-b pb-1">Hallazgos Uterinos</h3>
            <div className="grid grid-cols-2 gap-4 text-[11px]">
              <div className="space-y-1">
                <p><strong>Posición:</strong> {data.uterus.position}</p>
                <p><strong>Dimensiones:</strong> {data.uterus.dimensions.length} x {data.uterus.dimensions.height} x {data.uterus.dimensions.width} mm</p>
              </div>
              <div className="space-y-1">
                <p><strong>Endometrio:</strong> <span className="font-bold">{data.uterus.endometrium} mm</span></p>
                <p><strong>Miometrio:</strong> {data.uterus.myometrium}</p>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
             <div className="border border-slate-200 rounded-lg p-3">
               <h3 className="text-[9px] font-black uppercase text-slate-400 mb-2">Anexo Derecho</h3>
               <p className="text-[11px] italic">Ovario de dimensiones normales, parénquima con folículos en desarrollo. No se observan masas.</p>
             </div>
             <div className="border border-slate-200 rounded-lg p-3">
               <h3 className="text-[9px] font-black uppercase text-slate-400 mb-2">Anexo Izquierdo</h3>
               <p className="text-[11px] italic">Ovario visualizado adecuadamente. Sin hallazgos de importancia clínica.</p>
             </div>
          </div>
          <p className="text-[11px] border-l-4 border-blue-500 pl-3 py-1 bg-blue-50"><strong>Fondo de Saco de Douglas:</strong> Libre de líquido o colecciones.</p>
        </section>
      ) : (
        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="border border-slate-300 rounded-lg overflow-hidden shadow-sm">
            <h3 className="bg-slate-900 text-white text-[10px] font-black py-1.5 px-3 uppercase tracking-widest">Tamizaje de Preeclampsia</h3>
            <div className="p-3 text-[11px] space-y-2">
              <div className="flex justify-between border-b border-slate-100 pb-1">
                <span>PAM:</span>
                <span className="font-bold">{data.biometry.meanArterialPressure || '---'} mmHg</span>
              </div>
              <div className="flex justify-between border-b border-slate-100 pb-1">
                <span>IP Art. Uterinas:</span>
                <span className="font-bold">{data.biometry.uterineArteryPI || '---'}</span>
              </div>
              <div className="pt-1 text-center">
                <p className="text-[9px] text-slate-500 uppercase font-bold mb-1">Riesgo Calculado</p>
                <span className={`px-4 py-1 rounded text-[12px] font-black uppercase ${data.risks.preeclampsia?.includes('Alto') ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                  {data.risks.preeclampsia || 'Bajo Riesgo'}
                </span>
              </div>
            </div>
          </div>

          <div className="border border-slate-300 rounded-lg overflow-hidden shadow-sm">
            <h3 className="bg-slate-900 text-white text-[10px] font-black py-1.5 px-3 uppercase tracking-widest">Tamizaje Parto Pretérmino</h3>
            <div className="p-3 text-[11px] space-y-2">
              <div className="flex justify-between border-b border-slate-100 pb-1">
                <span>Longitud Cervical:</span>
                <span className="font-bold">{data.biometry.cervicalLength || '---'} mm</span>
              </div>
              <div className="flex justify-between border-b border-slate-100 pb-1">
                <span>Morfología:</span>
                <span className="font-bold italic">Normal</span>
              </div>
              <div className="pt-1 text-center">
                <p className="text-[9px] text-slate-500 uppercase font-bold mb-1">Riesgo Evaluado</p>
                <span className={`px-4 py-1 rounded text-[12px] font-black uppercase ${parseFloat(data.biometry.cervicalLength || '40') < 25 ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                  {parseFloat(data.biometry.cervicalLength || '40') < 25 ? 'ALTO RIESGO' : 'BAJO RIESGO'}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CONTENIDO ADICIONAL */}
      <div className="space-y-6 text-[11px] mt-6">
        {!isGine && (
          <section className="bg-slate-50 p-4 rounded-lg border border-slate-200">
            <p className="font-black text-center underline mb-3 text-[10px] uppercase tracking-wider">Desarrollo y Biometría Fetal</p>
            <div className="grid grid-cols-4 gap-4 text-center">
              <div>
                <p className="text-[9px] uppercase text-slate-500 font-bold">EG Actual</p>
                <p className="text-sm font-black text-slate-800">{data.gaWeeks}w + {data.gaDays}d</p>
              </div>
              <div>
                <p className="text-[9px] uppercase text-slate-500 font-bold">Peso Est.</p>
                <p className="text-sm font-black text-slate-800">{data.biometry.efw} g</p>
              </div>
              <div>
                <p className="text-[9px] uppercase text-slate-500 font-bold">F.C.F.</p>
                <p className="text-sm font-black text-red-600">{data.biometry.fhr} lpm</p>
              </div>
              <div>
                <p className="text-[9px] uppercase text-slate-500 font-bold">Presentación</p>
                <p className="text-sm font-black uppercase text-slate-800">{data.presentation || 'Cefálica'}</p>
              </div>
            </div>
          </section>
        )}

        {isScreening && (
          <section>
            <h3 className="font-bold border-b-2 border-slate-900 mb-2 uppercase text-[10px] tracking-widest bg-slate-100 px-2 py-0.5">Tamizaje de Cromosomopatías</h3>
            <table className="w-full text-center border-collapse border border-slate-300">
              <thead className="bg-slate-900 text-white text-[9px] uppercase font-black">
                <tr>
                  <th className="border border-slate-300 p-2">Anomalía</th>
                  <th className="border border-slate-300 p-2">Riesgo Basal</th>
                  <th className="border border-slate-300 p-2">Riesgo Ajustado</th>
                </tr>
              </thead>
              <tbody className="text-[11px]">
                <tr>
                  <td className="border border-slate-300 p-2 font-bold">Trisomía 21 (Down)</td>
                  <td className="border border-slate-300 p-2">{data.risks.trisomy21.basal}</td>
                  <td className="border border-slate-300 p-2 font-black text-blue-700 bg-blue-50">{data.risks.trisomy21.adjusted}</td>
                </tr>
                <tr>
                  <td className="border border-slate-300 p-2 font-bold">Trisomía 18 (Edwards)</td>
                  <td className="border border-slate-300 p-2">{data.risks.trisomy18.basal}</td>
                  <td className="border border-slate-300 p-2 font-black text-slate-700">{data.risks.trisomy18.adjusted}</td>
                </tr>
                <tr>
                  <td className="border border-slate-300 p-2 font-bold">Trisomía 13 (Patau)</td>
                  <td className="border border-slate-300 p-2">{data.risks.trisomy13.basal}</td>
                  <td className="border border-slate-300 p-2 font-black text-slate-700">{data.risks.trisomy13.adjusted}</td>
                </tr>
              </tbody>
            </table>
          </section>
        )}

        {!isGine && (
          <section>
            <h3 className="font-bold border-b border-slate-900 mb-2 uppercase text-[10px] tracking-widest">Protocolo Anatómico</h3>
            <div className="grid grid-cols-2 gap-x-8 gap-y-3">
              {Object.entries(data.anatomy).map(([part, desc]) => (
                <div key={part} className="text-[10px] leading-tight text-justify group">
                  <span className="font-bold uppercase block text-slate-700 border-b border-slate-100 mb-1">{part}:</span>
                  <span className="italic text-slate-600">{desc}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="mt-8 break-inside-avoid shadow-sm rounded-lg overflow-hidden border border-slate-300">
          <p className="font-black uppercase text-[10px] bg-slate-900 text-white px-3 py-1.5">Diagnóstico y Conclusiones:</p>
          <div className="p-5 text-[11px] leading-relaxed bg-slate-50 italic whitespace-pre-wrap font-serif text-slate-800">
            {data.conclusion || 'Generando informe detallado...'}
          </div>
        </section>

        {data.images.length > 0 && (
          <section className="pt-10 page-break-before border-t-2 border-slate-200 mt-10">
            <h3 className="font-black uppercase text-[10px] mb-4 bg-slate-100 text-slate-700 inline-block px-3 py-1 rounded-full flex items-center gap-2">
              <ImageIcon size={14} /> Documentación Gráfica
            </h3>
            <div className={`grid gap-4 ${data.images.length === 1 ? 'grid-cols-1 max-w-2xl mx-auto' : 'grid-cols-2'}`}>
              {data.images.map((img, i) => (
                <div key={i} className="relative aspect-video bg-black rounded-xl overflow-hidden border-2 border-slate-200 shadow-lg group">
                  <img src={img} className="h-full w-full object-contain" alt={`Eco Captura ${i + 1}`} />
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      <footer className="mt-auto pt-24 pb-8 flex flex-col items-center">
        <div className="w-64 border-t-2 border-slate-900 pt-2 text-center">
          <p className="text-[12px] font-black uppercase tracking-widest">{data.clinic.doctorName}</p>
          <p className="text-[10px] uppercase text-slate-500 font-bold mb-1">Especialista MMF</p>
          <div className="w-16 h-0.5 bg-slate-200 mx-auto my-2 rounded-full"></div>
          <p className="text-[8px] uppercase tracking-tighter text-slate-400 font-bold">Reg. Médico: PN-12345</p>
        </div>
      </footer>
    </div>
  );
};
