import json
import pika
import os
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.auth import get_current_user
from app.database import get_db
from app.models import (
    Entity,
    Operation,
    Payment,
    Reservation,
    ReservationItem,
    StateHistory,
    Status,
    TicketCategory,
    User,
)

router = APIRouter(prefix="/reservations", tags=["Reservations"])


class ReservationIn(BaseModel):
    ticket_category_id: int
    quantity: int = 2


class PaymentIn(BaseModel):
    status_name: str = "SUCCES"  # SUCCES, REFUSE ou INDISPONIBLE
    operation_name: str = "EN COURS"  # AUTHORISEE, EN COURS ou REMBOURSEMENT
    idempotency_key: str | None = None


def get_status(db: Session, name: str) -> Status:
    st = db.query(Status).filter(Status.status_name == name).first()
    if not st:
        raise HTTPException(status_code=400, detail=f"Statut inconnu : {name}")
    return st

"""
    Create a new reservation
"""
@router.post("", status_code=201)
def create_reservation(
    data: ReservationIn,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    cat = db.get(TicketCategory, data.ticket_category_id)
    if not cat:
        raise HTTPException(status_code=404, detail="Catégorie introuvable")
    if cat.available_quantity < data.quantity:
        raise HTTPException(status_code=409, detail="Stock insuffisant")

    st_attente = get_status(db, "EN_ATTENTE")
    entity_res = db.query(Entity).filter(Entity.entity_name == "RESERVATION").first()

    cat.available_quantity -= data.quantity
    res = Reservation(
        user_id=user.id,
        status_id=st_attente.id,
        expires_at=datetime.now(timezone.utc) + timedelta(minutes=8),
    )
    res.items.append(ReservationItem(ticket_category_id=cat.id, quantity=data.quantity))
    db.add(res)
    db.flush()

    db.add(
        StateHistory(
            correlation_id=res.id,
            previous_state=None,
            new_state="EN_ATTENTE",
            reason="Création réservation",
            entity_id=entity_res.id,
        )
    )
    db.commit()
    db.refresh(res)
    return {
        "id": res.id,
        "status": st_attente.status_name,
        "expires_at": res.expires_at,
        "quantity": data.quantity,
        "remaining_stock": cat.available_quantity,
    }

"""
    Simulate status modification of a reservation 
"""
@router.post("/{reservation_id}/pay")
def pay_reservation(
    reservation_id: int,
    data: PaymentIn,
    user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    res = db.get(Reservation, reservation_id)
    if not res or res.user_id != user.id:
        raise HTTPException(status_code=404, detail="Réservation introuvable")

    st_payment = get_status(db, data.status_name)
    op = db.query(Operation).filter(Operation.operation_name == data.operation_name).first()
    if not op:
        raise HTTPException(status_code=400, detail=f"Opération inconnue : {data.operation_name}")

    amount = sum(item.ticket_category.price * item.quantity for item in res.items)
    payment = Payment(
        reservation_id=res.id,
        operation_id=op.id,
        status_id=st_payment.id,
        amount=amount,
        idempotency_key=data.idempotency_key,
    )
    db.add(payment)

    if data.status_name == "SUCCES":
        prev = res.status.status_name
        st_confirmee = get_status(db, "CONFIRMEE")
        entity_res = db.query(Entity).filter(Entity.entity_name == "RESERVATION").first()
        res.status_id = st_confirmee.id
        db.add(
            StateHistory(
                correlation_id=res.id,
                previous_state=prev,
                new_state="CONFIRMEE",
                reason="Paiement accepté",
                entity_id=entity_res.id,
            )
        )
    db.commit()
    if data.status_name in ("SUCCES", "REFUSE"):
        try:
            url = os.getenv("RABBITMQ_URL", "amqp://guest:guest@rabbitmq:5672/")
            conn = pika.BlockingConnection(pika.URLParameters(url))
            ch = conn.channel()
            ch.queue_declare(queue="notifications", durable=True)
            ch.basic_publish(exchange='', routing_key="notifications", body=json.dumps({
                "reservation_id": res.id,
                "mail": user.mail,
                "status": data.status_name,
                "time": datetime.now(timezone.utc).isoformat(),
            }), properties=pika.BasicProperties(delivery_mode=2))
            conn.close()
        except Exception as exc:
            print("Erreur envoi RabbitMQ :", exc, flush=True)
    db.refresh(res)
    return {
        "payment_status": st_payment.status_name,
        "operation": op.operation_name,
        "amount": payment.amount,
        "reservation_status": res.status.status_name,
    }

"""
    Check a reservation status using the id
"""
@router.get("/me")
def my_reservations(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    rows = db.query(Reservation).filter(Reservation.user_id == user.id).all()
    return [
        {
            "id": r.id,
            "date": r.date,
            "status": r.status.status_name,
            "expires_at": r.expires_at,
            "items": [
                {"ticket_category_id": i.ticket_category_id, "quantity": i.quantity}
                for i in r.items
            ],
        }
        for r in rows
    ]
