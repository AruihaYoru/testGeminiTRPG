
import React, { useState, useCallback } from 'react';
import SetupScreen from './components/SetupScreen';
import GameScreen from './components/GameScreen';
import type { GameState, StyledText } from './types';
import { generateInitialGameState } from './services/geminiService';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleGameStart = useCallback(async (worldSetting: string, characterConcept: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const initialState = await generateInitialGameState(worldSetting, characterConcept);
      setGameState(initialState);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'セットアップ中に不明なエラーが発生しました。');
      setGameState(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const introText: StyledText[] = [{ text: "AI TRPG Game Master", style: { color: "text-indigo-400", fontWeight: "font-bold" } }];

  if (isLoading && !gameState) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-900 text-white p-4">
        <div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin border-indigo-500"></div>
        <p className="mt-4 text-lg">あなたの世界を生成中...</p>
        <p className="text-gray-400">AIがあなたのキャラクターと最初のシナリオを作成しています。</p>
      </div>
    );
  }

  if (!gameState) {
    return (
      <SetupScreen onStart={handleGameStart} isLoading={isLoading} error={error} />
    );
  }

  return <GameScreen initialGameState={gameState} />;
};

export default App;