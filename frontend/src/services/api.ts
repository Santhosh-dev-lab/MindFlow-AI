import axios from 'axios';

const API_URL = 'http://localhost:8000/api';

export interface GraphData {
    nodes: { id: string; label: string; type?: string }[];
    edges: { source: string; target: string; label?: string }[];
}

export interface UploadResponse {
    filename: string;
    session_id: string;
    graph: GraphData;
    message: string;
}

export const uploadPDF = async (file: File): Promise<UploadResponse> => {
    const formData = new FormData();
    formData.append('file', file);

    const response = await axios.post<UploadResponse>(`${API_URL}/upload`, formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
        },
    });
    return response.data;
};

export const sendChat = async (sessionId: string, nodeLabel: string, message: string): Promise<string> => {
    const response = await axios.post(`${API_URL}/chat`, {
        session_id: sessionId,
        node_label: nodeLabel,
        message: message,
    });
    return response.data.response;
};

export const cleanupSession = async (sessionId: string): Promise<void> => {
    await axios.delete(`${API_URL}/cleanup/${sessionId}`);
};
