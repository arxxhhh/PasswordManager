from cryptography.fernet import Fernet

def generate_key() -> str:
    """Generates a new Fernet key as a string"""
    return Fernet.generate_key().decode()

def encrypt_password(password: str, key_str: str) -> str:
    """Encrypts a string password with specific key"""
    cipher_suite = Fernet(key_str.encode())
    return cipher_suite.encrypt(password.encode()).decode()

def decrypt_password(token: str, key_str: str) -> str:
    """Decrypts a string ciphertext with specific key"""
    cipher_suite = Fernet(key_str.encode())
    return cipher_suite.decrypt(token.encode()).decode()
