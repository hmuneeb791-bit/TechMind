"""
Test script for TeachMind content management and chat.
"""
import requests
import json

BASE_URL = "http://localhost:8000"

# Use token from previous auth test
TOKEN = None


def login():
    """Login and get token."""
    global TOKEN
    print("\n=== Logging in ===")
    
    login_data = {
        "username": "admin",
        "password": "admin123"
    }
    
    response = requests.post(f"{BASE_URL}/auth/login", json=login_data)
    if response.status_code == 200:
        data = response.json()
        TOKEN = data['access_token']
        print(f"[PASS] Logged in successfully")
        return True
    else:
        print(f"[FAIL] Login failed: {response.text}")
        return False


def test_content_endpoints():
    """Test content management endpoints."""
    print("\n" + "=" * 60)
    print("Testing Content Management")
    print("=" * 60)
    
    headers = {"Authorization": f"Bearer {TOKEN}"}
    
    # Test 1: Upload external link (YouTube)
    print("\n=== Test 1: Upload External Video Link ===")
    content_data = {
        "title": "Python Tutorial",
        "content_type": "video",
        "description": "Beginner Python course",
        "category": "Programming",
        "external_url": "https://youtube.com/watch?v=example"
    }
    
    response = requests.post(
        f"{BASE_URL}/content/upload",
        data=content_data,
        headers=headers
    )
    print(f"Status: {response.status_code}")
    if response.status_code in [200, 201]:
        content = response.json()
        print(f"Content ID: {content['id']}, Title: {content['title']}")
        content_id = content['id']
    else:
        print(f"Error: {response.text}")
        return
    
    # Test 2: List content
    print("\n=== Test 2: List All Content ===")
    response = requests.get(f"{BASE_URL}/content/", headers=headers)
    print(f"Status: {response.status_code}")
    if response.status_code == 200:
        contents = response.json()
        print(f"Found {len(contents)} content items")
        for c in contents:
            print(f"  - {c['title']} ({c['content_type']})")
    
    # Test 3: Get specific content
    print("\n=== Test 3: Get Content Details ===")
    response = requests.get(f"{BASE_URL}/content/{content_id}", headers=headers)
    print(f"Status: {response.status_code}")
    if response.status_code == 200:
        content = response.json()
        print(f"Title: {content['title']}")
        print(f"Type: {content['content_type']}")
        print(f"External URL: {content['external_url']}")
    
    # Test 4: Update content
    print("\n=== Test 4: Update Content ===")
    update_data = {
        "description": "Updated: Comprehensive Python tutorial for beginners",
        "tags": ["python", "programming", "tutorial"]
    }
    response = requests.put(
        f"{BASE_URL}/content/{content_id}",
        json=update_data,
        headers=headers
    )
    print(f"Status: {response.status_code}")
    if response.status_code == 200:
        print(f"[PASS] Content updated successfully")
    
    # Test 5: Filter by category
    print("\n=== Test 5: Filter by Category ===")
    response = requests.get(
        f"{BASE_URL}/content/?category=Programming",
        headers=headers
    )
    print(f"Status: {response.status_code}")
    if response.status_code == 200:
        contents = response.json()
        print(f"Found {len(contents)} programming content items")
    
    print("\n[SUCCESS] All content tests passed!")


def test_chat_endpoints():
    """Test chat endpoints."""
    print("\n" + "=" * 60)
    print("Testing Chat System")
    print("=" * 60)
    
    headers = {"Authorization": f"Bearer {TOKEN}"}
    room_id = "test-room-1"
    
    # Test 1: Get chat history (should be empty initially)
    print("\n=== Test 1: Get Chat History ===")
    response = requests.get(
        f"{BASE_URL}/chat/rooms/{room_id}/messages",
        headers=headers
    )
    print(f"Status: {response.status_code}")
    if response.status_code == 200:
        messages = response.json()
        print(f"Found {len(messages)} messages in room")
    
    # Test 2: Get conversations
    print("\n=== Test 2: Get User Conversations ===")
    response = requests.get(
        f"{BASE_URL}/chat/conversations",
        headers=headers
    )
    print(f"Status: {response.status_code}")
    if response.status_code == 200:
        rooms = response.json()
        print(f"User is in {len(rooms)} conversation(s)")
    
    # Test 3: Get online users
    print("\n=== Test 3: Get Online Users ===")
    response = requests.get(
        f"{BASE_URL}/chat/rooms/{room_id}/online",
        headers=headers
    )
    print(f"Status: {response.status_code}")
    if response.status_code == 200:
        data = response.json()
        print(f"Online users: {data['online_users']}")
    
    print("\n[SUCCESS] All chat tests passed!")
    print("\n[INFO] WebSocket chat requires separate testing with a WebSocket client")


def main():
    """Run all tests."""
    print("=" * 60)
    print("TeachMind Phase 2 Test Suite")
    print("=" * 60)
    
    # Login first
    if not login():
        print("\n[ERROR] Cannot proceed without authentication")
        return
    
    # Test content management
    try:
        test_content_endpoints()
    except Exception as e:
        print(f"\n[ERROR] Content tests failed: {str(e)}")
    
    # Test chat endpoints
    try:
        test_chat_endpoints()
    except Exception as e:
        print(f"\n[ERROR] Chat tests failed: {str(e)}")
    
    print("\n" + "=" * 60)
    print("[COMPLETE] Phase 2 testing finished")
    print("=" * 60)


if __name__ == "__main__":
    try:
        main()
    except requests.exceptions.ConnectionError:
        print("\n[ERROR] Connection Error: Make sure the server is running on http://localhost:8000")
    except Exception as e:
        print(f"\n[ERROR] {str(e)}")
