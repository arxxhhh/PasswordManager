from pydantic import BaseModel, validator
from typing import List, Optional

class SecretBase(BaseModel):
    title: str
    username: str
    password: str

class SecretCreate(SecretBase):
    pass

class Secret(SecretBase):
    id: int
    owner_id: int

    class Config:
        from_attributes = True

class UserBase(BaseModel):
    email: str
    full_name: Optional[str] = None

class UserCreate(UserBase):
    full_name: str
    password: str

    @validator('email')
    def validate_email(cls, v):
        import re
        if not re.match(r"^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$", v):
            raise ValueError('Invalid email format')
        return v

    @validator('password')
    def validate_password(cls, v):
        import re
        # Strong password regex: 8 chars, 1 upper, 1 lower, 1 digit, 1 special
        if not re.match(r"^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$", v):
            raise ValueError('Password must be at least 8 characters long, contain one uppercase, one lowercase, one digit and one special character')
        return v

class User(UserBase):
    id: int
    full_name: Optional[str] = None
    secrets: List[Secret] = []

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: Optional[str] = None
