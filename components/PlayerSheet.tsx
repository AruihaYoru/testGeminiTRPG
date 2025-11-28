import React from 'react';
import type { PlayerSheet as PlayerSheetType } from '../types';
import { HeartIcon, ShieldCheckIcon, StarIcon } from './icons/StatIcons';

interface PlayerSheetProps {
  player: PlayerSheetType;
}

const StatDisplay: React.FC<{ label: string; value: number }> = ({ label, value }) => (
  <div className="flex justify-between items-center bg-gray-900/50 p-2 rounded">
    <span className="text-sm font-semibold text-gray-400">{label}</span>
    <span className="text-lg font-bold text-indigo-300">{value}</span>
  </div>
);

const PlayerSheet: React.FC<PlayerSheetProps> = ({ player }) => {
  const hpPercentage = (player.hp / player.maxHp) * 100;

  return (
    <div className="bg-gray-800 p-4 rounded-lg border border-gray-700 shadow-lg">
      <h2 className="text-2xl font-bold text-center text-indigo-400 mb-3">{player.name}</h2>
      
      <p className="text-sm text-gray-400 mb-4 italic text-center">"{player.description}"</p>

      {/* HP Bar */}
      <div className="mb-4">
        <div className="flex justify-between mb-1">
          <span className="text-sm font-medium text-red-400 flex items-center"><HeartIcon /> HP</span>
          <span className="text-sm font-bold">{player.hp} / {player.maxHp}</span>
        </div>
        <div className="w-full bg-gray-700 rounded-full h-4">
          <div
            className="bg-red-600 h-4 rounded-full transition-all duration-500"
            style={{ width: `${hpPercentage}%` }}
          ></div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-2 mb-4">
        <StatDisplay label="STR" value={player.stats.strength} />
        <StatDisplay label="DEX" value={player.stats.dexterity} />
        <StatDisplay label="CON" value={player.stats.constitution} />
        <StatDisplay label="INT" value={player.stats.intelligence} />
        <StatDisplay label="WIS" value={player.stats.wisdom} />
        <StatDisplay label="CHA" value={player.stats.charisma} />
      </div>

       {/* Personality */}
      <div className="mb-4">
        <h3 className="text-lg font-semibold mb-2 text-cyan-400">性格・口調</h3>
        <p className="text-sm text-gray-300 bg-gray-900/50 p-3 rounded-md">{player.personality}</p>
      </div>

      {/* Status Effects */}
      {player.statusEffects.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-2 text-yellow-400 flex items-center"><StarIcon /> ステータス効果</h3>
          <div className="flex flex-wrap gap-2">
            {player.statusEffects.map((effect, index) => (
              <span key={index} className="bg-yellow-800/50 text-yellow-300 text-xs font-medium px-2.5 py-1 rounded-full border border-yellow-700">
                {effect}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default PlayerSheet;