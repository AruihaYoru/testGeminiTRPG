
import React from 'react';
import type { InventoryItem } from '../types';
import { CollectionIcon } from './icons/StatIcons';

interface InventoryProps {
  items: InventoryItem[];
}

const Inventory: React.FC<InventoryProps> = ({ items }) => {
  return (
    <div className="bg-gray-800 p-4 rounded-lg border border-gray-700 shadow-lg">
      <h2 className="text-xl font-bold text-center text-indigo-400 mb-4 flex items-center justify-center gap-2">
        <CollectionIcon /> インベントリ
      </h2>
      <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
        {items.length === 0 ? (
          <p className="text-center text-gray-500 italic">持ち物はありません。</p>
        ) : (
          items.map((item) => (
            <div key={item.id} className="bg-gray-900/50 p-3 rounded-md border border-gray-700">
              <div className="flex justify-between items-start">
                <h3 className="font-semibold text-indigo-300">{item.name}</h3>
                <div className="flex items-center gap-2">
                  {item.details && (
                    <span className="text-xs bg-gray-700 text-gray-300 px-2 py-0.5 rounded-full">{item.details}</span>
                  )}
                  {item.quantity > 1 && (
                     <span className="text-sm font-bold text-gray-400">x{item.quantity}</span>
                  )}
                </div>
              </div>
              <p className="text-sm text-gray-400 mt-1">{item.description}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Inventory;