from app.database import SessionLocal
from app.models import Entity, Operation, Role, Status

ROLES = ("CLIENT", "ORGANISATEUR", "ADMINISTRATEUR")
STATUSES = (
    "BROUILLON",
    "PUBLIE",
    "ANNULE",
    "EN_ATTENTE",
    "CONFIRMEE",
    "EXPIREE",
    "A_VERIFIER",
    "SUCCES",
    "REFUSE",
    "INDISPONIBLE",
    "REMBOURSEMENT_A_TRAITER",
)
OPERATIONS = ("AUTORISATION", "CAPTURE", "REMBOURSEMENT")
ENTITIES = ("EVENT", "RESERVATION", "PAYMENT")


def init_reference_tables():
    with SessionLocal() as db:
        for name in ROLES:
            if not db.query(Role).filter(Role.role_name == name).first():
                db.add(Role(role_name=name))

        for name in STATUSES:
            if not db.query(Status).filter(Status.status_name == name).first():
                db.add(Status(status_name=name))

        for name in OPERATIONS:
            if not db.query(Operation).filter(Operation.operation_name == name).first():
                db.add(Operation(operation_name=name))

        for name in ENTITIES:
            if not db.query(Entity).filter(Entity.entity_name == name).first():
                db.add(Entity(entity_name=name))

        db.commit()
