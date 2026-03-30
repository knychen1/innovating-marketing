import requests
import sys
import base64
import io
from datetime import datetime
from PIL import Image

class BirthdayAppAPITester:
    def __init__(self, base_url="https://refined-birthday.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.tests_run = 0
        self.tests_passed = 0
        self.uploaded_photo_id = None

    def run_test(self, name, method, endpoint, expected_status, data=None, files=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        headers = {}
        if not files:  # Only set JSON content type if not uploading files
            headers['Content-Type'] = 'application/json'

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers)
            elif method == 'POST':
                if files:
                    response = requests.post(url, files=files, data=data)
                else:
                    response = requests.post(url, json=data, headers=headers)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    return success, response.json()
                except:
                    return success, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_detail = response.json()
                    print(f"   Error details: {error_detail}")
                except:
                    print(f"   Response text: {response.text}")

            return success, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def create_test_image(self):
        """Create a test image for upload"""
        # Create a simple test image
        img = Image.new('RGB', (100, 100), color='red')
        img_buffer = io.BytesIO()
        img.save(img_buffer, format='JPEG')
        img_buffer.seek(0)
        return img_buffer

    def test_root_endpoint(self):
        """Test the root API endpoint"""
        success, response = self.run_test(
            "Root Endpoint",
            "GET",
            "",
            200
        )
        return success and response.get('message') == 'Hello World'

    def test_status_endpoints(self):
        """Test status check endpoints"""
        # Test creating a status check
        success, response = self.run_test(
            "Create Status Check",
            "POST",
            "status",
            200,
            data={"client_name": "test_client"}
        )
        
        if not success:
            return False
            
        # Test getting status checks
        success, response = self.run_test(
            "Get Status Checks",
            "GET",
            "status",
            200
        )
        
        return success and isinstance(response, list)

    def test_memory_upload(self):
        """Test memory photo upload"""
        test_image = self.create_test_image()
        
        files = {
            'file': ('test_photo.jpg', test_image, 'image/jpeg')
        }
        data = {
            'uploaded_by': 'Test User'
        }
        
        success, response = self.run_test(
            "Upload Memory Photo",
            "POST",
            "memories/upload",
            200,
            data=data,
            files=files
        )
        
        if success and 'id' in response:
            self.uploaded_photo_id = response['id']
            print(f"   Uploaded photo ID: {self.uploaded_photo_id}")
            return True
        return False

    def test_memory_fetch(self):
        """Test fetching memory photos"""
        success, response = self.run_test(
            "Fetch Memory Photos",
            "GET",
            "memories",
            200
        )
        
        if success:
            print(f"   Found {len(response)} photos")
            if len(response) > 0:
                photo = response[0]
                required_fields = ['id', 'filename', 'content_type', 'data', 'uploaded_by', 'uploaded_at']
                has_all_fields = all(field in photo for field in required_fields)
                if has_all_fields:
                    print("   ✅ Photo has all required fields")
                    # Verify base64 data is valid
                    try:
                        base64.b64decode(photo['data'])
                        print("   ✅ Base64 data is valid")
                    except:
                        print("   ❌ Invalid base64 data")
                        return False
                else:
                    print(f"   ❌ Missing fields: {[f for f in required_fields if f not in photo]}")
                    return False
            return True
        return False

    def test_memory_delete(self):
        """Test deleting a memory photo"""
        if not self.uploaded_photo_id:
            print("   ⚠️  No photo ID available for deletion test")
            return True  # Skip this test if no photo was uploaded
            
        success, response = self.run_test(
            "Delete Memory Photo",
            "DELETE",
            f"memories/{self.uploaded_photo_id}",
            200
        )
        
        return success

    def test_invalid_file_upload(self):
        """Test uploading invalid file type"""
        # Create a text file instead of image
        text_content = io.BytesIO(b"This is not an image")
        
        files = {
            'file': ('test.txt', text_content, 'text/plain')
        }
        data = {
            'uploaded_by': 'Test User'
        }
        
        success, response = self.run_test(
            "Upload Invalid File Type",
            "POST",
            "memories/upload",
            400,  # Should return 400 for invalid file type
            data=data,
            files=files
        )
        
        return success

def main():
    print("🎉 Starting Marco's 40th Birthday App API Tests")
    print("=" * 60)
    
    tester = BirthdayAppAPITester()
    
    # Test sequence
    tests = [
        ("Root Endpoint", tester.test_root_endpoint),
        ("Status Endpoints", tester.test_status_endpoints),
        ("Memory Photo Upload", tester.test_memory_upload),
        ("Memory Photo Fetch", tester.test_memory_fetch),
        ("Invalid File Upload", tester.test_invalid_file_upload),
        ("Memory Photo Delete", tester.test_memory_delete),
    ]
    
    failed_tests = []
    
    for test_name, test_func in tests:
        print(f"\n📋 Running {test_name} test...")
        try:
            if not test_func():
                failed_tests.append(test_name)
                print(f"❌ {test_name} test failed")
            else:
                print(f"✅ {test_name} test passed")
        except Exception as e:
            failed_tests.append(test_name)
            print(f"❌ {test_name} test failed with exception: {str(e)}")
    
    # Print final results
    print("\n" + "=" * 60)
    print(f"📊 Test Results: {tester.tests_passed}/{tester.tests_run} individual API calls passed")
    print(f"🎯 Test Suites: {len(tests) - len(failed_tests)}/{len(tests)} test suites passed")
    
    if failed_tests:
        print(f"\n❌ Failed test suites: {', '.join(failed_tests)}")
        return 1
    else:
        print("\n🎉 All tests passed! The birthday app API is working correctly.")
        return 0

if __name__ == "__main__":
    sys.exit(main())