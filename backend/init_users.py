import sys
import asyncio
from sqlalchemy.orm import Session
from config.database import SessionLocal, engine, Base
from db.models import User, UserRole, StudentProfile, TeacherProfile
from auth.service import get_password_hash

def create_users():
    db = SessionLocal()
    try:
        # Define users to create
        users_to_create = [
            {
                "username": "admin",
                "email": "admin@teachmind.com",
                "password": "Password123!",
                "role": UserRole.ADMIN
            },
            {
                "username": "teacher",
                "email": "teacher@teachmind.com",
                "password": "Password123!",
                "role": UserRole.TEACHER,
                "specialization": "Computer Science"
            },
            {
                "username": "student",
                "email": "student@teachmind.com",
                "password": "Password123!",
                "role": UserRole.STUDENT,
                "grade": "Sophomore"
            },
            {
                "username": "pending_teacher",
                "email": "pending_teacher@teachmind.com",
                "password": "Password123!",
                "role": UserRole.TEACHER,
                "specialization": "Mathematics",
                "is_approved": False
            },
            {
                "username": "pending_student",
                "email": "pending_student@teachmind.com",
                "password": "Password123!",
                "role": UserRole.STUDENT,
                "grade": "Freshman",
                "is_approved": False
            }
        ]

        print("Checking/Creating users and profiles...")
        for user_data in users_to_create:
            existing_user = db.query(User).filter(
                (User.email == user_data["email"]) | (User.username == user_data["username"])
            ).first()

            if not existing_user:
                new_user = User(
                    username=user_data["username"],
                    email=user_data["email"],
                    hashed_password=get_password_hash(user_data["password"]),
                    role=user_data["role"],
                    is_active=True,
                    is_approved=user_data.get("is_approved", True)
                )
                db.add(new_user)
                db.flush() # Get user ID
                
                # Create profile based on role
                if user_data["role"] == UserRole.TEACHER:
                    profile = TeacherProfile(
                        user_id=new_user.id,
                        subject_specialization=user_data["specialization"],
                        years_experience=5,
                        bio="Experienced educator in AI and Software Engineering."
                    )
                    db.add(profile)
                elif user_data["role"] == UserRole.STUDENT:
                    profile = StudentProfile(
                        user_id=new_user.id,
                        grade_level=user_data["grade"],
                        learning_style="Visual",
                        weak_areas='["Linear Algebra", "Calculus"]'
                    )
                    db.add(profile)
                
                try:
                    db.commit()
                    print(f"[SUCCESS] Created user and profile: {user_data['username']} ({user_data['role'].value})")
                except Exception as e:
                    db.rollback()
                    print(f"[ERROR] Failed to create {user_data['username']}: {e}")
            else:
                print(f"[INFO] User already exists: {user_data['username']}")
                # Ensure profiles exist for existing users too
                if user_data["role"] == UserRole.TEACHER and not existing_user.teacher_profile:
                    profile = TeacherProfile(
                        user_id=existing_user.id,
                        subject_specialization=user_data["specialization"]
                    )
                    db.add(profile)
                    db.commit()
                elif user_data["role"] == UserRole.STUDENT and not existing_user.student_profile:
                    profile = StudentProfile(
                        user_id=existing_user.id,
                        grade_level=user_data["grade"]
                    )
                    db.add(profile)
                    db.commit()

    except Exception as e:
        print(f"[ERROR] Error during initialization: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    # Ensure tables exist
    Base.metadata.create_all(bind=engine)
    create_users()
