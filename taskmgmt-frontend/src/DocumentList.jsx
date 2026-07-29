import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function DocumentList({ projectId }) {
  const navigate = useNavigate();
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [newDocName, setNewDocName] = useState('');
  const [newDocType, setNewDocType] = useState('.docx');

  useEffect(() => {
    fetchDocuments();
  }, [projectId]);

  const fetchDocuments = async () => {
    try {
      const response = await fetch(`http://localhost:8080/document/project/${projectId}`);
      const data = await response.json();
      setDocuments(data.content || []);
    } catch (err) {
      console.error('Error fetching documents:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateDocument = async () => {
    if (!newDocName) return;

    try {
      const response = await fetch(
        `http://localhost:8080/document/project/${projectId}/create?fileName=${encodeURIComponent(newDocName)}&fileType=${newDocType}`,
        { method: 'POST' }
      );

      if (response.ok) {
        const newDoc = await response.json();
        setDocuments([newDoc, ...documents]);
        setShowCreateModal(false);
        setNewDocName('');
        // Navigate to editor
        navigate(`/document/${newDoc.id}/edit`);
      }
    } catch (err) {
      console.error('Error creating document:', err);
    }
  };

  const handleUploadDocument = async () => {
    if (!selectedFile) return;

    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      const response = await fetch(
        `http://localhost:8080/document/project/${projectId}/upload`,
        {
          method: 'POST',
          body: formData,
        }
      );

      if (response.ok) {
        const newDoc = await response.json();
        setDocuments([newDoc, ...documents]);
        setShowUploadModal(false);
        setSelectedFile(null);
      }
    } catch (err) {
      console.error('Error uploading document:', err);
    }
  };

  const handleDeleteDocument = async (docId) => {
    if (!confirm('Are you sure you want to delete this document?')) return;

    try {
      const response = await fetch(`http://localhost:8080/document/${docId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setDocuments(documents.filter((doc) => doc.id !== docId));
      }
    } catch (err) {
      console.error('Error deleting document:', err);
    }
  };

  const handleConvertPdf = async (docId) => {
    if (!confirm('Convert this PDF to an editable Word document?')) return;

    try {
      const response = await fetch(`http://localhost:8080/document/${docId}/convert-to-docx`, {
        method: 'POST',
      });

      if (response.ok) {
        const result = await response.json();
        alert(`PDF converted successfully! New document: ${result.convertedDocument.fileName}`);
        // Reload documents to show the new converted file
        fetchDocuments();
      } else {
        const error = await response.json();
        alert(`Conversion failed: ${error.error || 'Unknown error'}`);
      }
    } catch (err) {
      console.error('Error converting PDF:', err);
      alert('Failed to convert PDF');
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  if (loading) {
    return <div className="text-center py-4">Loading documents...</div>;
  }

  return (
    <div className="mt-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">Documents</h3>
        <div className="flex gap-2">
          <button
            onClick={() => setShowCreateModal(true)}
            className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
          >
            + Create New
          </button>
          <button
            onClick={() => setShowUploadModal(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            📤 Upload
          </button>
        </div>
      </div>

      {/* Documents Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">File Name</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Size</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Updated</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {documents.length === 0 ? (
              <tr>
                <td colSpan="5" className="px-6 py-4 text-center text-gray-500">
                  No documents yet. Create or upload a document to get started.
                </td>
              </tr>
            ) : (
              documents.map((doc) => (
                <tr key={doc.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {doc.fileName}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{doc.fileType}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {formatFileSize(doc.fileSize)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {doc.updatedAt ? new Date(doc.updatedAt).toLocaleDateString() : '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    {doc.fileType === '.pdf' ? (
                      <>
                        <button
                          onClick={() => handleConvertPdf(doc.id)}
                          className="text-green-600 hover:text-green-900 mr-4"
                          title="Convert PDF to editable Word document"
                        >
                          Convert to Word
                        </button>
                        <a
                          href={`http://localhost:8080/document/${doc.id}/content`}
                          download
                          className="text-blue-600 hover:text-blue-900 mr-4"
                        >
                          Download
                        </a>
                      </>
                    ) : (
                      <button
                        onClick={() => navigate(`/document/${doc.id}/edit`)}
                        className="text-blue-600 hover:text-blue-900 mr-4"
                      >
                        Edit
                      </button>
                    )}
                    <button
                      onClick={() => handleDeleteDocument(doc.id)}
                      className="text-red-600 hover:text-red-900"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Create Document Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-96">
            <h3 className="text-lg font-semibold mb-4">Create New Document</h3>
            <div className="mb-4">
              <label className="block text-sm font-medium mb-2">Document Name</label>
              <input
                type="text"
                value={newDocName}
                onChange={(e) => setNewDocName(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded"
                placeholder="My Document"
              />
            </div>
            <div className="mb-4">
              <label className="block text-sm font-medium mb-2">Document Type</label>
              <select
                value={newDocType}
                onChange={(e) => setNewDocType(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded"
              >
                <option value=".docx">Word Document (.docx)</option>
                <option value=".xlsx">Excel Spreadsheet (.xlsx)</option>
                <option value=".pptx">PowerPoint (.pptx)</option>
                <option value=".odt">OpenDocument Text (.odt)</option>
              </select>
            </div>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowCreateModal(false)}
                className="px-4 py-2 border border-gray-300 rounded hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateDocument}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                Create
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Upload Document Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-96">
            <h3 className="text-lg font-semibold mb-4">Upload Document</h3>
            <div className="mb-4">
              <label className="block text-sm font-medium mb-2">Select File</label>
              <input
                type="file"
                onChange={(e) => setSelectedFile(e.target.files[0])}
                className="w-full px-3 py-2 border border-gray-300 rounded"
                accept=".doc,.docx,.xls,.xlsx,.ppt,.pptx,.odt,.ods,.odp,.pdf"
              />
              {selectedFile && (
                <div className="mt-2 p-2 bg-blue-50 border border-blue-200 rounded">
                  <p className="text-sm text-blue-800">
                    📎 Selected: <strong>{selectedFile.name}</strong>
                    {selectedFile.name.toLowerCase().endsWith('.pdf') && (
                      <span className="block text-xs text-green-600 mt-1">
                        ✓ PDF detected - You'll be able to convert this to Word after upload
                      </span>
                    )}
                  </p>
                </div>
              )}
              <p className="text-xs text-gray-500 mt-2">
                Supported: Word, Excel, PowerPoint, OpenDocument, <strong className="text-green-600">PDF</strong>
              </p>
            </div>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => {
                  setShowUploadModal(false);
                  setSelectedFile(null);
                }}
                className="px-4 py-2 border border-gray-300 rounded hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                onClick={handleUploadDocument}
                disabled={!selectedFile}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50"
              >
                Upload
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default DocumentList;
