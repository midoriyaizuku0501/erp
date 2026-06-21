from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.core.database import Base, engine
from app.core.paths import resource_path
from app.routers import items, purchases, sales, dashboard, reports, capital

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Grains & Spices Trading ERP")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(items.router)
app.include_router(purchases.router)
app.include_router(sales.router)
app.include_router(dashboard.router)
app.include_router(reports.router)
app.include_router(capital.router)


@app.get("/api/health")
def health():
    return {"status": "ok"}


static_dir = resource_path("static")
if static_dir.is_dir():
    app.mount("/", StaticFiles(directory=str(static_dir), html=True), name="static")
