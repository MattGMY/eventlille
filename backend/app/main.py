from fastapi import FastAPI

app = FastAPI(title="EventLille API")
@app.get("/health")

def health():
    return {"status": "ok"}