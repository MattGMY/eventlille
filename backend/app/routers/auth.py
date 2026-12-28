from typing import Literal

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.auth import create_token, get_current_user, hash_password, verify_password
from app.database import get_db
from app.models import Organizer, Role, User

router = APIRouter(prefix="/auth", tags=["Auth"])


class RegisterIn(BaseModel):
    mail: str
    password: str
    lastname: str | None = None
    firstname: str | None = None
    tel: str | None = None
    role_name: Literal["CLIENT", "ORGANISATEUR", "ADMINISTRATEUR"] = "CLIENT"


class LoginIn(BaseModel):
    mail: str
    password: str


"""
    Register a new user (CLIENT, ORGANISATEUR or ADMINISTRATEUR).
"""
@router.post("/register", status_code=201, summary="Create a user account")
def register(data: RegisterIn, db: Session = Depends(get_db)):
    if db.query(User).filter(User.mail == data.mail).first():
        raise HTTPException(status_code=400, detail="Email déjà utilisé")

    role = db.query(Role).filter(Role.role_name == data.role_name).first()
    user = User(
        lastname=data.lastname,
        firstname=data.firstname,
        mail=data.mail,
        tel=data.tel,
        password_hash=hash_password(data.password),
        role_id=role.id,
    )
    db.add(user)
    db.flush()

    if data.role_name == "ORGANISATEUR":
        org_name = f"{data.firstname or ''} {data.lastname or ''}".strip() or data.mail
        db.add(Organizer(name=org_name, user_id=user.id))

    db.commit()
    db.refresh(user)
    return {
        "id": user.id,
        "mail": user.mail,
        "firstname": user.firstname,
        "lastname": user.lastname,
        "role_name": role.role_name,
        "access_token": create_token(user),
        "token_type": "bearer",
    }


"""
    Log into an account using email and password
"""
@router.post("/login")
def login(data: LoginIn, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.mail == data.mail).first()
    if not user or not verify_password(data.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Identifiants invalides")

    return {
        "access_token": create_token(user),
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "mail": user.mail,
            "firstname": user.firstname,
            "lastname": user.lastname,
            "role_name": user.role.role_name,
        },
    }


@router.get("/me")
def current_account(user: User = Depends(get_current_user)):
    return {
        "id": user.id,
        "mail": user.mail,
        "firstname": user.firstname,
        "lastname": user.lastname,
        "role_name": user.role.role_name,
    }
