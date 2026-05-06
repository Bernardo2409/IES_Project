// URL base para o endpoint unificado de leituras biométricas
const API_URL = "http://localhost:8080/api/readings";

/**
 * Tipos de leitura suportados pela tabela unificada no backend.
 * Deve coincidir com os valores esperados pelo Check Constraint da BD.
 */
export type ReadingType = 'HEART_RATE' | 'SPO2' | 'STEPS' | 'SWEAT' | 'SLEEP' | 'DISTANCE';

export const readingApi = {
  
  postReading: async (value: number, type: ReadingType) => {
    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json" 
        },
        body: JSON.stringify({
          userId: 1,
          readingType: type,
          value: value,
          measuredAt: new Date().toISOString(),
          sourceMode: "continuous"
        }),
      });

      if (!response.ok) {
        throw new Error(`Erro HTTP: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error(`Erro ao gravar leitura de ${type}:`, error);
      throw error;
    }
  },

  /**
   * Obtém o histórico de leituras filtrado por tipo e utilizador.
   * Utiliza Query Parameters para que o Controller saiba quais dados devolver da tabela única.
   */
  getHistory: async (type: ReadingType, userId: number = 1) => {
    try {
      const response = await fetch(`${API_URL}?userId=${userId}&type=${type}`);
      
      if (!response.ok) {
        throw new Error(`Erro HTTP: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error(`Erro ao carregar histórico de ${type}:`, error);
      return [];
    }
  },

  deleteReading: async (id: number) => {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE"
      });

      if (!response.ok) {
        throw new Error(`Erro ao eliminar: ${response.status}`);
      }

      return true;
    } catch (error) {
      console.error("Erro ao eliminar leitura:", error);
      throw error;
    }
  }
};