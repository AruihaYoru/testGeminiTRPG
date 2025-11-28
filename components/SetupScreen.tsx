import React, { useState, useCallback } from 'react';

interface SetupScreenProps {
  onStart: (worldSetting: string, characterConcept: string) => void;
  isLoading: boolean;
  error: string | null;
}

type InputMode = 'file' | 'text';

const SetupScreen: React.FC<SetupScreenProps> = ({ onStart, isLoading, error }) => {
  const [characterConcept, setCharacterConcept] = useState('');
  const [worldSettingText, setWorldSettingText] = useState('');
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [isAutoGeneratingChar, setIsAutoGeneratingChar] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [inputMode, setInputMode] = useState<InputMode>('file');

  const handleFileChange = (files: FileList | null) => {
    if (files) {
      const textFiles = Array.from(files).filter(file => file.type === 'text/plain' || file.name.endsWith('.txt'));
      setUploadedFiles(prev => {
        const newFiles = textFiles.filter(f1 => !prev.some(f2 => f2.name === f1.name && f2.size === f1.size));
        return [...prev, ...newFiles];
      });
    }
  };

  const handleDragEvents = (e: React.DragEvent<HTMLDivElement>, action: 'enter' | 'leave' | 'drop') => {
      e.preventDefault();
      e.stopPropagation();
      if (action === 'enter') setIsDragging(true);
      else if (action === 'leave') setIsDragging(false);
      else if (action === 'drop') {
          setIsDragging(false);
          handleFileChange(e.dataTransfer.files);
      }
  };

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    const isWorldSettingProvided = (inputMode === 'file' && uploadedFiles.length > 0) || (inputMode === 'text' && worldSettingText.trim());
    if (!isWorldSettingProvided) return;
    if (!isAutoGeneratingChar && !characterConcept.trim()) return;

    try {
      let combinedWorldSetting = '';
      if (inputMode === 'file') {
        const worldSettingPromises = uploadedFiles.map(file => file.text());
        const worldSettings = await Promise.all(worldSettingPromises);
        combinedWorldSetting = worldSettings.join('\n\n---\n\n');
      } else {
        combinedWorldSetting = worldSettingText;
      }
      
      const finalCharacterConcept = isAutoGeneratingChar ? 'AUTO_GENERATE' : characterConcept;
      
      onStart(combinedWorldSetting, finalCharacterConcept);
    } catch (readError) {
      console.error("File read or processing error:", readError);
    }
  }, [uploadedFiles, characterConcept, isAutoGeneratingChar, onStart, inputMode, worldSettingText]);

  const isSubmitDisabled = isLoading ||
    (inputMode === 'file' ? uploadedFiles.length === 0 : !worldSettingText.trim()) ||
    (!isAutoGeneratingChar && !characterConcept.trim());

  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4 text-white">
      <div className="w-full max-w-2xl bg-gray-800 p-8 rounded-lg shadow-2xl border border-gray-700">
        <h1 className="text-3xl font-bold text-center text-indigo-400 mb-2">AI TRPGゲームマスター</h1>
        <p className="text-center text-gray-400 mb-6">あなたの世界を作り、英雄を定義し、物語を始めましょう。</p>
        
        {error && (
          <div className="bg-red-900/50 border border-red-700 text-red-300 px-4 py-3 rounded-md mb-6" role="alert">
            <strong className="font-bold">エラー: </strong>
            <span className="block sm:inline">{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              世界設定
            </label>
            <div className="flex border-b border-gray-600 mb-2">
                <button type="button" onClick={() => setInputMode('file')} className={`px-4 py-2 text-sm font-medium ${inputMode === 'file' ? 'text-indigo-400 border-b-2 border-indigo-500' : 'text-gray-400 hover:text-white'}`}>ファイルから入力</button>
                <button type="button" onClick={() => setInputMode('text')} className={`px-4 py-2 text-sm font-medium ${inputMode === 'text' ? 'text-indigo-400 border-b-2 border-indigo-500' : 'text-gray-400 hover:text-white'}`}>直接入力</button>
            </div>
            
            {inputMode === 'file' ? (
              <div>
                <div
                    onDragEnter={e => handleDragEvents(e, 'enter')}
                    onDragLeave={e => handleDragEvents(e, 'leave')}
                    onDragOver={e => e.preventDefault()}
                    onDrop={e => handleDragEvents(e, 'drop')}
                    onClick={() => document.getElementById('file-upload')?.click()}
                    className={`w-full flex flex-col items-center justify-center bg-gray-900 border-2 border-dashed border-gray-600 rounded-md p-6 text-gray-400 cursor-pointer transition-colors duration-200 ${isDragging ? 'border-indigo-500 bg-gray-700/50' : 'hover:border-gray-500'}`}
                >
                    <svg className="w-10 h-10 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path></svg>
                    <p>ファイルをドラッグ＆ドロップ (.txt)</p>
                    <p className="text-xs">またはクリックして選択</p>
                    <input id="file-upload" type="file" multiple accept=".txt,text/plain" className="hidden" onChange={e => handleFileChange(e.target.files)} />
                </div>
                {uploadedFiles.length > 0 && (
                    <div className="mt-3 space-y-2">
                        {uploadedFiles.map((file, index) => (
                            <div key={index} className="bg-gray-700/50 text-sm text-gray-300 px-3 py-2 rounded-md flex justify-between items-center">
                                <span>{file.name}</span>
                                <button type="button" onClick={() => setUploadedFiles(files => files.filter(f => f.name !== file.name))} className="text-red-400 hover:text-red-300">&times;</button>
                            </div>
                        ))}
                    </div>
                )}
              </div>
            ) : (
              <textarea
                rows={8}
                className="w-full bg-gray-900 border border-gray-600 rounded-md p-3 text-gray-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition duration-150 ease-in-out"
                placeholder="ここに世界設定を貼り付けるか、書き込んでください..."
                value={worldSettingText}
                onChange={(e) => setWorldSettingText(e.target.value)}
              />
            )}
          </div>
          <div>
            <label htmlFor="character-concept" className="block text-sm font-medium text-gray-300 mb-2">
              キャラクターコンセプト
            </label>
            <textarea
              id="character-concept"
              rows={4}
              className="w-full bg-gray-900 border border-gray-600 rounded-md p-3 text-gray-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition duration-150 ease-in-out disabled:bg-gray-700 disabled:text-gray-500"
              placeholder="例：過去の事件に悩まされ、最後の一仕事を求める、サイバネティックな義眼を持つ歴戦の元探偵。"
              value={characterConcept}
              onChange={(e) => setCharacterConcept(e.target.value)}
              disabled={isAutoGeneratingChar}
              required={!isAutoGeneratingChar}
            />
            <div className="mt-2 flex items-center">
              <input 
                id="auto-generate" 
                type="checkbox" 
                checked={isAutoGeneratingChar}
                onChange={(e) => setIsAutoGeneratingChar(e.target.checked)}
                className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500 bg-gray-700"
              />
              <label htmlFor="auto-generate" className="ml-2 block text-sm text-gray-300">
                キャラクターをAIにおまかせ
              </label>
            </div>
          </div>
          <button
            type="submit"
            disabled={isSubmitDisabled}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-indigo-500 transition duration-150 ease-in-out disabled:bg-gray-500 disabled:cursor-not-allowed flex items-center justify-center"
          >
            {isLoading ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                世界を生成中...
              </>
            ) : (
              '冒険を開始'
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default SetupScreen;