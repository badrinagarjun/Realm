import React, { useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { uploadFiles, clearDocuments, removeFile } from '../api';

const FileUpload = () => {
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [message, setMessage] = useState(null);
  const [uploadedFiles, setUploadedFiles] = useState([]);

  const onDrop = (acceptedFiles) => {
    setFiles(acceptedFiles);
    setMessage(null);
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.presentationml.presentation': ['.pptx'],
      'text/plain': ['.txt']
    }
  });

  const handleUpload = async () => {
    if (files.length === 0) {
      setMessage({ type: 'error', text: 'Please select files to upload' });
      return;
    }

    setUploading(true);
    setMessage(null);

    try {
      const result = await uploadFiles(files);
      setMessage({ type: 'success', text: `Successfully uploaded ${result.files.length} file(s)` });
      
      // Append new entries to upload tracking collection
      const newUploads = result.files.map(f => ({
        name: f.filename || f,
        uploadedAt: new Date().toISOString()
      }));
      setUploadedFiles(prev => [...prev, ...newUploads]);
      setFiles([]);
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.detail || 'Failed to upload files' });
    } finally {
      setUploading(false);
    }
  };

  const handleClear = async () => {
    if (!window.confirm('Are you sure you want to clear all uploaded documents? This cannot be undone.')) {
      return;
    }

    setClearing(true);
    setMessage(null);

    try {
      await clearDocuments();
      setMessage({ type: 'success', text: 'All documents cleared successfully' });
      setFiles([]);
      setUploadedFiles([]);
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to clear documents' });
    } finally {
      setClearing(false);
    }
  };

  const handleRemoveFile = async (index) => {
    const fileToRemove = uploadedFiles[index];
    
    if (!window.confirm(`Remove "${fileToRemove.name}" from the database?`)) {
      return;
    }

    try {
      setMessage({ type: 'info', text: `Removing ${fileToRemove.name}...` });
      await removeFile(fileToRemove.name);
      setUploadedFiles(prev => prev.filter((_, i) => i !== index));
      setMessage({ type: 'success', text: `Successfully removed ${fileToRemove.name}` });
    } catch (error) {
      setMessage({ type: 'error', text: error.response?.data?.detail || 'Failed to remove file' });
    }
  };

  return (
    <div className="upload-section">
      <h2>Upload Documents</h2>
      
      <div {...getRootProps()} className={`dropzone ${isDragActive ? 'active' : ''}`}>
        <input {...getInputProps()} />
        <p>Drag and drop files here, or click to select files</p>
        <p className="formats">Supported formats: PDF, PPTX, TXT</p>
      </div>

      {files.length > 0 && (
        <div className="file-list">
          <h3>Selected Files:</h3>
          {files.map((file, index) => (
            <div key={index} className="file-item">
              <span>{file.name}</span>
              <span>{(file.size / 1024).toFixed(2)} KB</span>
            </div>
          ))}
        </div>
      )}

      <button 
        className="upload-btn" 
        onClick={handleUpload} 
        disabled={uploading || files.length === 0}
      >
        {uploading ? 'Uploading...' : 'Upload Files'}
      </button>

      <button 
        onClick={handleClear}
        disabled={clearing}
        style={{
          marginLeft: '10px',
          padding: '10px 20px',
          backgroundColor: '#f44336',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: clearing ? 'not-allowed' : 'pointer',
          fontSize: '14px',
          fontWeight: 'bold'
        }}
      >
        {clearing ? 'Clearing...' : '✕ Clear All Documents'}
      </button>

      {message && (
        <div className={message.type}>
          {message.text}
        </div>
      )}

      {uploadedFiles.length > 0 && (
        <div style={{ marginTop: '20px' }}>
          <h3>Uploaded Documents:</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {uploadedFiles.map((file, index) => (
              <div key={index} style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '12px 15px',
                backgroundColor: '#f5f5f5',
                borderRadius: '6px',
                border: '1px solid #e0e0e0'
              }}>
                <span style={{ fontWeight: '500', color: '#333' }}>📄 {file.name}</span>
                <button
                  onClick={() => handleRemoveFile(index)}
                  style={{
                    padding: '6px 12px',
                    backgroundColor: '#ff5252',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '12px',
                    fontWeight: 'bold'
                  }}
                >
                  ✕ Remove
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div style={{ marginTop: '20px', padding: '15px', backgroundColor: '#f0f8ff', borderRadius: '8px', fontSize: '0.9em' }}>
        <p style={{ margin: 0, color: '#666' }}>
          💡 <strong>Smart AI Assistant:</strong> Automatically searches Wikipedia and other knowledge sources to provide comprehensive answers alongside your uploaded documents.
        </p>
      </div>
    </div>
  );
};

export default FileUpload;
