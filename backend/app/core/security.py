"""Password hashing (Argon2id), JWT tokens, and login rate limiting."""

from collections import defaultdict, deque
from datetime import datetime, timedelta, timezone
from threading import Lock
from typing import Deque, Dict, Optional

from argon2 import PasswordHasher
from argon2.exceptions import VerifyMismatchError, VerificationError, InvalidHashError
import jwt

from app.core.config import settings

_password_hasher = PasswordHasher()


def hash_password(password: str) -> str:
    """Hash a plaintext password using Argon2id."""
    return _password_hasher.hash(password)


def verify_password(plain_password: str, password_hash: str) -> bool:
    """Verify a plaintext password against an Argon2id hash."""
    try:
        return _password_hasher.verify(password_hash, plain_password)
    except (VerifyMismatchError, VerificationError, InvalidHashError):
        return False


def create_access_token(
    farmer_id: int, expires_delta: Optional[timedelta] = None
) -> str:
    """Create a signed HS256 JWT access token for an authenticated farmer."""
    now = datetime.now(timezone.utc)
    expire = now + (
        expires_delta or timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    )
    payload = {
        "sub": str(farmer_id),
        "type": "access",
        "iat": int(now.timestamp()),
        "exp": int(expire.timestamp()),
    }
    return jwt.encode(payload, settings.SECRET_KEY, algorithm=settings.JWT_ALGORITHM)


def decode_access_token(token: str) -> Optional[int]:
    """Decode and validate an access token, returning farmer_id or None."""
    try:
        payload = jwt.decode(
            token,
            settings.SECRET_KEY,
            algorithms=[settings.JWT_ALGORITHM],
            options={"require": ["sub", "exp", "type"]},
        )
        if payload.get("type") != "access":
            return None
        sub = payload.get("sub")
        return int(sub) if sub is not None else None
    except (jwt.PyJWTError, ValueError, TypeError):
        return None


class LoginRateLimiter:
    """Thread-safe sliding-window rate limiter for login attempts."""

    def __init__(self) -> None:
        self._attempts: Dict[str, Deque[float]] = defaultdict(deque)
        self._lock = Lock()

    def _prune(self, key: str, now_ts: float) -> None:
        window = settings.LOGIN_RATE_LIMIT_WINDOW_SECONDS
        dq = self._attempts[key]
        while dq and now_ts - dq[0] > window:
            dq.popleft()

    def is_limited(self, key: str) -> bool:
        now_ts = datetime.now(timezone.utc).timestamp()
        with self._lock:
            self._prune(key, now_ts)
            return len(self._attempts[key]) >= settings.LOGIN_RATE_LIMIT_MAX_ATTEMPTS

    def record_failure(self, key: str) -> None:
        now_ts = datetime.now(timezone.utc).timestamp()
        with self._lock:
            self._prune(key, now_ts)
            self._attempts[key].append(now_ts)

    def reset(self, key: str) -> None:
        with self._lock:
            self._attempts.pop(key, None)


login_rate_limiter = LoginRateLimiter()
