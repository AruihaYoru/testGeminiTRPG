export interface TextStyle {
  color?: string;
  fontWeight?: 'font-normal' | 'font-medium' | 'font-semibold' | 'font-bold' | 'font-extrabold';
  italic?: boolean;
}

export interface StyledText {
  text: string;
  style?: TextStyle;
}

export interface PlayerStats {
  strength: number;
  dexterity: number;
  constitution: number;
  intelligence: number;
  wisdom: number;
  charisma: number;
}

export interface PlayerSheet {
  name: string;
  hp: number;
  maxHp: number;
  stats: PlayerStats;
  statusEffects: string[];
  description: string;
  personality: string; // キャラクターの性格や口調
}

export interface InventoryItem {
  id: string;
  name: string;
  description: string;
  quantity: number;
  details?: string; // For ammo, durability, etc.
}

export interface DiceRoll {
  dice: string; // e.g., "1d20", "2d6"
  result: number;
  success?: boolean;
  description?: string;
}

export interface GameState {
  narrative: StyledText[];
  playerSheet: PlayerSheet;
  inventory: InventoryItem[];
  diceRolls?: DiceRoll[]; // To display dice roll results for the current turn
  actionSuggestions?: string[]; // To display AI generated action suggestions
}