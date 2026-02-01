from pydantic import BaseModel


class GoogleAuth(BaseModel):
    google_token: str
    name: str
    email: str


class Token(BaseModel):
    access_token: str
    token_type: str
    username: str


class TokenData(BaseModel):
    username: str = None