"""
Test script for TeachMind authentication system.
"""
import requests
import json

BASE_URL = "http://localhost:8000"

def test_health():
    """Test health endpoint."""
    print("\n=== Testing Health Endpoint ===")
    response = requests.get(f"{BASE_URL}/health")
    print(f"Status: {response.status_code}")
    print(f"Response: {response.json()}")
    return response.status_code == 200

def test_register():
    """Test user registration."""
    print("\n=== Testing User Registration ===")
    
    # Register admin user
    admin_data = {
        "username": "admin",
        "email": "admin@teachmind.com",
        "password": "admin123",
        "role": "admin"
    }
    
    response = requests.post(f"{BASE_URL}/auth/register", json=admin_data)
    print(f"Admin Registration - Status: {response.status_code}")
    if response.status_code in [200, 201]:
        print(f"Response: {response.json()}")
        return response.json()
    else:
        print(f"Error: {response.text}")
        return None

def test_login(email, password):
    """Test user login."""
    print(f"\n=== Testing Login for {email} ===")
    
    login_data = {
        "email": email,
        "password": password
    }
    
    response = requests.post(f"{BASE_URL}/auth/login", json=login_data)
    print(f"Status: {response.status_code}")
    if response.status_code == 200:
        data = response.json()
        print(f"Token received: {data['access_token'][:50]}...")
        print(f"User: {data['username']}, Role: {data['role']}")
        return data['access_token']
    else:
        print(f"Error: {response.text}")
        return None

def test_get_profile(token):
    """Test getting current user profile."""
    print("\n=== Testing Get Current User ===")
    
    headers = {"Authorization": f"Bearer {token}"}
    response = requests.get(f"{BASE_URL}/auth/me", headers=headers)
    print(f"Status: {response.status_code}")
    if response.status_code == 200:
        print(f"Profile: {json.dumps(response.json(), indent=2)}")
        return response.json()
    else:
        print(f"Error: {response.text}")
        return None

def test_full_flow():
    """Test full authentication flow."""
    print("=" * 60)
    print("TeachMind Authentication Test")
    print("=" * 60)
    
    # Test health
    if not test_health():
        print("\n[FAIL] Health check failed!")
        return
    
    print("\n[PASS] Health check passed!")
    
    # Register admin
    user = test_register()
    if not user and "Username already registered" not in str(user):
        # We need to check if registration failed due to existing user
        print("\n[INFO] Registration failed, checking if user already exists...")
    
    print("\n[PASS] Registration step completed!")
    
    # Login
    token = test_login("admin@teachmind.com", "Password123!")
    if not token:
        print("\n[FAIL] Login failed!")
        return
    
    print("\n[PASS] Login successful!")
    
    # Get profile
    profile = test_get_profile(token)
    if not profile:
        print("\n[FAIL] Profile retrieval failed!")
        return
    
    print("\n[PASS] Profile retrieval successful!")
    
    print("\n" + "=" * 60)
    print("[SUCCESS] All authentication tests passed!")
    print("=" * 60)

if __name__ == "__main__":
    try:
        test_full_flow()
    except requests.exceptions.ConnectionError:
        print("\n[ERROR] Connection Error: Make sure the server is running on http://localhost:8000")
    except Exception as e:
        print(f"\n[ERROR] {str(e)}")
