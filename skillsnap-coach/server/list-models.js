import dotenv from 'dotenv';
dotenv.config();

import { GoogleGenerativeAI } from '@google/generative-ai';

const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  console.error('GEMINI_API_KEY not found in .env file');
  process.exit(1);
}

const genAI = new GoogleGenerativeAI(apiKey);

async function listModels() {
  try {
    console.log('Fetching available models...\n');
    
    // List all available models
    const models = await genAI.listModels();
    
    console.log('Available models:');
    console.log('=================\n');
    
    for (const model of models) {
      console.log(`Name: ${model.name}`);
      console.log(`Display Name: ${model.displayName}`);
      console.log(`Description: ${model.description}`);
      console.log(`Supported Methods: ${model.supportedGenerationMethods?.join(', ')}`);
      console.log('---');
    }
    
    // Filter models that support generateContent
    const contentModels = models.filter(m => 
      m.supportedGenerationMethods?.includes('generateContent')
    );
    
    console.log('\n\nModels supporting generateContent:');
    console.log('===================================\n');
    contentModels.forEach(m => {
      const modelId = m.name.replace('models/', '');
      console.log(`✓ ${modelId}`);
    });
    
  } catch (error) {
    console.error('Error listing models:', error);
  }
}

listModels();
