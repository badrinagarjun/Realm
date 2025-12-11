import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000';

export const uploadFiles = async (files) => {
  const formData = new FormData();
  files.forEach(file => {
    formData.append('files', file);
  });

  const response = await axios.post(`${API_BASE_URL}/upload`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  return response.data;
};

export const queryDocuments = async (question, language = 'English', selectedFiles = null, responseMode = 'detailed') => {
  const response = await axios.post(`${API_BASE_URL}/query`, {
    question,
    language,
    selected_files: selectedFiles,
    response_mode: responseMode,
  });

  return response.data;
};

export const summarizeDocuments = async (fileName = null, language = 'English', selectedFiles = null, responseMode = 'detailed') => {
  const response = await axios.post(`${API_BASE_URL}/summarize`, {
    file_name: fileName,
    language,
    selected_files: selectedFiles,
    response_mode: responseMode,
  });

  return response.data;
};

export const generateQuiz = async (numMcq = 5, numShort = 3, fileName = null, language = 'English', selectedFiles = null) => {
  const response = await axios.post(`${API_BASE_URL}/quiz`, {
    num_mcq: numMcq,
    num_short: numShort,
    file_name: fileName,
    language,
    selected_files: selectedFiles,
  });

  return response.data;
};

export const clearDocuments = async () => {
  const response = await axios.post(`${API_BASE_URL}/clear`);
  return response.data;
};

export const removeFile = async (filename) => {
  const response = await axios.delete(`${API_BASE_URL}/remove/${encodeURIComponent(filename)}`);
  return response.data;
};

export const searchWikipedia = async (query, limit = 5) => {
  const response = await axios.get(`${API_BASE_URL}/wikipedia/search/${encodeURIComponent(query)}`, {
    params: { limit }
  });
  return response.data;
};

export const addWikipediaContent = async (topic, maxPages = 2) => {
  const response = await axios.post(`${API_BASE_URL}/add-wikipedia`, {
    topic,
    max_pages: maxPages
  });
  return response.data;
};
