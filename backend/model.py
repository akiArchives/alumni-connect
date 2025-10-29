from database import db, bcrypt
from sqlalchemy import Integer, String
from sqlalchemy.orm import Mapped, mapped_column

class Users(db.Model):
    id: Mapped[int] = mapped_column(primary_key=True)
    first_name: Mapped[str] = mapped_column(String(200), nullable=False)
    last_name: Mapped[str] = mapped_column(String(200), nullable=False)
    id_num: Mapped[str] = mapped_column(String(9), nullable=False)
    year_grad: Mapped[int] = mapped_column(nullable=False)
    email: Mapped[str] = mapped_column(String(200), unique=True, nullable=False)
    password: Mapped[str] = mapped_column(String(200), nullable=False)
    verified: Mapped[bool] = mapped_column(default=False)
    
    def check_password(self, password_attempt):
        return bcrypt.check_password_hash(self.password, password_attempt)    