from jose import jwt
from datetime import datetime, timedelta


SECRET_KEY = "nutrimap-secret-key"

ALGORITHM = "HS256"


def create_access_token(data):

    payload = data.copy()

    expire = datetime.utcnow() + timedelta(hours=24)

    payload["exp"] = expire


    return jwt.encode(
        payload,
        SECRET_KEY,
        algorithm=ALGORITHM
    )