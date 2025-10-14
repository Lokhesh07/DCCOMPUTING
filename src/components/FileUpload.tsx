import { Upload, FileImage } from 'lucide-react';
import { useState } from 'react';

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  isAnalyzing: boolean;
}

export function FileUpload({ onFileSelect, isAnalyzing }: FileUploadProps) {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = (file: File) => {
    const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'image/tiff', 'application/pdf'];
    if (!validTypes.includes(file.type)) {
      alert('Please upload a valid file type: PNG, JPG, JPEG, WEBP, TIFF, or PDF');
      return;
    }
    setSelectedFile(file);
    onFileSelect(file);
  };

  return (
    <div className="w-full max-w-2xl">
      <form
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        className="relative"
      >
        <input
          type="file"
          id="file-upload"
          className="hidden"
          onChange={handleChange}
          accept=".png,.jpg,.jpeg,.webp,.tiff,.pdf"
          disabled={isAnalyzing}
        />
        <label
          htmlFor="file-upload"
          className={`flex flex-col items-center justify-center w-full h-72 border-2 border-dashed rounded-lg cursor-pointer transition-all backdrop-blur-xl ${
            dragActive
              ? 'border-cyan-500 bg-cyan-500/10 shadow-lg shadow-cyan-500/50'
              : 'border-cyan-500/30 bg-gray-900/50 hover:bg-gray-900/70 hover:border-cyan-400/50'
          } ${isAnalyzing ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          <div className="flex flex-col items-center justify-center pt-5 pb-6">
            {selectedFile ? (
              <>
                <FileImage className="w-16 h-16 mb-4 text-cyan-400" />
                <p className="mb-2 text-base text-cyan-100 font-medium">{selectedFile.name}</p>
                <p className="text-sm text-cyan-400/70 font-mono">
                  {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                </p>
              </>
            ) : (
              <>
                <Upload className="w-16 h-16 mb-4 text-cyan-500/50" />
                <p className="mb-2 text-base text-gray-300">
                  <span className="font-semibold text-cyan-400">CLICK TO UPLOAD</span> <span className="text-gray-500">or drag and drop</span>
                </p>
                <p className="text-sm text-gray-500 font-mono">PNG, JPG, JPEG, WEBP, TIFF, PDF</p>
              </>
            )}
          </div>
        </label>
      </form>

      {selectedFile && !isAnalyzing && (
        <button
          onClick={() => onFileSelect(selectedFile)}
          className="w-full mt-6 px-6 py-4 bg-gradient-to-r from-cyan-600 to-blue-600 text-white font-bold rounded-lg hover:from-cyan-500 hover:to-blue-500 transition-all shadow-lg shadow-cyan-600/50 border border-cyan-400/30 tracking-wider"
        >
          INITIATE SCAN
        </button>
      )}
    </div>
  );
}
