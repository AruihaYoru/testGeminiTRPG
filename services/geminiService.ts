import { GoogleGenAI, Type } from "@google/genai";
import type { GameState } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY 環境変数が設定されていません");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const responseSchema = {
    type: Type.OBJECT,
    properties: {
        narrative: {
            type: Type.ARRAY,
            description: "物語のナラティブ。スタイリングのためにセグメントに分割されています。キャラクターが見たり、聞いたり、感じたりすることを説明する、豊かで描写的なテキストを提供してください。",
            items: {
                type: Type.OBJECT,
                properties: {
                    text: { type: Type.STRING },
                    style: {
                        type: Type.OBJECT,
                        properties: {
                            color: { type: Type.STRING, description: "有効なTailwind CSSの色クラス（例: 'text-red-500', 'text-yellow-300'）。キャラクター名、重要なアイテム、感情を伝えるために使用します。" },
                            fontWeight: { type: Type.STRING, description: "有効なTailwind CSSのフォントウェイトクラス（例: 'font-bold'）。" },
                            italic: { type: Type.BOOLEAN, description: "イタリック体のテキストにする場合はtrueに設定します。思考や強調によく使われます。" }
                        },
                    },
                },
                required: ['text'],
            },
        },
        playerSheet: {
            type: Type.OBJECT,
            description: "プレイヤーのキャラクターシート。ダメージを受けたり回復したりした場合にHPを更新します。イベントに基づいてステータス効果を追加または削除します。",
            properties: {
                name: { type: Type.STRING },
                hp: { type: Type.INTEGER },
                maxHp: { type: Type.INTEGER },
                stats: {
                    type: Type.OBJECT,
                    properties: {
                        strength: { type: Type.INTEGER },
                        dexterity: { type: Type.INTEGER },
                        constitution: { type: Type.INTEGER },
                        intelligence: { type: Type.INTEGER },
                        wisdom: { type: Type.INTEGER },
                        charisma: { type: Type.INTEGER },
                    },
                    required: ['strength', 'dexterity', 'constitution', 'intelligence', 'wisdom', 'charisma'],
                },
                statusEffects: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                },
                description: { type: Type.STRING, description: "キャラクターの見た目と現在の状態に関する、更新された簡単な説明。" },
                personality: { type: Type.STRING, description: "キャラクターの性格、話し方、口癖など。AIはこの情報に基づいてキャラクターのセリフを生成します。" }
            },
            required: ['name', 'hp', 'maxHp', 'stats', 'statusEffects', 'description', 'personality'],
        },
        inventory: {
            type: Type.ARRAY,
            description: "プレイヤーのインベントリ。物語に基づいてアイテムを追加、削除、または更新します。銃などのアイテムについては、「details」フィールドで弾薬を更新します。消耗品については、数量を減らします。",
            items: {
                type: Type.OBJECT,
                properties: {
                    id: { type: Type.STRING, description: "アイテムの一意の識別子。" },
                    name: { type: Type.STRING },
                    description: { type: Type.STRING },
                    quantity: { type: Type.INTEGER },
                    details: { type: Type.STRING, description: "弾薬数（例：「30/31」）や耐久性（「95%」）などの特別な詳細。" }
                },
                required: ['id', 'name', 'description', 'quantity'],
            },
        },
        diceRolls: {
            type: Type.ARRAY,
            description: "このターンに行われた全てのダイスロールの結果。プレイヤーのアクションがダイスロールを必要としない場合は、空の配列にしてください。",
            items: {
                type: Type.OBJECT,
                properties: {
                    dice: { type: Type.STRING, description: "振られたダイスの種類（例: '1d20', '2d6'）。" },
                    result: { type: Type.INTEGER, description: "ダイスロールの合計結果。" },
                    success: { type: Type.BOOLEAN, description: "判定が成功したかどうか（任意）。" },
                    description: { type: Type.STRING, description: "ダイスロールの目的（例: '攻撃判定', '隠密チェック'）。" }
                },
                required: ['dice', 'result']
            }
        }
    },
    required: ['narrative', 'playerSheet', 'inventory'],
};

const generateJsonPrompt = async (systemInstruction: string, userPrompt: string): Promise<GameState> => {
    try {
        const response = await ai.models.generateContent({
            // ユーザーの要求に応じて、応答性を重視したモデルに変更
            model: "gemini-flash-latest",
            contents: userPrompt,
            config: {
                systemInstruction: systemInstruction,
                responseMimeType: "application/json",
                responseSchema: responseSchema,
                temperature: 0.8,
            },
        });

        const jsonText = response.text.trim();
        const parsed = JSON.parse(jsonText);
        // Basic validation
        if (!parsed.narrative || !parsed.playerSheet || !parsed.inventory) {
            throw new Error("AIから無効なゲーム状態オブジェクトを受信しました。");
        }
        return parsed as GameState;
    } catch (error) {
        console.error("Gemini API呼び出しエラー:", error);
        throw new Error("AIゲームマスターから有効な応答を取得できませんでした。問題が発生している可能性があります。");
    }
};

export const generateInitialGameState = async (worldSetting: string, characterConcept: string): Promise<GameState> => {
    const systemInstruction = `あなたは世界最高のTRPGゲームマスターです。あなたの仕事は、ユーザーの入力に基づいて新しいゲームの初期状態をJSON形式で作成することです。
説得力のある開始シナリオ、完全なキャラクターシート（性格や口調を含む）、および開始時のインベントリを生成してください。
ナラティブは没入感のあるものにし、プレイヤーの最初の行動の舞台を設定してください。
すべてのテキストは日本語で生成し、JSONスキーマに厳密に従ってください。`;

    const userPrompt = `
        世界設定:
        ---
        ${worldSetting}
        ---

        キャラクターコンセプト:
        ${characterConcept === 'AUTO_GENERATE'
            ? 'この世界設定テキスト内に主要キャラクターに関する記述（名前、外見、背景など）があれば、それを最優先でプレイヤーキャラクターとして採用してください。該当する記述がない場合のみ、世界観に合ったユニークで魅力的なプレイヤーキャラクターを新たに創造してください。'
            : characterConcept
        }

        上記の指示に基づき、初期ゲーム状態をJSON形式で日本語で生成してください。
    `;
    return generateJsonPrompt(systemInstruction, userPrompt);
};

export const processPlayerAction = async (currentGameState: GameState, playerAction: string): Promise<GameState> => {
    // トークンを節約するために履歴を簡潔に保つ
    const recentNarrative = currentGameState.narrative.slice(-5).map(n => n.text).join(' ');

    const systemInstruction = `あなたは世界最高のTRPGゲームマスターです。
プレイヤーの行動に基づいて物語を続けてください。ゲームの状態（ナラティブ、プレイヤーシート、インベントリ）を適宜更新してください。
物語の一貫性を保ち、プレイヤーの過去の行動やキャラクターの性格(playerSheet.personality)を記憶し、それを応答に反映させてください。
特に、キャラクター自身のセリフは 'personality' に記述された口調や性格と完全に一致させてください。
プレイヤーの行動にダイスロールが必要な場合（例：攻撃、説得、知覚など）、適切なダイスを決定し、その結果をナラティブに描写し、'diceRolls' フィールドに記録してください。
創造的で、公平で、魅力的なゲームを進行してください。状況を生き生きと描写し、プレイヤーに複数の選択肢を自然に提示してください。
すべてのテキストは日本語で生成し、JSONスキーマに厳密に従ってください。`;

    const userPrompt = `
        現在のゲーム状態:
        ---
        ナラティブの要約: ${recentNarrative}
        プレイヤーシート: ${JSON.stringify(currentGameState.playerSheet)}
        インベントリ: ${JSON.stringify(currentGameState.inventory)}
        ---

        プレイヤーの行動: "${playerAction}"

        この行動の結果を反映した、更新されたJSONゲーム状態を日本語で生成してください。
    `;
    return generateJsonPrompt(systemInstruction, userPrompt);
};

export const generateActionSuggestions = async (currentGameState: GameState): Promise<string[]> => {
    const recentNarrative = currentGameState.narrative.slice(-3).map(n => n.text).join(' ');

    try {
        const response = await ai.models.generateContent({
            model: "gemini-flash-latest",
            contents: `現在の状況: "${recentNarrative}"\nキャラクター: ${currentGameState.playerSheet.name}(${currentGameState.playerSheet.description})\nこの状況でプレイヤーが次に取れそうな行動の選択肢を3つ、簡潔な日本語の動詞で終わるフレーズで提案してください。JSONの文字列配列形式（例: ["あたりを調査する", "扉に聞き耳を立てる", "アイテムを使う"]）で返してください。`,
            config: {
                temperature: 0.7,
                responseMimeType: "application/json",
            }
        });
        const jsonText = response.text.trim();
        const suggestions = JSON.parse(jsonText);
        if (Array.isArray(suggestions) && suggestions.every(s => typeof s === 'string')) {
            return suggestions;
        }
        return [];
    } catch (error) {
        console.error("アクション候補の生成エラー:", error);
        return [];
    }
};