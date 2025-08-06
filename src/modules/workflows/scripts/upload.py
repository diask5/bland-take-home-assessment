import json
import os
from dotenv import load_dotenv
import firebase_admin
from firebase_admin import credentials, firestore

# Load environment variables from .env.local
env_path = os.path.join(os.path.dirname(__file__), '../../../../.env.local')
load_dotenv(env_path)

# Initialize Firebase using environment variables
firebase_config = {
    "type": "service_account",
    "project_id": os.getenv('NEXT_PUBLIC_FIREBASE_PROJECT_ID'),
    "private_key_id": "fake-key-id",
    "private_key": "-----BEGIN PRIVATE KEY-----\nfake-key\n-----END PRIVATE KEY-----\n",
    "client_email": f"firebase-adminsdk@{os.getenv('NEXT_PUBLIC_FIREBASE_PROJECT_ID')}.iam.gserviceaccount.com",
    "client_id": "000000000000000000000",
    "auth_uri": "https://accounts.google.com/o/oauth2/auth",
    "token_uri": "https://oauth2.googleapis.com/token",
    "auth_provider_x509_cert_url": "https://www.googleapis.com/oauth2/v1/certs",
}

# For client SDK (not admin), we can use Firebase client library instead
import firebase_admin
from firebase_admin import firestore
import google.auth

# Use Application Default Credentials or service account
if not firebase_admin._apps:
    firebase_admin.initialize_app()

db = firestore.client()

# Load the mock data
json_path = os.path.join(os.path.dirname(__file__), '../mockData/highway-article.json')
with open(json_path, 'r') as f:
    data = json.load(f)

print(f"Uploading workflow: {data['name']}")

# Upload workflow document
workflow_ref = db.collection('workflows').document(data['id'])
workflow_doc = {k: v for k, v in data.items() if k != 'sections'}
workflow_ref.set(workflow_doc)

# Upload sections as subcollection
for section_id, section in data['sections'].items():
    db.collection('workflows').document(data['id']).collection('sections').document(section_id).set(section)
    print(f"✅ Uploaded section: {section_id}")

print(f"\nSuccessfully uploaded workflow with {len(data['sections'])} sections!")