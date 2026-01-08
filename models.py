from sqlalchemy import Column, Integer, String, ForeignKey
from sqlalchemy.orm import relationship
from database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True)
    full_name = Column(String(255), nullable=True)
    hashed_password = Column(String(255))
    encryption_key = Column(String(255))


    secrets = relationship("Secret", back_populates="owner")

class Secret(Base):
    __tablename__ = "secrets"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), index=True)
    username = Column(String(255))
    password = Column(String(1024))
    owner_id = Column(Integer, ForeignKey("users.id"))

    owner = relationship("User", back_populates="secrets")
