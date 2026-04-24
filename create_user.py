
import requests

def create_and_login():
    try:
        # 1. Signup
        signup_resp = requests.post("http://localhost:8000/auth/signup", json={
            "username": "tester123",
            "password": "password123",
            "email": "test@f1.com"
        })
        print("Signup:", signup_resp.status_code, signup_resp.text)
        
        # 2. Login
        login_resp = requests.post("http://localhost:8000/auth/token", data={
            "username": "tester123",
            "password": "password123"
        })
        print("Login:", login_resp.status_code, login_resp.text)
        
        if login_resp.status_code == 200:
            token = login_resp.json().get("access_token")
            print("TOKEN:", token)
    except Exception as e:
        print("Error:", e)

if __name__ == "__main__":
    create_and_login()
