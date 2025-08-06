import { 
    collection, 
    doc, 
    setDoc, 
    writeBatch,
    Firestore 
} from 'firebase/firestore';
import { 
    WorkflowDeliverable, 
    WorkflowDeliverableSection 
} from '../types';

export async function uploadWorkflowToFirestore(
    db: Firestore,
    workflow: WorkflowDeliverable,
    collectionName: string = 'workflows'
): Promise<void> {
    try {
        // Create the main workflow document (without sections)
        const { sections, ...workflowData } = workflow;
        
        // Convert Date objects to ISO strings for Firestore
        const workflowDoc = {
            ...workflowData,
            createdAt: workflowData.createdAt.toISOString(),
            updatedAt: workflowData.updatedAt.toISOString(),
            completedAt: workflowData.completedAt?.toISOString() || null
        };
        
        // Set the main workflow document
        const workflowRef = doc(db, collectionName, workflow.id);
        await setDoc(workflowRef, workflowDoc);
        
        // Upload sections as subcollection using batch writes for efficiency
        const batch = writeBatch(db);
        
        // Convert Map to array of entries for iteration
        const sectionsArray = Array.from(sections.entries());
        
        for (const [sectionId, section] of sectionsArray) {
            const sectionRef = doc(db, collectionName, workflow.id, 'sections', sectionId);
            
            // Convert section dates to ISO strings
            const sectionDoc = {
                ...section,
                createdAt: section.createdAt.toISOString(),
                updatedAt: section.updatedAt.toISOString()
            };
            
            batch.set(sectionRef, sectionDoc);
        }
        
        // Commit all sections at once
        await batch.commit();
        
        console.log(`Successfully uploaded workflow ${workflow.id} with ${sectionsArray.length} sections`);
    } catch (error) {
        console.error('Error uploading workflow to Firestore:', error);
        throw error;
    }
}

// Utility to upload from JSON file
export async function uploadWorkflowFromJSON(
    db: Firestore,
    jsonData: any,
    collectionName: string = 'workflows'
): Promise<void> {
    try {
        // Convert JSON dates back to Date objects
        const workflow = {
            ...jsonData,
            createdAt: new Date(jsonData.createdAt),
            updatedAt: new Date(jsonData.updatedAt),
            completedAt: jsonData.completedAt ? new Date(jsonData.completedAt) : undefined,
            sections: new Map(Object.entries(jsonData.sections).map(([key, section]: [string, any]) => [
                key,
                {
                    ...section,
                    createdAt: new Date(section.createdAt),
                    updatedAt: new Date(section.updatedAt)
                }
            ]))
        };
        
        await uploadWorkflowToFirestore(db, workflow, collectionName);
    } catch (error) {
        console.error('Error parsing JSON for Firestore upload:', error);
        throw error;
    }
}

// Batch upload multiple workflows
export async function batchUploadWorkflows(
    db: Firestore,
    workflows: WorkflowDeliverable[],
    collectionName: string = 'workflows'
): Promise<void> {
    try {
        for (const workflow of workflows) {
            await uploadWorkflowToFirestore(db, workflow, collectionName);
        }
        console.log(`Successfully uploaded ${workflows.length} workflows`);
    } catch (error) {
        console.error('Error in batch upload:', error);
        throw error;
    }
}