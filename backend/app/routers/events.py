from datetime import datetime

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.auth import get_current_user
from app.database import get_db
from app.models import (
    Event,
    Organizer,
    Reservation,
    ReservationItem,
    Status,
    TicketCategory,
    User,
    Venue,
)

router = APIRouter(prefix="/events", tags=["Events"])


@router.get("/stats")
def get_event_stats(db: Session = Depends(get_db)):
    published_events = (
        db.query(func.count(Event.id))
        .join(Status, Event.status_id == Status.id)
        .filter(Status.status_name == "PUBLIE")
        .scalar()
    )
    venues = db.query(func.count(Venue.id)).scalar()
    participants = (
        db.query(func.coalesce(func.sum(ReservationItem.quantity), 0))
        .join(Reservation, ReservationItem.reservation_id == Reservation.id)
        .join(Status, Reservation.status_id == Status.id)
        .filter(Status.status_name == "CONFIRMEE")
        .scalar()
    )

    return {
        "participants": participants,
        "events": published_events,
        "venues": venues,
    }


class VenueIn(BaseModel):
    name: str = "Zénith de Lille"
    map_link: str | None = None
    image: str | None = None


class CategoryIn(BaseModel):
    cat_name: str = "Fosse"
    price: float = 25.0
    total_capacity: int = 100


class EventIn(BaseModel):
    title: str = "Concert EventLille"
    date: datetime = datetime(2026, 12, 20, 20, 0)
    image: str | None = None
    status_name: str = "PUBLIE"
    venue: VenueIn | None = None
    categories: list[CategoryIn]

"""
    Get the list of available events
"""
@router.get("")
def list_events(db: Session = Depends(get_db)):
    publie = db.query(Status).filter(Status.status_name == "PUBLIE").first()
    events = db.query(Event).filter(Event.status_id == publie.id).all()
    return [
        {
            "id": e.id,
            "title": e.title,
            "date": e.date,
            "image": e.image,
            "status": e.status.status_name,
            "organizer_id": e.organizer_id,
            "venue": (
                {"id": e.venue.id, "name": e.venue.name, "map_link": e.venue.map_link, "image": e.venue.image}
                if e.venue else None
            ),
            "categories": [
                {
                    "id": c.id,
                    "cat_name": c.cat_name,
                    "price": c.price,
                    "total_capacity": c.total_capacity,
                    "available_quantity": c.available_quantity,
                }
                for c in e.categories
            ],
        }
        for e in events
    ]

"""
    Create an event
"""
@router.post("", status_code=201)
def create_event(
    data: EventIn,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if user.role.role_name not in ("ORGANISATEUR", "ADMINISTRATEUR"):
        raise HTTPException(status_code=403, detail="Réservé aux organisateurs ou administrateurs")

    status = db.query(Status).filter(Status.status_name == data.status_name).first()
    if not status:
        raise HTTPException(status_code=400, detail="Statut inconnu")

    organizer = db.query(Organizer).filter(Organizer.user_id == user.id).first()
    if not organizer:
        organizer = Organizer(name=user.mail, user_id=user.id)
        db.add(organizer)
        db.flush()

    venue_id = None
    if data.venue:
        venue = Venue(name=data.venue.name, map_link=data.venue.map_link, image=data.venue.image)
        db.add(venue)
        db.flush()
        venue_id = venue.id

    event = Event(
        title=data.title,
        date=data.date,
        image=data.image,
        status_id=status.id,
        organizer_id=organizer.id,
        venue_id=venue_id,
    )
    for c in data.categories:
        event.categories.append(
            TicketCategory(
                cat_name=c.cat_name,
                price=c.price,
                total_capacity=c.total_capacity,
                available_quantity=c.total_capacity,
            )
        )
    db.add(event)
    db.commit()
    db.refresh(event)
    return {
        "id": event.id,
        "title": event.title,
        "status": status.status_name,
        "venue_id": event.venue_id,
        "categories": [{"id": c.id, "cat_name": c.cat_name} for c in event.categories],
    }
