from datetime import datetime, timezone

from sqlalchemy import (
    CheckConstraint,
    Column,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    String,
    UniqueConstraint,
)
from sqlalchemy.orm import relationship

from app.database import Base


def utcnow():
    return datetime.now(timezone.utc)


class Role(Base):
    __tablename__ = "roles"
    __table_args__ = (
        CheckConstraint("role_name IN ('CLIENT', 'ORGANISATEUR', 'ADMINISTRATEUR')"),
    )

    id = Column(Integer, primary_key=True)
    role_name = Column(String, unique=True, nullable=False)


class Status(Base):
    __tablename__ = "statuses"

    id = Column(Integer, primary_key=True)
    status_name = Column(String, unique=True, nullable=False)


class Operation(Base):
    __tablename__ = "operations"

    id = Column(Integer, primary_key=True)
    operation_name = Column(String, unique=True, nullable=False)


class Entity(Base):
    __tablename__ = "entities"

    id = Column(Integer, primary_key=True)
    entity_name = Column(String, unique=True, nullable=False)


class Venue(Base):
    __tablename__ = "venues"

    id = Column(Integer, primary_key=True)
    name = Column(String, nullable=False)
    map_link = Column(String, nullable=True)
    image = Column(String, nullable=True)


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True)
    lastname = Column(String, nullable=True)
    firstname = Column(String, nullable=True)
    mail = Column(String, unique=True, nullable=False)
    tel = Column(String, nullable=True)
    password_hash = Column(String, nullable=False)
    role_id = Column(Integer, ForeignKey("roles.id"), nullable=False)

    role = relationship("Role")


class Organizer(Base):
    __tablename__ = "organizers"

    id = Column(Integer, primary_key=True)
    name = Column(String, nullable=False)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)


class Event(Base):
    __tablename__ = "events"

    id = Column(Integer, primary_key=True)
    title = Column(String, nullable=False)
    date = Column(DateTime(timezone=True), nullable=False)
    image = Column(String, nullable=True)
    status_id = Column(Integer, ForeignKey("statuses.id"), nullable=False)
    organizer_id = Column(Integer, ForeignKey("organizers.id"), nullable=False)
    venue_id = Column(Integer, ForeignKey("venues.id"), nullable=True)

    status = relationship("Status")
    venue = relationship("Venue")
    categories = relationship("TicketCategory", back_populates="event")


class TicketCategory(Base):
    __tablename__ = "ticket_categories"
    __table_args__ = (
        CheckConstraint("available_quantity >= 0"),
        CheckConstraint("available_quantity <= total_capacity"),
    )

    id = Column(Integer, primary_key=True)
    cat_name = Column(String, nullable=False)
    price = Column(Float, nullable=False)
    total_capacity = Column(Integer, nullable=False)
    available_quantity = Column(Integer, nullable=False)
    event_id = Column(Integer, ForeignKey("events.id"), nullable=False)

    event = relationship("Event", back_populates="categories")


class Reservation(Base):
    __tablename__ = "reservations"

    id = Column(Integer, primary_key=True)
    date = Column(DateTime(timezone=True), default=utcnow, nullable=False)
    expires_at = Column(DateTime(timezone=True), nullable=False)
    reference_code = Column(String, unique=True, nullable=True)
    status_id = Column(Integer, ForeignKey("statuses.id"), nullable=False)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)

    status = relationship("Status")
    items = relationship("ReservationItem", back_populates="reservation")


class ReservationItem(Base):
    __tablename__ = "reservation_items"

    id = Column(Integer, primary_key=True)
    quantity = Column(Integer, nullable=False)
    reservation_id = Column(Integer, ForeignKey("reservations.id"), nullable=False)
    ticket_category_id = Column(Integer, ForeignKey("ticket_categories.id"), nullable=False)

    reservation = relationship("Reservation", back_populates="items")
    ticket_category = relationship("TicketCategory")


class Payment(Base):
    __tablename__ = "payments"
    __table_args__ = (
        UniqueConstraint("reservation_id", "operation_id", "idempotency_key"),
    )

    id = Column(Integer, primary_key=True)
    date = Column(DateTime(timezone=True), default=utcnow, nullable=False)
    idempotency_key = Column(String, nullable=True)
    amount = Column(Float, nullable=False)
    status_id = Column(Integer, ForeignKey("statuses.id"), nullable=False)
    reservation_id = Column(Integer, ForeignKey("reservations.id"), nullable=False)
    operation_id = Column(Integer, ForeignKey("operations.id"), nullable=False)

    status = relationship("Status")
    operation = relationship("Operation")


class StateHistory(Base):
    __tablename__ = "state_history"

    id = Column(Integer, primary_key=True)
    correlation_id = Column(String, nullable=True)
    previous_state = Column(String, nullable=True)
    new_state = Column(String, nullable=False)
    changed_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)
    reason = Column(String, nullable=True)
    entity_id = Column(Integer, nullable=False)
    entity_type_id = Column(Integer, ForeignKey("entities.id"), nullable=False)

    entity_type = relationship("Entity")

    entity_id = Column(Integer, nullable=False)
    entity_type_id = Column(Integer, ForeignKey("entities.id"), nullable=False)

    entity_type = relationship("Entity")