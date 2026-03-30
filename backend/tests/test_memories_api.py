"""
Backend API tests for Marco's 40th Birthday - Memory Gallery Feature
Tests: GET /api/memories, POST /api/memories/upload, DELETE /api/memories/{id}
"""
import pytest
import requests
import os
import io

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', '').rstrip('/')
ADMIN_PASSWORD = "marco40"

class TestMemoriesAPI:
    """Memory Gallery API endpoint tests"""
    
    # Test GET /api/memories - returns list with proper fields
    def test_get_memories_returns_200(self):
        """GET /api/memories should return 200 with list of photos"""
        response = requests.get(f"{BASE_URL}/api/memories")
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        
        data = response.json()
        assert isinstance(data, list), "Response should be a list"
        print(f"✓ GET /api/memories returns 200 with {len(data)} photos")
    
    def test_get_memories_has_required_fields(self):
        """GET /api/memories should return photos with all required fields"""
        response = requests.get(f"{BASE_URL}/api/memories")
        assert response.status_code == 200
        
        data = response.json()
        if len(data) > 0:
            photo = data[0]
            required_fields = ['id', 'filename', 'content_type', 'data', 'description', 'uploaded_by', 'uploaded_at']
            for field in required_fields:
                assert field in photo, f"Missing required field: {field}"
            print(f"✓ Photo has all required fields: {required_fields}")
        else:
            print("⚠ No photos in gallery to verify fields")
    
    # Test POST /api/memories/upload - with description
    def test_upload_photo_with_description(self):
        """POST /api/memories/upload should accept file + description form data"""
        # Create a simple test image (1x1 pixel PNG)
        test_image = io.BytesIO(
            b'\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR\x00\x00\x00\x01\x00\x00\x00\x01'
            b'\x08\x02\x00\x00\x00\x90wS\xde\x00\x00\x00\x0cIDATx\x9cc\xf8\x0f'
            b'\x00\x00\x01\x01\x00\x05\x18\xd8N\x00\x00\x00\x00IEND\xaeB`\x82'
        )
        
        files = {'file': ('test_upload.png', test_image, 'image/png')}
        form_data = {
            'uploaded_by': 'TestUser',
            'description': 'Test description for photo'
        }
        
        response = requests.post(
            f"{BASE_URL}/api/memories/upload",
            files=files,
            data=form_data
        )
        
        assert response.status_code == 200, f"Expected 200, got {response.status_code}: {response.text}"
        
        data = response.json()
        assert 'id' in data, "Response should contain 'id'"
        assert 'filename' in data, "Response should contain 'filename'"
        assert data['filename'] == 'test_upload.png', f"Filename mismatch: {data['filename']}"
        
        # Store the ID for cleanup
        self.__class__.uploaded_photo_id = data['id']
        print(f"✓ POST /api/memories/upload succeeded with id: {data['id']}")
        return data['id']
    
    def test_uploaded_photo_has_description(self):
        """Verify uploaded photo has description in GET response"""
        # First upload a photo with description
        test_image = io.BytesIO(
            b'\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR\x00\x00\x00\x01\x00\x00\x00\x01'
            b'\x08\x02\x00\x00\x00\x90wS\xde\x00\x00\x00\x0cIDATx\x9cc\xf8\x0f'
            b'\x00\x00\x01\x01\x00\x05\x18\xd8N\x00\x00\x00\x00IEND\xaeB`\x82'
        )
        
        test_description = "Unique test description 12345"
        files = {'file': ('test_desc_verify.png', test_image, 'image/png')}
        form_data = {
            'uploaded_by': 'DescTestUser',
            'description': test_description
        }
        
        upload_response = requests.post(
            f"{BASE_URL}/api/memories/upload",
            files=files,
            data=form_data
        )
        assert upload_response.status_code == 200
        uploaded_id = upload_response.json()['id']
        
        # Now fetch all photos and find our uploaded one
        get_response = requests.get(f"{BASE_URL}/api/memories")
        assert get_response.status_code == 200
        
        photos = get_response.json()
        uploaded_photo = next((p for p in photos if p['id'] == uploaded_id), None)
        
        assert uploaded_photo is not None, f"Uploaded photo with id {uploaded_id} not found"
        assert uploaded_photo['description'] == test_description, \
            f"Description mismatch: expected '{test_description}', got '{uploaded_photo['description']}'"
        assert uploaded_photo['uploaded_by'] == 'DescTestUser', \
            f"uploaded_by mismatch: expected 'DescTestUser', got '{uploaded_photo['uploaded_by']}'"
        
        # Cleanup
        requests.delete(f"{BASE_URL}/api/memories/{uploaded_id}?password={ADMIN_PASSWORD}")
        print(f"✓ Uploaded photo has correct description and uploaded_by fields")
    
    def test_upload_without_description(self):
        """POST /api/memories/upload should work without description (defaults to empty)"""
        test_image = io.BytesIO(
            b'\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR\x00\x00\x00\x01\x00\x00\x00\x01'
            b'\x08\x02\x00\x00\x00\x90wS\xde\x00\x00\x00\x0cIDATx\x9cc\xf8\x0f'
            b'\x00\x00\x01\x01\x00\x05\x18\xd8N\x00\x00\x00\x00IEND\xaeB`\x82'
        )
        
        files = {'file': ('test_no_desc.png', test_image, 'image/png')}
        # No description or uploaded_by in form data
        
        response = requests.post(
            f"{BASE_URL}/api/memories/upload",
            files=files
        )
        
        assert response.status_code == 200, f"Expected 200, got {response.status_code}"
        uploaded_id = response.json()['id']
        
        # Verify defaults
        get_response = requests.get(f"{BASE_URL}/api/memories")
        photos = get_response.json()
        uploaded_photo = next((p for p in photos if p['id'] == uploaded_id), None)
        
        assert uploaded_photo is not None
        assert uploaded_photo['description'] == "", f"Default description should be empty, got '{uploaded_photo['description']}'"
        assert uploaded_photo['uploaded_by'] == "Guest", f"Default uploaded_by should be 'Guest', got '{uploaded_photo['uploaded_by']}'"
        
        # Cleanup
        requests.delete(f"{BASE_URL}/api/memories/{uploaded_id}?password={ADMIN_PASSWORD}")
        print(f"✓ Upload without description uses correct defaults")
    
    # Test DELETE /api/memories/{id} - with correct password
    def test_delete_photo_with_correct_password(self):
        """DELETE /api/memories/{id}?password=marco40 should delete photo"""
        # First upload a photo to delete
        test_image = io.BytesIO(
            b'\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR\x00\x00\x00\x01\x00\x00\x00\x01'
            b'\x08\x02\x00\x00\x00\x90wS\xde\x00\x00\x00\x0cIDATx\x9cc\xf8\x0f'
            b'\x00\x00\x01\x01\x00\x05\x18\xd8N\x00\x00\x00\x00IEND\xaeB`\x82'
        )
        
        files = {'file': ('test_delete.png', test_image, 'image/png')}
        upload_response = requests.post(f"{BASE_URL}/api/memories/upload", files=files)
        assert upload_response.status_code == 200
        photo_id = upload_response.json()['id']
        
        # Delete with correct password
        delete_response = requests.delete(f"{BASE_URL}/api/memories/{photo_id}?password={ADMIN_PASSWORD}")
        assert delete_response.status_code == 200, f"Expected 200, got {delete_response.status_code}"
        
        # Verify deletion
        get_response = requests.get(f"{BASE_URL}/api/memories")
        photos = get_response.json()
        deleted_photo = next((p for p in photos if p['id'] == photo_id), None)
        assert deleted_photo is None, "Photo should be deleted"
        
        print(f"✓ DELETE /api/memories/{photo_id}?password=marco40 succeeded")
    
    def test_delete_photo_with_wrong_password(self):
        """DELETE /api/memories/{id} with wrong password should return 403"""
        # First upload a photo
        test_image = io.BytesIO(
            b'\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR\x00\x00\x00\x01\x00\x00\x00\x01'
            b'\x08\x02\x00\x00\x00\x90wS\xde\x00\x00\x00\x0cIDATx\x9cc\xf8\x0f'
            b'\x00\x00\x01\x01\x00\x05\x18\xd8N\x00\x00\x00\x00IEND\xaeB`\x82'
        )
        
        files = {'file': ('test_wrong_pass.png', test_image, 'image/png')}
        upload_response = requests.post(f"{BASE_URL}/api/memories/upload", files=files)
        photo_id = upload_response.json()['id']
        
        # Try delete with wrong password
        delete_response = requests.delete(f"{BASE_URL}/api/memories/{photo_id}?password=wrongpassword")
        assert delete_response.status_code == 403, f"Expected 403, got {delete_response.status_code}"
        
        # Cleanup with correct password
        requests.delete(f"{BASE_URL}/api/memories/{photo_id}?password={ADMIN_PASSWORD}")
        print(f"✓ DELETE with wrong password returns 403")
    
    def test_delete_nonexistent_photo(self):
        """DELETE /api/memories/{id} for non-existent photo should return 404"""
        fake_id = "nonexistent-photo-id-12345"
        response = requests.delete(f"{BASE_URL}/api/memories/{fake_id}?password={ADMIN_PASSWORD}")
        assert response.status_code == 404, f"Expected 404, got {response.status_code}"
        print(f"✓ DELETE non-existent photo returns 404")
    
    # Test file type validation
    def test_upload_invalid_file_type(self):
        """POST /api/memories/upload should reject invalid file types"""
        test_file = io.BytesIO(b'This is a text file content')
        files = {'file': ('test.txt', test_file, 'text/plain')}
        
        response = requests.post(f"{BASE_URL}/api/memories/upload", files=files)
        assert response.status_code == 400, f"Expected 400, got {response.status_code}"
        print(f"✓ Upload rejects invalid file type (text/plain)")


class TestHealthEndpoints:
    """Basic health check tests"""
    
    def test_root_endpoint(self):
        """GET /api/ should return 200"""
        response = requests.get(f"{BASE_URL}/api/")
        assert response.status_code == 200
        print(f"✓ GET /api/ returns 200")


if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
