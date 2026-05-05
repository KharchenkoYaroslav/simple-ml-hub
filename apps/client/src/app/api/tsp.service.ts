import axios from 'axios';

export const TspService = {
  stopAlgorithm: async (sessionId: string) => {
    const { data } = await axios.post<{ status: string }>(`/api/tsp/stop/${sessionId}`);
    return data;
  }
};
