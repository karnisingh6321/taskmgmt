import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

function DocumentEditor() {
  const { documentId } = useParams();
  const navigate = useNavigate();
  const [editorUrl, setEditorUrl] = useState('');
  const [documentName, setDocumentName] = useState('');
  const [wopiInfo, setWopiInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchEditorUrl();
  }, [documentId]);

  const fetchEditorUrl = async () => {
    try {
      const response = await fetch(`http://localhost:8080/document/${documentId}/editor-url`);
      if (response.ok) {
        const data = await response.json();
        setEditorUrl(data.editorUrl);
        setDocumentName(data.documentName);
        setWopiInfo({
          wopiSrc: data.wopiSrc,
          accessToken: data.accessToken
        });
        console.log('WOPI URL:', data.editorUrl);
        console.log('WOPI Source:', data.wopiSrc);
      } else {
        setError('Failed to load document editor');
      }
    } catch (err) {
      setError('Error connecting to server: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async () => {
    try {
      const response = await fetch(`http://localhost:8080/document/${documentId}/content`);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = documentName;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (err) {
      console.error('Download failed:', err);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-lg">Loading document editor...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-screen p-8">
        <div className="text-red-600 text-lg mb-4">{error}</div>
        <div className="max-w-2xl bg-yellow-50 border border-yellow-200 rounded-lg p-6 mb-4">
          <h3 className="font-semibold mb-2">📝 Troubleshooting Steps:</h3>
          <ol className="list-decimal list-inside space-y-2 text-sm">
            <li>Make sure Collabora Online server is running on port 9980</li>
            <li>Verify Docker container: <code className="bg-gray-100 px-2 py-1 rounded">docker ps | grep collabora</code></li>
            <li>Check backend is running on port 8080</li>
            <li>Verify WOPI endpoints are accessible</li>
          </ol>
          <div className="mt-4 p-3 bg-white rounded border border-gray-200">
            <p className="text-xs font-mono">
              Start Collabora: docker run -t -d -p 9980:9980 -e "aliasgroup1=http://localhost:8080" --name collabora collabora/code
            </p>
          </div>
        </div>
        <button
          onClick={() => navigate(-1)}
          className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          Go Back
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate(-1)}
            className="px-4 py-2 border border-gray-300 rounded hover:bg-gray-50"
          >
            ← Back
          </button>
          <h1 className="text-xl font-semibold">{documentName}</h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleDownload}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Download
          </button>
        </div>
      </div>

      {/* Editor iframe */}
      <div className="flex-1">
        <iframe
          src={editorUrl}
          className="w-full h-full border-0"
          title={documentName}
        />
      </div>

      {/* WOPI Info message */}
      <div className="bg-green-50 border-t border-green-200 px-4 py-2 text-sm">
        <div className="flex items-center gap-2">
          <span className="text-green-700">
            <strong>✓ Using WOPI Protocol</strong> - Proper integration with access token authentication
          </span>
          {wopiInfo && (
            <button
              onClick={() => {
                console.log('WOPI Info:', wopiInfo);
                alert(`WOPI Source: ${wopiInfo.wopiSrc}\nAccess Token: ${wopiInfo.accessToken.substring(0, 20)}...`);
              }}
              className="text-xs text-green-600 hover:text-green-800 underline"
            >
              View WOPI Details
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default DocumentEditor;
