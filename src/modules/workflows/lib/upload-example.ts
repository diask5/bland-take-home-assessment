import { db } from '../../firebase/config';
import { uploadWorkflowFromJSON } from './upload-to-firestore';
import highwayArticle from '../mockData/highway-article.json';

// Example usage
async function uploadMockData() {
    try {
        console.log('Starting upload of mock workflow data...');
        
        // Upload the highway article
        await uploadWorkflowFromJSON(db, highwayArticle, 'workflows');
        
        console.log('✅ Mock data uploaded successfully!');
        console.log(`Workflow ID: ${highwayArticle.id}`);
        console.log(`Sections uploaded: ${Object.keys(highwayArticle.sections).length}`);
    } catch (error) {
        console.error('❌ Failed to upload mock data:', error);
        throw error;
    }
}

// Export for use in other files
export { uploadMockData };

// Run if called directly
if (require.main === module) {
    uploadMockData()
        .then(() => process.exit(0))
        .catch(() => process.exit(1));
}