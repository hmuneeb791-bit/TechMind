from sqlalchemy import Column, Integer, String, Text, Float, Boolean, DateTime, ForeignKey, Enum as SQLEnum
from sqlalchemy.orm import relationship
from datetime import datetime
from config.database import Base
import enum


class UserRole(str, enum.Enum):
    """User role enumeration."""
    ADMIN = "admin"
    TEACHER = "teacher"
    STUDENT = "student"
    VISITOR = "visitor"


class ApprovalStatus(str, enum.Enum):
    """Approval status enumeration."""
    PENDING = "pending"
    APPROVED = "approved"
    REJECTED = "rejected"


class User(Base):
    """User table - base authentication and profile."""
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(50), unique=True, index=True, nullable=False)
    email = Column(String(100), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    role = Column(SQLEnum(UserRole), nullable=False, default=UserRole.VISITOR)
    is_active = Column(Boolean, default=True)
    is_approved = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    student_profile = relationship("StudentProfile", back_populates="user", uselist=False)
    teacher_profile = relationship("TeacherProfile", back_populates="user", uselist=False)
    messages_sent = relationship("Message", foreign_keys="Message.sender_id", back_populates="sender")
    quiz_results = relationship("QuizResult", back_populates="student")
    progress = relationship("Progress", back_populates="student")
    approvals_made = relationship("Approval", foreign_keys="Approval.approver_id", back_populates="approver")
    approvals_received = relationship("Approval", foreign_keys="Approval.user_id", back_populates="user")


class StudentProfile(Base):
    """Extended profile for students."""
    __tablename__ = "student_profiles"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True, nullable=False)
    grade_level = Column(String(20))
    learning_style = Column(String(50))
    weak_areas = Column(Text)  # JSON stored as text
    strengths = Column(Text)  # JSON stored as text
    total_score = Column(Float, default=0.0)
    completed_courses = Column(Integer, default=0)
    
    # Relationships
    user = relationship("User", back_populates="student_profile")


class TeacherProfile(Base):
    """Extended profile for teachers."""
    __tablename__ = "teacher_profiles"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True, nullable=False)
    subject_specialization = Column(String(100))
    years_experience = Column(Integer)
    bio = Column(Text)
    total_students = Column(Integer, default=0)
    
    # Relationships
    user = relationship("User", back_populates="teacher_profile")


class Content(Base):
    """Learning content and materials."""
    __tablename__ = "content"
    
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200), nullable=False, index=True)
    description = Column(Text)
    content_type = Column(String(50), nullable=False)  # pdf, video, image, audio, link
    file_path = Column(String(500))
    external_url = Column(String(500))
    category = Column(String(100), index=True)
    tags = Column(Text)  # JSON array as text
    uploaded_by = Column(Integer, ForeignKey("users.id"))
    access_level = Column(SQLEnum(UserRole), default=UserRole.STUDENT)
    is_active = Column(Boolean, default=True)
    download_count = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    progress = relationship("Progress", back_populates="content")


class Document(Base):
    """Documents for RAG system."""
    __tablename__ = "documents"
    
    id = Column(Integer, primary_key=True, index=True)
    content_id = Column(Integer, ForeignKey("content.id"), nullable=True)
    title = Column(String(200), nullable=False)
    text_content = Column(Text, nullable=False)
    meta_data = Column(Text)  # JSON stored as text (renamed from metadata)
    chunk_index = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    embeddings = relationship("Embedding", back_populates="document")


class Embedding(Base):
    """Vector embeddings for RAG."""
    __tablename__ = "embeddings"
    
    id = Column(Integer, primary_key=True, index=True)
    document_id = Column(Integer, ForeignKey("documents.id"), nullable=False)
    embedding_vector = Column(Text, nullable=False)  # Stored as JSON array
    embedding_model = Column(String(100), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    document = relationship("Document", back_populates="embeddings")


class Message(Base):
    """Chat messages."""
    __tablename__ = "messages"
    
    id = Column(Integer, primary_key=True, index=True)
    room_id = Column(String(100), nullable=False, index=True)
    sender_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    recipient_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    content = Column(Text, nullable=False)
    is_encrypted = Column(Boolean, default=False)
    is_group = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow, index=True)
    
    # Relationships
    sender = relationship("User", foreign_keys=[sender_id], back_populates="messages_sent")


class Quiz(Base):
    """Quizzes and assessments."""
    __tablename__ = "quizzes"
    
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200), nullable=False)
    description = Column(Text)
    category = Column(String(100), index=True)
    difficulty = Column(String(20))  # easy, medium, hard
    questions = Column(Text, nullable=False)  # JSON stored as text
    total_points = Column(Integer, default=100)
    time_limit = Column(Integer)  # minutes
    created_by = Column(Integer, ForeignKey("users.id"))
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    results = relationship("QuizResult", back_populates="quiz")


class QuizResult(Base):
    """Student quiz results."""
    __tablename__ = "quiz_results"
    
    id = Column(Integer, primary_key=True, index=True)
    quiz_id = Column(Integer, ForeignKey("quizzes.id"), nullable=False)
    student_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    score = Column(Float, nullable=False)
    answers = Column(Text, nullable=False)  # JSON stored as text
    time_taken = Column(Integer)  # seconds
    completed_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    quiz = relationship("Quiz", back_populates="results")
    student = relationship("User", back_populates="quiz_results")


class Progress(Base):
    """Student learning progress tracking."""
    __tablename__ = "progress"
    
    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    content_id = Column(Integer, ForeignKey("content.id"), nullable=False)
    completion_percentage = Column(Float, default=0.0)
    time_spent = Column(Integer, default=0)  # seconds
    last_accessed = Column(DateTime, default=datetime.utcnow)
    is_completed = Column(Boolean, default=False)
    
    # Relationships
    student = relationship("User", back_populates="progress")
    content = relationship("Content", back_populates="progress")


class AgentLog(Base):
    """Log of AI agent interactions."""
    __tablename__ = "agent_logs"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    agent_type = Column(String(50), nullable=False)
    query = Column(Text, nullable=False)
    response = Column(Text, nullable=False)
    context = Column(Text)  # JSON stored as text
    confidence_score = Column(Float)
    ai_provider = Column(String(20))  # ollama or openai
    created_at = Column(DateTime, default=datetime.utcnow, index=True)


class Approval(Base):
    """User approval workflow."""
    __tablename__ = "approvals"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    approver_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    status = Column(SQLEnum(ApprovalStatus), default=ApprovalStatus.PENDING)
    notes = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    # Relationships
    user = relationship("User", foreign_keys=[user_id], back_populates="approvals_received")
    approver = relationship("User", foreign_keys=[approver_id], back_populates="approvals_made")
