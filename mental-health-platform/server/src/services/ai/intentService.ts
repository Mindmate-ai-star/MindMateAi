import { HfInference } from '@huggingface/inference';
import dotenv from 'dotenv';

dotenv.config();

const hf = new HfInference(process.env.HF_TOKEN);

/**
 * Basic categories of user intent
 */
const INTENT_CATEGORIES = [
  "seeking support for mental health",
  "casual conversation",
  "reporting a crisis or emergency",
  "discussing relationships",
  "complaining about work or study stress",
  "talking about physical health or sleep",
  "sharing a positive experience"
];

// Calculate cosine similarity between two vectors
const cosineSimilarity = (vecA: number[], vecB: number[]) => {
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
};

/**
 * Analyzes semantic intent using sentence-transformers/all-MiniLM-L6-v2
 */
export const analyzeIntent = async (text: string): Promise<string> => {
  try {
    const inputs = [text, ...INTENT_CATEGORIES];
    
    const output = await hf.featureExtraction({
      model: 'sentence-transformers/all-MiniLM-L6-v2',
      inputs: inputs,
    });
    
    let textEmbedding: number[];
    let categoryEmbeddings: number[][];
    
    // Handle the shape returned by the inference API (can be 2D or 3D depending on the pipeline)
    if (Array.isArray(output) && Array.isArray(output[0])) {
      if (typeof output[0][0] === 'number') {
        // 2D Array: [batch_size, embedding_dim]
        textEmbedding = output[0] as number[];
        categoryEmbeddings = output.slice(1) as number[][];
      } else if (Array.isArray(output[0][0]) && typeof output[0][0][0] === 'number') {
        // 3D Array: [batch_size, sequence_length, embedding_dim]
        // Use the first token (often CLS token) or mean pooling. We'll use the first token for simplicity.
        textEmbedding = output[0][0] as number[];
        categoryEmbeddings = INTENT_CATEGORIES.map((_, i) => (output as any)[i + 1][0]);
      } else {
        throw new Error("Unexpected output format from feature extraction.");
      }
    } else {
      throw new Error("Unexpected output format from feature extraction.");
    }

    let bestMatch = INTENT_CATEGORIES[1]; // default "casual conversation"
    let bestScore = -2;

    for (let i = 0; i < INTENT_CATEGORIES.length; i++) {
      const score = cosineSimilarity(textEmbedding, categoryEmbeddings[i]);
      if (score > bestScore) {
        bestScore = score;
        bestMatch = INTENT_CATEGORIES[i];
      }
    }

    return bestMatch;
  } catch (error) {
    console.error('Error in semantic intent analysis:', error);
    return "casual conversation";
  }
};
