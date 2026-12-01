import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function NewTest() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [selectedFile, setSelectedFile] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [previewUrl, setPreviewUrl] = useState('');

  useEffect(() => {
    if (!selectedFile) {
      setPreviewUrl('');
      return undefined;
    }

    const objectUrl = URL.createObjectURL(selectedFile);
    setPreviewUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [selectedFile]);

  const readFileAsDataUrl = (file) => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error || new Error('Could not read the selected image.'));
    reader.readAsDataURL(file);
  });

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file && file.type.startsWith('image/')) {
      setSelectedFile(file);
    } else {
      alert('Please select a valid image file');
    }
  };

  const handleAnalyze = async () => {
    if (!selectedFile) {
      alert('Please select an image first');
      return;
    }

    setIsAnalyzing(true);

    try {
      const base64Data = await readFileAsDataUrl(selectedFile);
      const response = await axios.post('http://localhost:5000/fracture_model', {
        imgdata: base64Data
      });

      const testData = {
        date: new Date().toISOString(),
        prediction_title: 'Fracture Analysis Complete',
        results: response.data,
        image: base64Data
      };

      const existingTests = localStorage.getItem(`patient-${id}`);
      const tests = existingTests ? JSON.parse(existingTests) : [];
      tests.push(testData);
      localStorage.setItem(`patient-${id}`, JSON.stringify(tests));
      navigate(`/patients/${id}`);
    } catch (error) {
      console.error('Analysis failed:', error);
      alert('Analysis failed. Please check that the backend is running and the model weights are installed.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <main className="flex flex-col min-h-[85vh]">
      <div className="mt-12 flex flex-col items-center justify-between flex-grow">
        <div className="text-center text-4xl font-medium text-red-500">New X-Ray Analysis</div>
        <div className="mt-8 flex flex-col items-center gap-8 w-full">
          <div className="w-[60%] p-8 bg-slate-800 rounded-xl ring-2 ring-slate-200">
            <div className="mb-6">
              <label className="block text-xl font-medium text-rose-400 mb-4">
                Upload X-Ray Image
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="w-full p-3 bg-slate-300 text-gray-800 rounded-md"
              />
            </div>
            
            {selectedFile && (
              <div className="mb-6">
                <img
                  src={previewUrl}
                  alt="Selected X-ray"
                  className="max-w-full max-h-64 mx-auto rounded-md"
                />
              </div>
            )}
          </div>
          
          <button
            onClick={handleAnalyze}
            disabled={!selectedFile || isAnalyzing}
            className={`py-4 px-8 rounded-lg text-2xl font-semibold ring-2 ring-slate-200 ${
              !selectedFile || isAnalyzing
                ? 'bg-gray-500 text-gray-300 cursor-not-allowed'
                : 'bg-rose-500 text-slate-800 cursor-pointer hover:bg-rose-600'
            }`}
          >
            {isAnalyzing ? 'Analyzing...' : 'Analyze X-Ray'}
          </button>
        </div>
      </div>
    </main>
  );
}
