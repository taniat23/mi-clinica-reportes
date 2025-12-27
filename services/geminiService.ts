
// Fix: Ensure all accessed properties exist on ReportData in types.ts

import { GoogleGenAI } from "@google/genai";
import { ReportData } from "../types";

export const generateConclusion = async (data: ReportData): Promise<string> => {
  // Always use a named parameter for initialization and obtain key exclusively from environment.
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

  const isObstetric = data.reportType !== 'GINECOLOGICO';

  const systemInstruction = isObstetric 
    ? `Actúa como un Especialista en Medicina Materno-Fetal. Genera una conclusión diagnóstica precisa.
       Considera factores de riesgo: IMC (${data.bmi}), Raza (${data.ethnicity}), Método de Concepción (${data.conceptionMethod}), Paridad (${data.parity}).
       Si hay antecedentes de anomalías (${data.historyAnomalies}), sé más observador en la validación anatómica.
       Formato: Markdown técnico y directo. Sin introducciones innecesarias.`
    : `Actúa como Especialista en Ginecología de alta complejidad.`;

  const prompt = `
    PACIENTE: ${data.patientName}, ${data.patientAge} años.
    PERFIL: Raza ${data.ethnicity}, IMC ${data.bmi}, Paridad ${data.parity}, Concepción ${data.conceptionMethod}.
    ANTECEDENTES: ${data.historyAnomalies}
    
    ESTUDIO ACTUAL:
    FUM: ${data.lastPeriod}
    
    ${isObstetric ? `
    BIOMETRÍA (mm):
    - DBP: ${data.biometry.dbp} / CC: ${data.biometry.cc} / CA: ${data.biometry.ca} / LF: ${data.biometry.lf}
    - FCF: ${data.biometry.fhr} lpm / EFW: ${data.biometry.efw} g
    - EG por US: ${data.gaByUS} semanas
    
    HALLAZGOS:
    - Anatomía: ${JSON.stringify(data.anatomy)}
    - Placenta: ${data.placenta.location}, Grado ${data.placenta.grade}
    - LA: ${data.amnioticFluid}
    - Presentación: ${data.presentation}
    ` : `
    GINECOLOGÍA:
    - Útero: ${data.uterus.position}, Endometrio: ${data.uterus.endometrium}mm
    - Hallazgos: ${data.uterus.myometrium}
    `}

    TAREAS:
    1. Redactar Conclusión Diagnóstica.
    2. Confirmar vitalidad y bienestar.
    3. Validar concordancia de biometría con EG reportada.
    4. Indicar recomendaciones si aplica según perfil de riesgo.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.15,
      }
    });
    // Use .text property to extract output string directly.
    return response.text || "Error en generación.";
  } catch (error) {
    console.error("AI Error:", error);
    return "Fallo en la comunicación con el servidor de IA.";
  }
};
