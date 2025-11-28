
import React, { useEffect, useRef, useState } from 'react';
import type { StyledText, DiceRoll } from '../types';

interface ChatLogProps {
  narrative: StyledText[];
  diceRolls?: DiceRoll[];
}

const DiceRollDisplay: React.FC<{ roll: DiceRoll }> = ({ roll }) => {
    const [displayedResult, setDisplayedResult] = useState(1);
    
    useEffect(() => {
        let animationFrameId: number;
        let startTimestamp: number | null = null;
        const duration = 500; // ms

        const animate = (timestamp: number) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = timestamp - startTimestamp;

            // Simple random number for flicker effect
            const randomFlicker = Math.floor(Math.random() * parseInt(roll.dice.split('d')[1])) + 1;
            setDisplayedResult(randomFlicker);

            if (progress < duration) {
                animationFrameId = requestAnimationFrame(animate);
            } else {
                setDisplayedResult(roll.result);
            }
        };

        animationFrameId = requestAnimationFrame(animate);

        return () => cancelAnimationFrame(animationFrameId);
    }, [roll.result, roll.dice]);

    const successColor = roll.success === true ? 'text-green-400 border-green-500' : roll.success === false ? 'text-red-400 border-red-500' : 'text-indigo-300 border-indigo-400';

    return (
        <div className="my-3 mx-auto max-w-sm bg-gray-900/70 p-3 rounded-lg border border-gray-700 text-center shadow-md">
            <p className="text-sm text-gray-400 mb-1">{roll.description || 'ダイスロール'}</p>
            <div className={`inline-block py-1 px-4 border ${successColor} rounded-lg`}>
                <span className="text-lg font-semibold mr-2">{roll.dice}:</span>
                <span className="text-2xl font-bold">{displayedResult}</span>
            </div>
             {roll.success !== undefined && (
                <p className={`mt-1 text-sm font-bold ${roll.success ? 'text-green-400' : 'text-red-400'}`}>
                    {roll.success ? '成功' : '失敗'}
                </p>
            )}
        </div>
    )
}

const ChatLog: React.FC<ChatLogProps> = ({ narrative, diceRolls }) => {
  const endOfMessagesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endOfMessagesRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [narrative, diceRolls]);

  return (
    <div className="flex-1 p-4 overflow-y-auto bg-gray-900/50">
      <div className="text-lg leading-relaxed whitespace-pre-wrap">
        {narrative.map((segment, index) => {
          const styleClasses = [
            segment.style?.color || 'text-gray-300',
            segment.style?.fontWeight || 'font-normal',
            segment.style?.italic ? 'italic' : ''
          ].join(' ');

          return (
            <span key={index} className={styleClasses}>
              {segment.text}
            </span>
          );
        })}
      </div>
       {diceRolls && diceRolls.length > 0 && (
          <div className="my-2">
              {diceRolls.map((roll, index) => (
                  <DiceRollDisplay key={index} roll={roll} />
              ))}
          </div>
      )}
      <div ref={endOfMessagesRef} />
    </div>
  );
};

export default ChatLog;
