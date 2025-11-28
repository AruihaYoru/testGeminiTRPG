import React, { useState, useCallback } from 'react';
import type { GameState, StyledText } from '../types';
import PlayerSheet from './PlayerSheet';
import Inventory from './Inventory';
import ChatLog from './ChatLog';
import ActionInput from './ActionInput';
import DiceRoller from './DiceRoller';
import { processPlayerAction, generateActionSuggestions } from '../services/geminiService';

interface GameScreenProps {
  initialGameState: GameState;
}

const GameScreen: React.FC<GameScreenProps> = ({ initialGameState }) => {
  const [gameState, setGameState] = useState<GameState>(initialGameState);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSuggesting, setIsSuggesting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [suggestions, setSuggestions] = useState<string[]>([]);

  const handleActionSubmit = useCallback(async (action: string) => {
    setIsLoading(true);
    setError(null);
    setSuggestions([]);

    const playerActionEntry: StyledText = {
        text: `\n> ${action}`,
        style: { color: 'text-cyan-300', italic: true }
    };

    setGameState(prevState => ({
        ...prevState,
        narrative: [...prevState.narrative, playerActionEntry],
        diceRolls: [],
    }));

    try {
      const nextState = await processPlayerAction(gameState, action);
      setGameState(nextState);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '不明なエラーが発生しました。';
      setError(errorMessage);
      const errorEntry: StyledText = {
        text: `\n[GMエラー: ${errorMessage}]`,
        style: { color: 'text-red-500', fontWeight: 'font-bold' }
      };
      setGameState(prevState => ({
        ...prevState,
        narrative: [...prevState.narrative, errorEntry]
    }));
    } finally {
      setIsLoading(false);
    }
  }, [gameState]);

  const handleGenerateSuggestions = useCallback(async () => {
    setIsSuggesting(true);
    const generated = await generateActionSuggestions(gameState);
    setSuggestions(generated);
    setIsSuggesting(false);
  }, [gameState]);


  return (
    <div className="h-screen w-screen bg-gray-900 text-gray-200 flex flex-col p-2 sm:p-4 font-mono overflow-hidden">
      <header className="mb-2 sm:mb-4 text-center">
        <h1 className="text-2xl sm:text-3xl font-bold text-indigo-400">AI TRPGゲームマスター</h1>
      </header>
      <main className="flex-1 flex flex-col md:flex-row gap-4 overflow-hidden">
        
        {/* Left Panel (Player Info) - Visible on large screens */}
        <aside className="hidden lg:flex lg:flex-col gap-4 overflow-y-auto w-full max-w-sm pr-2">
          <PlayerSheet player={gameState.playerSheet} />
          <Inventory items={gameState.inventory} />
        </aside>

        {/* Center Panel (Chat & Input) */}
        <div className="flex-1 flex flex-col h-full overflow-hidden bg-gray-800 border border-gray-700 rounded-lg">
          <ChatLog narrative={gameState.narrative} diceRolls={gameState.diceRolls} />
          <ActionInput 
            onSubmit={handleActionSubmit} 
            isLoading={isLoading}
            onGenerateSuggestions={handleGenerateSuggestions}
            isSuggesting={isSuggesting}
            suggestions={suggestions}
          />
        </div>

        {/* Right Panel & Mobile Accordion */}
        <aside className="lg:hidden md:flex md:flex-col gap-4 overflow-y-auto md:w-full md:max-w-xs">
           <details className="bg-gray-800 border border-gray-700 rounded-lg p-2 open:pb-4" open>
                <summary className="font-semibold text-lg text-indigo-400 cursor-pointer">キャラクター</summary>
                <PlayerSheet player={gameState.playerSheet} />
            </details>
            <details className="bg-gray-800 border border-gray-700 rounded-lg p-2">
                <summary className="font-semibold text-lg text-indigo-400 cursor-pointer">インベントリ</summary>
                <Inventory items={gameState.inventory} />
            </details>
             <details className="bg-gray-800 border border-gray-700 rounded-lg p-2">
                <summary className="font-semibold text-lg text-indigo-400 cursor-pointer">ダイスローラー</summary>
                <DiceRoller />
            </details>
        </aside>

        <aside className="hidden md:flex lg:hidden md:flex-col gap-4 overflow-y-auto md:w-full md:max-w-xs pr-2">
             <DiceRoller />
        </aside>
         <aside className="hidden lg:flex lg:flex-col gap-4 overflow-y-auto w-full max-w-xs pr-2">
             <DiceRoller />
        </aside>

      </main>
    </div>
  );
};

export default GameScreen;