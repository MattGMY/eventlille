from fastapi import FastAPI

tags_metadata = [
    {
        "name": "Auth",
        "description": "Manage the authentification of users.",
    },
    {
        "name": "Events",
        "description": "Create or get the list of events.",
    },
    {
        "name": "Reservations",
        "description": "Create, check or simulate a payment for a reservation.",
    },
]

from app.database import Base, engine
from app.reference_tables import init_reference_tables
from app.routers import auth, events, reservations

Base.metadata.create_all(bind=engine)
init_reference_tables()

app = FastAPI(title="EventLille API", openapi_tags=tags_metadata)

app.include_router(auth.router)
app.include_router(events.router)
app.include_router(reservations.router)
