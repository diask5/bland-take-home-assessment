import { config } from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Load environment variables
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
config({ path: path.resolve(__dirname, '../../../../.env.local') });

// Dynamic import to handle TypeScript and module loading
async function runUpload() {
    try {
        // Dynamically import the upload function
        const { uploadMockData } = await import('../lib/upload-example.js');
        
        console.log('🚀 Starting Firestore upload...');
        await uploadMockData();
        console.log('✅ Upload completed successfully!');
    } catch (error) {
        console.error('❌ Upload failed:', error);
        process.exit(1);
    }
}

runUpload();