from datetime import datetime

from sqlalchemy import Boolean, DateTime, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from .database import Base


class Restaurant(Base):
    __tablename__ = "restaurants"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String(120), unique=True)
    category: Mapped[str] = mapped_column(String(50), index=True)
    rating: Mapped[float] = mapped_column(Float, default=0)
    reviews: Mapped[str] = mapped_column(String(30), default="0")
    time: Mapped[str] = mapped_column(String(30))
    fee: Mapped[str] = mapped_column(String(50))
    delivery: Mapped[int] = mapped_column(Integer, default=0)
    image: Mapped[str] = mapped_column(Text)
    accent: Mapped[str] = mapped_column(String(20), default="#edc98f")
    badge: Mapped[str | None] = mapped_column(String(50), nullable=True)
    is_open: Mapped[bool] = mapped_column(Boolean, default=True)

    dishes: Mapped[list["Dish"]] = relationship(back_populates="restaurant", cascade="all, delete-orphan")


class Dish(Base):
    __tablename__ = "dishes"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    restaurant_id: Mapped[int] = mapped_column(ForeignKey("restaurants.id"))
    name: Mapped[str] = mapped_column(String(150))
    category: Mapped[str] = mapped_column(String(50))
    description: Mapped[str] = mapped_column(String(255), default="")
    price: Mapped[int] = mapped_column(Integer)
    image: Mapped[str] = mapped_column(Text)

    restaurant: Mapped[Restaurant] = relationship(back_populates="dishes")


class Order(Base):
    __tablename__ = "orders"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    number: Mapped[str] = mapped_column(String(30), unique=True)
    customer_name: Mapped[str] = mapped_column(String(120), default="Користувач")
    address: Mapped[str] = mapped_column(String(255), default="Буськ, вул. Львівська 5")
    status: Mapped[str] = mapped_column(String(30), default="accepted")
    subtotal: Mapped[int] = mapped_column(Integer)
    delivery_fee: Mapped[int] = mapped_column(Integer)
    total: Mapped[int] = mapped_column(Integer)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    items: Mapped[list["OrderItem"]] = relationship(back_populates="order", cascade="all, delete-orphan")


class OrderItem(Base):
    __tablename__ = "order_items"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    order_id: Mapped[int] = mapped_column(ForeignKey("orders.id"))
    dish_id: Mapped[int] = mapped_column(Integer)
    name: Mapped[str] = mapped_column(String(150))
    price: Mapped[int] = mapped_column(Integer)
    quantity: Mapped[int] = mapped_column(Integer)

    order: Mapped[Order] = relationship(back_populates="items")
