#!/usr/bin/env python3
"""
Demo script to test the Personal Learning Assistant API
"""

import requests
import json
import time
from pathlib import Path

# Configuration
API_BASE_URL = "http://localhost:8000"
SESSION_ID = "demo-session-123"

def test_health():
    """Test if the API is running"""
    try:
        response = requests.get(f"{API_BASE_URL}/health")
        if response.status_code == 200:
            print("✅ API is healthy!")
            print(f"Response: {response.json()}")
            return True
        else:
            print(f"❌ API health check failed: {response.status_code}")
            return False
    except requests.exceptions.ConnectionError:
        print("❌ Cannot connect to API. Make sure the backend is running on port 8000")
        return False

def test_upload(pdf_path=None):
    """Test file upload"""
    if not pdf_path:
        print("⚠️  No PDF file provided for upload test")
        return False
    
    if not Path(pdf_path).exists():
        print(f"❌ PDF file not found: {pdf_path}")
        return False
    
    try:
        with open(pdf_path, 'rb') as f:
            files = {'files': f}
            data = {'session_id': SESSION_ID}
            
            print(f"📤 Uploading {pdf_path}...")
            response = requests.post(f"{API_BASE_URL}/upload", files=files, data=data)
            
            if response.status_code == 200:
                result = response.json()
                print(f"✅ Upload successful!")
                print(f"Message: {result.get('message')}")
                print(f"Files processed: {result.get('files_processed')}")
                return True
            else:
                print(f"❌ Upload failed: {response.status_code}")
                print(f"Error: {response.text}")
                return False
                
    except Exception as e:
        print(f"❌ Upload error: {e}")
        return False

def test_chat(message="What is this document about?"):
    """Test chat functionality"""
    try:
        payload = {
            "session_id": SESSION_ID,
            "input": message,
            "language": "English"
        }
        
        print(f"💬 Sending message: {message}")
        response = requests.post(f"{API_BASE_URL}/chat", json=payload)
        
        if response.status_code == 200:
            result = response.json()
            print(f"✅ Chat successful!")
            print(f"Response: {result.get('answer')}")
            return True
        else:
            print(f"❌ Chat failed: {response.status_code}")
            print(f"Error: {response.text}")
            return False
            
    except Exception as e:
        print(f"❌ Chat error: {e}")
        return False

def test_session_info():
    """Test session info retrieval"""
    try:
        response = requests.get(f"{API_BASE_URL}/session/{SESSION_ID}")
        
        if response.status_code == 200:
            result = response.json()
            print(f"✅ Session info retrieved!")
            print(f"Session exists: {result.get('exists')}")
            print(f"Message count: {result.get('message_count')}")
            return True
        else:
            print(f"❌ Session info failed: {response.status_code}")
            return False
            
    except Exception as e:
        print(f"❌ Session info error: {e}")
        return False

def main():
    """Run all tests"""
    print("🚀 Starting Personal Learning Assistant API Demo")
    print("=" * 50)
    
    # Test 1: Health check
    print("\n1. Testing API Health...")
    if not test_health():
        print("❌ Cannot proceed without healthy API")
        return
    
    # Test 2: Session info (should not exist initially)
    print("\n2. Testing Session Info...")
    test_session_info()
    
    # Test 3: Upload (optional - requires PDF file)
    print("\n3. Testing File Upload...")
    # You can specify a PDF file path here for testing
    # test_upload("path/to/your/test.pdf")
    print("⚠️  Skipping upload test (no PDF file specified)")
    
    # Test 4: Chat (will fail without uploaded documents)
    print("\n4. Testing Chat...")
    test_chat("Hello, can you help me understand this document?")
    
    print("\n" + "=" * 50)
    print("🎉 Demo completed!")
    print("\nTo test with actual PDFs:")
    print("1. Start the backend: cd backend && python main.py")
    print("2. Upload PDFs through the web interface at http://localhost:5173")
    print("3. Or modify this script to include a PDF file path")

if __name__ == "__main__":
    main()
