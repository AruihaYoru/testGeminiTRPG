
import React, { useState } from 'react';

const DiceButton: React.FC<{ sides: number; onRoll: (result: number) => void }> = ({ sides, onRoll }) => {
  const roll = () => {
    const result = Math.floor(Math.random() * sides) + 1;
    onRoll(result);
  };

  return (
    <button
      onClick={roll}
      className="bg-gray-700 hover:bg-indigo-700 text-indigo-300 hover:text-white font-bold py-2 px-3 rounded-lg transition-colors duration-150 w-full"
    >
      d{sides}
    </button>
  );
};

const DiceRoller: React.FC = () => {
  const [result, setResult] = useState<number | null>(null);
  const [diceType, setDiceType] = useState<number | null>(null);

  const handleRoll = (sides: number) => (rollResult: number) => {
    setDiceType(sides);
    setResult(rollResult);
  };

  return (
    <div className="bg-gray-800 p-4 rounded-lg border border-gray-700 shadow-lg">
      <h2 className="text-xl font-bold text-center text-indigo-400 mb-4">ダイスローラー</h2>
      
      <div className="text-center mb-4 p-4 bg-gray-900/50 rounded-lg h-20 flex items-center justify-center">
        {result !== null && diceType !== null ? (
          <div>
            <span className="text-sm text-gray-400">d{diceType}</span>
            <p className="text-4xl font-bold text-white">{result}</p>
          </div>
        ) : (
          <p className="text-gray-500 italic">ダイスを振ってください</p>
        )}
      </div>

      <div className="grid grid-cols-3 gap-2">
        <DiceButton sides={4} onRoll={handleRoll(4)} />
        <DiceButton sides={6} onRoll={handleRoll(6)} />
        <DiceButton sides={8} onRoll={handleRoll(8)} />
        <DiceButton sides={10} onRoll={handleRoll(10)} />
        <DiceButton sides={12} onRoll={handleRoll(12)} />
        <DiceButton sides={20} onRoll={handleRoll(20)} />
        <div className="col-span-3">
            <DiceButton sides={100} onRoll={handleRoll(100)} />
        </div>
      </div>
    </div>
  );
};

export default DiceRoller;