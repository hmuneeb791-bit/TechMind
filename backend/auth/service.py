from datetime import datetime, timedelta
from typing import Optional
from jose import JWTError, jwt
from passlib.context import CryptContext
from sqlalchemy.orm import Session
from db.models import User, UserRole, Approval, ApprovalStatus
from config.settings import settings

# Password hashing context
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify a password against its hash."""
    return pwd_context.verify(plain_password, hashed_password)


def get_password_hash(password: str) -> str:
    """Hash a password."""
    return pwd_context.hash(password)


def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    """Create a JWT access token."""
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)
    return encoded_jwt


def authenticate_user(db: Session, email: str, password: str) -> Optional[User]:
    """Authenticate a user by email and password."""
    user = db.query(User).filter(User.email == email).first()
    if not user:
        return None
    if not verify_password(password, user.hashed_password):
        return None
    return user


def create_user(db: Session, username: str, email: str, password: str, role: UserRole) -> User:
    """Create a new user."""
    hashed_password = get_password_hash(password)
    
    # Auto-approve admin users, others need approval
    is_approved = (role == UserRole.ADMIN)
    
    user = User(
        username=username,
        email=email,
        hashed_password=hashed_password,
        role=role,
        is_approved=is_approved
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    
    # Create approval record if not auto-approved
    if not is_approved:
        approval = Approval(
            user_id=user.id,
            status=ApprovalStatus.PENDING
        )
        db.add(approval)
        db.commit()
    
    return user


def approve_user(db: Session, user_id: int, approver_id: int) -> bool:
    """Approve a user account."""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        return False
    
    approver = db.query(User).filter(User.id == approver_id).first()
    if not approver:
        return False
    
    # Role-based approval logic
    # Admin can approve teachers
    # Teachers can approve students
    if user.role == UserRole.TEACHER and approver.role != UserRole.ADMIN:
        return False
    if user.role == UserRole.STUDENT and approver.role not in [UserRole.ADMIN, UserRole.TEACHER]:
        return False
    
    # Update user approval status
    user.is_approved = True
    
    # Update approval record
    approval = db.query(Approval).filter(
        Approval.user_id == user_id,
        Approval.status == ApprovalStatus.PENDING
    ).first()
    
    if approval:
        approval.status = ApprovalStatus.APPROVED
        approval.approver_id = approver_id
        approval.updated_at = datetime.utcnow()
    
    db.commit()
    return True
