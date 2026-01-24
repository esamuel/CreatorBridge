import { GoogleGenerativeAI } from '@google/generative-ai';
import * as dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

async function listModels() {
    try {
        const models = await genAI.listModels();
        console.log('Available models:');
        for (const model of models) {
            console.log(`- ${model.name}`);
            console.log(`  Supported methods: ${model.supportedGenerationMethods?.join(', ')}`);
        }
    } catch (error) {
        console.error('Error listing models:', error);
    }
}

listModels();
