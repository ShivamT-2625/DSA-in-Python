from typing_extensions import deprecated
from app.core.jwt_utility import decode_access_token,create_access_token
from app.model.model import User
from fastapi import FastAPI , APIRouter , HTTPException , Depends ,Request
from app.database.database import get_db
from authlib.integrations.starlette_client import OAuth
from app.core.jwt_utility import create_access_token,decode_access_token
from app.model.model import User
from fastapi.responses import RedirectResponse, JSONResponse
from fastapi import HTTPException
from fastapi.security import OAuth2PasswordBearer,OAuth2PasswordRequestForm
# from app.core.redis.redis import set_redis,get_redis,delete_redis,exists_redis
import os
from dotenv import load_dotenv
import jwt
from datetime import datetime , timedelta


load_dotenv(".env.local")
router = APIRouter()

SECURE_COOKIE = os.getenv("SECURE_COOKIE", "false").lower() == "true"
oauth = OAuth()

oauth.register(
    name="google",
    client_id=os.getenv("GOOGLE_CLIENT_ID"),
    client_secret=os.getenv("GOOGLE_CLIENT_SECRET"),
    server_metadata_url="https://accounts.google.com/.well-known/openid-configuration",
    client_kwargs={"scope": "openid email profile"}
)


@router.get("/auth/google")
async def google_login(request:Request):
    redirect_uri = os.getenv("GOOGLE_REDIRECT_URI")
    return await oauth.google.authorize_redirect(request, redirect_uri)

@router.get("/auth/google/callback")
async def google_callback(request:Request):
    token = await oauth.google.authorize_access_token(request)
    user_info = token.get("userinfo")
    print(user_info)
    existing = await User.find_one(User.email == user_info["email"])
    if existing:
        user = existing
    else:
        user = User(
            id = user_info["sub"],
            email = user_info["email"],
            name = user_info["name"],
            is_active = True,
            
        )
    access_token = await create_access_token(data={'sub':str(user.id),"email":user.email})
    frontend_url = os.getenv("FRONTEND_URL")
    response = RedirectResponse(url=f"/{frontend_url}/app")
    print("Setting access token cookie")
    response.set_cookie(
        key ="access token",
        value = access_token,
        httponly=True,
        secure=True,
        samesite="none",
        max_age = 60*60*24*7,
        
    )
    return response



async def get_current_user(request:Request):
    token = request.cookies.get("access token")

    if not token:
        raise HTTPException(
            status_code=401,
            detail="Not Authenticated"
        )
    payload = decode_access_token(token)

    if not payload:
        raise HTTPException(
            status_code=401,
            detail="Invalid token"
        )

    # user_id = payload["sub"]
    user = await User.get(payload["sub"])
    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )
    return user
        