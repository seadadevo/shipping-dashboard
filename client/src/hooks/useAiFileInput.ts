import { useRef, useState, type ChangeEvent } from "react";

export const useAiFileInput = () => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      setSelectedFile(e.target.files[0]);
    }
    // Reset input so same file can be selected again if cleared
    if (e.target) e.target.value = "";
  };

  const clearFile = () => {
    setSelectedFile(null);
  };

  return { selectedFile, fileInputRef, handleFileSelect, clearFile };
};
