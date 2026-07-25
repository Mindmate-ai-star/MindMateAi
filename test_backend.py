import requests

# Test root
r = requests.get("http://localhost:8000/")
print("Root:", r.status_code, r.text[:100])

# Test login
r2 = requests.post("http://localhost:8000/api/auth/login", json={"username_or_email": "test", "password": "test"})
print("Login:", r2.status_code, r2.text[:200])
