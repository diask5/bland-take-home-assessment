import json
import firebase_admin
from firebase_admin import credentials, firestore
from datetime import datetime

# Initialize Firebase Admin SDK
# You need to download your service account key from Firebase Console
# and either set the path below or set GOOGLE_APPLICATION_CREDENTIALS env variable
cred = credentials.ApplicationDefault()
firebase_admin.initialize_app(cred)

db = firestore.client()

# Load the mock data
with open('../mockData/highway-article.json', 'r') as f:
    workflow_data = json.load(f)

# Upload workflow document (without sections)
workflow_ref = db.collection('workflows').document(workflow_data['id'])
workflow_doc = {
    'id': workflow_data['id'],
    'name': workflow_data['name'],
    'description': workflow_data['description'],
    'status': workflow_data['status'],
    'createdAt': datetime.fromisoformat(workflow_data['createdAt'].replace('Z', '+00:00')),
    'updatedAt': datetime.fromisoformat(workflow_data['updatedAt'].replace('Z', '+00:00')),
    'completedAt': datetime.fromisoformat(workflow_data['completedAt'].replace('Z', '+00:00')) if workflow_data.get('completedAt') else None,
    'metadata': workflow_data['metadata']
}

# Set the workflow document
workflow_ref.set(workflow_doc)
print(f"✅ Uploaded workflow: {workflow_data['id']}")

# Upload sections as subcollection
sections_ref = workflow_ref.collection('sections')
for section_id, section_data in workflow_data['sections'].items():
    section_doc = {
        'id': section_data['id'],
        'title': section_data['title'],
        'content': section_data['content'],
        'order': section_data['order'],
        'isRequired': section_data['isRequired'],
        'createdAt': datetime.fromisoformat(section_data['createdAt'].replace('Z', '+00:00')),
        'updatedAt': datetime.fromisoformat(section_data['updatedAt'].replace('Z', '+00:00'))
    }
    
    sections_ref.document(section_id).set(section_doc)
    print(f"  ✅ Uploaded section: {section_id}")

print(f"\n🎉 Successfully uploaded workflow with {len(workflow_data['sections'])} sections!")
print(f"Workflow path: workflows/{workflow_data['id']}")
print(f"Sections path: workflows/{workflow_data['id']}/sections")