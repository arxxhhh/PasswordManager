from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List
import models, schemas, database, auth

import encryption

router = APIRouter(
    prefix="/secrets",
    tags=["secrets"]
)

@router.post("/", response_model=schemas.Secret)
def create_secret(secret: schemas.SecretCreate, db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    # Encrypt the password using user's specific key
    encrypted_password = encryption.encrypt_password(secret.password, current_user.encryption_key)
    db_secret = models.Secret(**secret.dict(exclude={'password'}), password=encrypted_password, owner_id=current_user.id)
    db.add(db_secret)
    db.commit()
    db.refresh(db_secret)
    # Return the decrypted value (or keep it encrypted in response? user usually wants to see it)
    # Let's return the original (known) value for the response object
    db_secret.password = secret.password 
    return db_secret

@router.get("/", response_model=List[schemas.Secret])
def read_secrets(skip: int = 0, limit: int = 100, db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    secrets = db.query(models.Secret).filter(models.Secret.owner_id == current_user.id).order_by(models.Secret.id).offset(skip).limit(limit).all()
    # Decrypt passwords for display using user's specific key
    for secret in secrets:
        try:
            secret.password = encryption.decrypt_password(secret.password, current_user.encryption_key)
        except:
            secret.password = "[Encrypted/Invalid]"
    return secrets

@router.post("/{secret_id}/update", response_model=schemas.Secret)
def update_secret(secret_id: int, secret: schemas.SecretCreate, db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    db_secret = db.query(models.Secret).filter(models.Secret.id == secret_id, models.Secret.owner_id == current_user.id).first()
    if not db_secret:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Secret not found")
    
    # Encrypt the new password
    encrypted_password = encryption.encrypt_password(secret.password, current_user.encryption_key)
    
    db_secret.title = secret.title
    db_secret.username = secret.username
    db_secret.password = encrypted_password
    
    db.commit()
    db.refresh(db_secret)
    
    # Return with decrypted password
    db_secret.password = secret.password
    return db_secret

@router.post("/{secret_id}/delete")
def delete_secret(secret_id: int, db: Session = Depends(database.get_db), current_user: models.User = Depends(auth.get_current_user)):
    db_secret = db.query(models.Secret).filter(models.Secret.id == secret_id, models.Secret.owner_id == current_user.id).first()
    if not db_secret:
        from fastapi import HTTPException
        raise HTTPException(status_code=404, detail="Secret not found")
    
    db.delete(db_secret)
    db.commit()
    return {"message": "Secret deleted successfully"}
