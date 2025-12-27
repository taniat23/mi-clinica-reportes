
export type ReportType = 'GINECOLOGICO' | 'OBSTETRICO_1ER_TRIMESTRE' | 'OBSTETRICO_2DO_TRIMESTRE';

export interface ClinicSettings {
  name: string;
  logoUrl: string;
  doctorName: string;
  specialty: string;
  address: string;
}

export interface Dimensions {
  length: string;
  height: string;
  width: string;
  volume: string;
}

export interface Biometry {
  crl?: string;   // LCN - Longitud Céfalo Nalgas
  nt?: string;    // TN - Translucencia Nucal
  dbp: string;    // Diámetro Biparietal
  cc: string;     // Circunferencia Cefálica
  ca: string;     // Circunferencia Abdominal
  lf: string;     // Longitud de Fémur
  fhr: string;    // FCF - Frecuencia Cardiaca Fetal
  efw: string;    // Peso Fetal Estimado
  uterineArteryPI?: string;
  meanArterialPressure?: string;
  cervicalLength?: string;
}

export interface Risks {
  trisomy21: { basal: string; adjusted: string };
  trisomy18: { basal: string; adjusted: string };
  trisomy13: { basal: string; adjusted: string };
  preeclampsia?: string;
}

export interface ReportData {
  id: string; 
  reportType: ReportType;
  clinic: ClinicSettings;
  patientName: string;
  patientId: string;
  patientAge: string;
  phoneNumber: string;
  date: string;
  lastPeriod: string;
  fpp: string; // Fecha Probable de Parto
  gaWeeks: string; // Edad Gestacional Semanas
  gaDays: string; // Edad Gestacional Días
  weight: string;
  height: string;
  bmi: string;
  parity: string; // G_P_A_C
  smoking: boolean;
  diabetes: boolean;
  hypertension: boolean;
  conceptionMethod: string;
  biometry: Biometry;
  risks: Risks;
  markers: {
    nasalBone: string;
    ductusVenous: string;
    tricuspidDoppler: string;
    prenasalEdema: string;
    ventriculomegaly: string;
    intracardiacFocus: string;
    pielectasia: string;
    hyperechoicBowel: string;
  };
  anatomy: Record<string, string>;
  placenta: { location: string; grade: string; insertion: string };
  amnioticFluid: string;
  presentation: string;
  images: string[];
  conclusion: string;
  ethnicity: string;
  historyAnomalies: string;
  gaByUS: string;
  uterus: {
    position: string;
    dimensions: Dimensions;
    myometrium: string;
    endometrium: string;
  };
  adnexa: {
    rightOvary: Dimensions;
    leftOvary: Dimensions;
    observations: string;
  };
  douglasPouch: string;
}

export const getInitialData = (): ReportData => ({
  id: crypto.randomUUID(),
  reportType: 'OBSTETRICO_1ER_TRIMESTRE',
  clinic: {
    name: 'CENTRO DE MEDICINA MATERNO FETAL',
    logoUrl: '',
    doctorName: 'Dra. Tania T. Herrera R.',
    specialty: 'Ginecología y Obstetricia - Medicina Materno Fetal',
    address: 'Consultorios Punta Pacifica. Teléfono 2048418, Whastapp 64309337, instagram @doctorataniaherrera'
  },
  patientName: '',
  patientId: '',
  patientAge: '',
  phoneNumber: '',
  date: new Date().toISOString().split('T')[0],
  lastPeriod: '',
  fpp: '',
  gaWeeks: '',
  gaDays: '',
  weight: '',
  height: '',
  bmi: '0.0',
  parity: 'G0P0A0C0',
  smoking: false,
  diabetes: false,
  hypertension: false,
  conceptionMethod: 'Espontáneo',
  biometry: { dbp: '', cc: '', ca: '', lf: '', fhr: '', efw: '0', crl: '', nt: '', uterineArteryPI: '', meanArterialPressure: '', cervicalLength: '' },
  risks: {
    trisomy21: { basal: '1:1000', adjusted: '1:1585' },
    trisomy18: { basal: '1:1015', adjusted: '1:3076' },
    trisomy13: { basal: '1:3170', adjusted: '<1:20000' },
    preeclampsia: 'Bajo Riesgo'
  },
  markers: {
    nasalBone: 'Presente',
    ductusVenous: 'Onda A Positiva',
    tricuspidDoppler: 'Normal',
    prenasalEdema: 'Ausente',
    ventriculomegaly: 'Ausente',
    intracardiacFocus: 'Ausente',
    pielectasia: 'Ausente',
    hyperechoicBowel: 'Ausente'
  },
  anatomy: {
    'Cráneo': 'Integridad de calota adecuada, línea media completa, CSP presente.',
    'Cara': 'Perfil íntegro, cristalinos presentes, labio superior continuo.',
    'Corazón': 'Situs solitus, eje normal, corte de 4 cámaras y 3 vasos normal.',
    'Abdomen': 'Pared abdominal íntegra, estómago y vejiga visibles.',
    'Columna': 'Sin defectos en extensión axial, coronal y sagital.',
    'Extremidades': 'Cuatro miembros visibles con 3 segmentos cada uno.'
  },
  placenta: { location: 'Posterior', grade: '0', insertion: 'Central' },
  amnioticFluid: 'Normal (DVM Normal)',
  presentation: 'Cefálica',
  images: [],
  conclusion: '',
  ethnicity: 'Blanco',
  historyAnomalies: 'Ninguno',
  gaByUS: '',
  uterus: {
    position: 'AVF',
    dimensions: { length: '', height: '', width: '', volume: '0' },
    myometrium: 'Homogéneo',
    endometrium: ''
  },
  adnexa: {
    rightOvary: { length: '', height: '', width: '', volume: '0' },
    leftOvary: { length: '', height: '', width: '', volume: '0' },
    observations: 'Sin hallazgos'
  },
  douglasPouch: 'Libre',
});
