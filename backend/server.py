from dotenv import load_dotenv
load_dotenv()

import os
import io
import json
import secrets
from datetime import datetime, timezone, timedelta, date, time
from typing import Optional, List, Annotated
from contextlib import asynccontextmanager

import bcrypt
import jwt
import pandas as pd
from bson import ObjectId
from fastapi import FastAPI, APIRouter, HTTPException, Depends, Request, Response, UploadFile, File, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse, JSONResponse
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, BeforeValidator, EmailStr, Field, ConfigDict


# ---------------- Mongo & Config ----------------
MONGO_URL = os.environ["MONGO_URL"]
DB_NAME = os.environ["DB_NAME"]
JWT_SECRET = os.environ["JWT_SECRET"]
JWT_ALGORITHM = "HS256"
ADMIN_EMAIL = os.environ.get("ADMIN_EMAIL", "admin@altepeluqueros.es")
ADMIN_PASSWORD = os.environ.get("ADMIN_PASSWORD", "Alte2026!")

client = AsyncIOMotorClient(MONGO_URL)
db = client[DB_NAME]


# ---------------- ObjectId helper ----------------
def _to_str(v):
    if isinstance(v, ObjectId):
        return str(v)
    return v


PyObjectId = Annotated[str, BeforeValidator(_to_str)]


# ---------------- Auth helpers ----------------
def hash_password(password: str) -> str:
    salt = bcrypt.gensalt()
    return bcrypt.hashpw(password.encode("utf-8"), salt).decode("utf-8")


def verify_password(plain: str, hashed: str) -> bool:
    try:
        return bcrypt.checkpw(plain.encode("utf-8"), hashed.encode("utf-8"))
    except Exception:
        return False


def create_access_token(user_id: str, email: str) -> str:
    payload = {
        "sub": user_id,
        "email": email,
        "exp": datetime.now(timezone.utc) + timedelta(hours=12),
        "type": "access",
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)


def create_refresh_token(user_id: str) -> str:
    payload = {
        "sub": user_id,
        "exp": datetime.now(timezone.utc) + timedelta(days=7),
        "type": "refresh",
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)


async def get_current_user(request: Request) -> dict:
    token = request.cookies.get("access_token")
    if not token:
        auth_header = request.headers.get("Authorization", "")
        if auth_header.startswith("Bearer "):
            token = auth_header[7:]
    if not token:
        raise HTTPException(status_code=401, detail="No autenticado")
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        if payload.get("type") != "access":
            raise HTTPException(status_code=401, detail="Tipo de token inválido")
        user = await db.users.find_one({"_id": ObjectId(payload["sub"])})
        if not user:
            raise HTTPException(status_code=401, detail="Usuario no encontrado")
        user["_id"] = str(user["_id"])
        user.pop("password_hash", None)
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expirado")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Token inválido")


async def require_admin(current: dict = Depends(get_current_user)) -> dict:
    if current.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Permisos insuficientes")
    return current


# ---------------- Models ----------------
class LoginIn(BaseModel):
    email: EmailStr
    password: str


class ServiceIn(BaseModel):
    name: str
    description: Optional[str] = ""
    price: float
    duration_minutes: int = 60
    image_url: Optional[str] = ""
    category: Optional[str] = "General"
    active: bool = True


class StylistIn(BaseModel):
    name: str
    role: Optional[str] = "Estilista"
    bio: Optional[str] = ""
    image_url: Optional[str] = ""
    specialties: List[str] = []
    active: bool = True


class ProductIn(BaseModel):
    name: str
    brand: Optional[str] = ""
    description: Optional[str] = ""
    price: float
    stock: int = 0
    sku: Optional[str] = ""
    image_url: Optional[str] = ""
    low_stock_threshold: int = 5


class BookingIn(BaseModel):
    service_id: str
    stylist_id: str
    date: str  # YYYY-MM-DD
    time: str  # HH:MM
    customer_name: str
    customer_email: EmailStr
    customer_phone: str
    notes: Optional[str] = ""


class BookingStatusUpdate(BaseModel):
    status: str  # confirmed, cancelled, completed, pending


class VisitIn(BaseModel):
    path: str
    referrer: Optional[str] = ""
    user_agent: Optional[str] = ""


# ---------------- Utils ----------------
def doc_out(doc: dict) -> dict:
    if not doc:
        return doc
    doc = dict(doc)
    if "_id" in doc:
        doc["id"] = str(doc.pop("_id"))
    for k, v in list(doc.items()):
        if isinstance(v, datetime):
            doc[k] = v.isoformat()
        elif isinstance(v, ObjectId):
            doc[k] = str(v)
    return doc


def now_utc():
    return datetime.now(timezone.utc)


# Business hours (per weekday: 0=Mon ... 6=Sun)
BUSINESS_HOURS = {
    0: ("10:00", "20:00"),
    1: ("10:00", "20:00"),
    2: ("10:00", "20:00"),
    3: ("10:00", "20:00"),
    4: ("10:00", "20:00"),
    5: ("09:30", "14:30"),
    6: None,  # Domingo cerrado
}
SLOT_MINUTES = 30


def generate_slots(day: date, duration_min: int) -> List[str]:
    weekday = day.weekday()
    hours = BUSINESS_HOURS.get(weekday)
    if hours is None:
        return []
    start_h, start_m = map(int, hours[0].split(":"))
    end_h, end_m = map(int, hours[1].split(":"))
    start_dt = datetime.combine(day, time(start_h, start_m))
    end_dt = datetime.combine(day, time(end_h, end_m))
    slots = []
    cur = start_dt
    while cur + timedelta(minutes=duration_min) <= end_dt:
        slots.append(cur.strftime("%H:%M"))
        cur += timedelta(minutes=SLOT_MINUTES)
    return slots


# ---------------- App lifespan & seeding ----------------
@asynccontextmanager
async def lifespan(app: FastAPI):
    # Indexes
    await db.users.create_index("email", unique=True)
    await db.services.create_index("name")
    await db.stylists.create_index("name")
    await db.products.create_index("name")
    await db.bookings.create_index([("date", 1), ("time", 1)])
    await db.visits.create_index("created_at")
    await db.clients.create_index("email", unique=True)

    # Seed admin
    existing = await db.users.find_one({"email": ADMIN_EMAIL})
    if existing is None:
        await db.users.insert_one({
            "email": ADMIN_EMAIL,
            "password_hash": hash_password(ADMIN_PASSWORD),
            "name": "Admin ALTE",
            "role": "admin",
            "created_at": now_utc(),
        })
    elif not verify_password(ADMIN_PASSWORD, existing["password_hash"]):
        await db.users.update_one(
            {"email": ADMIN_EMAIL},
            {"$set": {"password_hash": hash_password(ADMIN_PASSWORD)}}
        )

    # Seed services
    if await db.services.count_documents({}) == 0:
        sample_services = [
            {"name": "Corte Caballero", "description": "Corte clásico o moderno con lavado y peinado.", "price": 22.0, "duration_minutes": 30, "category": "Corte", "image_url": "https://images.unsplash.com/photo-1599351431202-1e0f0137899a?w=800&q=80", "active": True},
            {"name": "Corte y Peinado Dama", "description": "Corte personalizado, lavado, tratamiento y peinado.", "price": 35.0, "duration_minutes": 60, "category": "Corte", "image_url": "https://images.unsplash.com/photo-1560066984-138dadb4c035?w=800&q=80", "active": True},
            {"name": "Color & Tinte Premium", "description": "Coloración completa con productos de alta gama.", "price": 65.0, "duration_minutes": 120, "category": "Color", "image_url": "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=800&q=80", "active": True},
            {"name": "Mechas Balayage", "description": "Técnica francesa de mechas naturales y luminosas.", "price": 95.0, "duration_minutes": 150, "category": "Color", "image_url": "https://images.unsplash.com/photo-1605497788044-5a32c7078486?w=800&q=80", "active": True},
            {"name": "Tratamiento Keratina", "description": "Alisado y nutrición profunda con keratina pura.", "price": 120.0, "duration_minutes": 180, "category": "Tratamiento", "image_url": "https://images.unsplash.com/photo-1519415943484-9fa1873496d4?w=800&q=80", "active": True},
            {"name": "Peinado de Eventos", "description": "Recogidos y peinados para bodas y ocasiones especiales.", "price": 55.0, "duration_minutes": 75, "category": "Peinado", "image_url": "https://images.unsplash.com/photo-1595476108010-b4d1f102b1b1?w=800&q=80", "active": True},
            {"name": "Barba & Afeitado Clásico", "description": "Arreglo de barba con toallas calientes y aceites premium.", "price": 18.0, "duration_minutes": 30, "category": "Barbería", "image_url": "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=800&q=80", "active": True},
            {"name": "Manicura Spa", "description": "Manicura completa con tratamiento hidratante.", "price": 25.0, "duration_minutes": 45, "category": "Estética", "image_url": "https://images.unsplash.com/photo-1604654894610-df63bc536371?w=800&q=80", "active": True},
        ]
        for s in sample_services:
            s["created_at"] = now_utc()
        await db.services.insert_many(sample_services)

    # Seed stylists
    if await db.stylists.count_documents({}) == 0:
        sample_stylists = [
            {"name": "Carmen Ruiz", "role": "Directora Artística", "bio": "20 años de experiencia en alta peluquería y color.", "image_url": "https://images.pexels.com/photos/35225397/pexels-photo-35225397.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940", "specialties": ["Color", "Balayage"], "active": True},
            {"name": "Javier Moreno", "role": "Estilista Senior", "bio": "Especialista en corte masculino y barbería clásica.", "image_url": "https://images.unsplash.com/photo-1622286342621-4bd786c2447c?w=800&q=80", "specialties": ["Corte", "Barbería"], "active": True},
            {"name": "Lucía Fernández", "role": "Colorista", "bio": "Maestra de Balayage y técnicas de iluminación.", "image_url": "https://images.pexels.com/photos/14615063/pexels-photo-14615063.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940", "specialties": ["Mechas", "Color"], "active": True},
            {"name": "Daniel Vega", "role": "Estilista", "bio": "Peinados de evento y novias.", "image_url": "https://images.unsplash.com/photo-1607990281513-2c110a25bd8c?w=800&q=80", "specialties": ["Peinado", "Eventos"], "active": True},
        ]
        for s in sample_stylists:
            s["created_at"] = now_utc()
        await db.stylists.insert_many(sample_stylists)

    # Seed inventory
    if await db.products.count_documents({}) == 0:
        sample_products = [
            {"name": "Champú Hidratante Premium", "brand": "L'Oréal Pro", "description": "Champú profesional para cabellos secos.", "price": 28.5, "stock": 24, "sku": "LP-CH-001", "image_url": "https://images.unsplash.com/photo-1633793566063-52465a148cc7?w=800&q=80", "low_stock_threshold": 5},
            {"name": "Mascarilla Reparadora", "brand": "Kerastase", "description": "Tratamiento intensivo de reparación.", "price": 45.0, "stock": 12, "sku": "KER-MR-002", "image_url": "https://images.unsplash.com/photo-1758788390320-16e1f280cf49?w=800&q=80", "low_stock_threshold": 5},
            {"name": "Sérum Anti-Encrespamiento", "brand": "Moroccanoil", "description": "Aceite de argán para acabado brillante.", "price": 32.0, "stock": 18, "sku": "MO-SER-003", "image_url": "https://images.unsplash.com/photo-1571781565036-d3f759be73e4?w=800&q=80", "low_stock_threshold": 5},
            {"name": "Spray Termoprotector", "brand": "Schwarzkopf", "description": "Protección hasta 230ºC.", "price": 19.5, "stock": 30, "sku": "SCH-TP-004", "image_url": "https://images.unsplash.com/photo-1631730486572-226d1f595b68?w=800&q=80", "low_stock_threshold": 8},
            {"name": "Cera Modeladora Mate", "brand": "American Crew", "description": "Fijación fuerte con acabado mate.", "price": 22.0, "stock": 4, "sku": "AC-CM-005", "image_url": "https://images.unsplash.com/photo-1597354984706-fac992d9306f?w=800&q=80", "low_stock_threshold": 5},
        ]
        for p in sample_products:
            p["created_at"] = now_utc()
        await db.products.insert_many(sample_products)

    yield


app = FastAPI(lifespan=lifespan, title="ALTE PELUQUEROS API")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

api = APIRouter(prefix="/api")


# ---------------- Health ----------------
@api.get("/")
async def root():
    return {"name": "ALTE PELUQUEROS API", "status": "ok"}


@api.get("/health")
async def health():
    return {"status": "ok", "time": now_utc().isoformat()}


# ---------------- Auth ----------------
@api.post("/auth/login")
async def login(payload: LoginIn, response: Response):
    email = payload.email.lower().strip()
    user = await db.users.find_one({"email": email})
    if not user or not verify_password(payload.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Credenciales incorrectas")
    user_id = str(user["_id"])
    access = create_access_token(user_id, email)
    refresh = create_refresh_token(user_id)
    response.set_cookie("access_token", access, httponly=True, secure=False, samesite="lax", max_age=43200, path="/")
    response.set_cookie("refresh_token", refresh, httponly=True, secure=False, samesite="lax", max_age=604800, path="/")
    return {
        "id": user_id,
        "email": email,
        "name": user.get("name", ""),
        "role": user.get("role", "admin"),
        "access_token": access,
    }


@api.post("/auth/logout")
async def logout(response: Response):
    response.delete_cookie("access_token", path="/")
    response.delete_cookie("refresh_token", path="/")
    return {"ok": True}


@api.get("/auth/me")
async def auth_me(current: dict = Depends(get_current_user)):
    return {
        "id": current["_id"],
        "email": current["email"],
        "name": current.get("name", ""),
        "role": current.get("role", "admin"),
    }


# ---------------- Public: services / stylists ----------------
@api.get("/services")
async def list_services(active_only: bool = True):
    q = {"active": True} if active_only else {}
    items = await db.services.find(q).sort("category", 1).to_list(500)
    return [doc_out(d) for d in items]


@api.get("/stylists")
async def list_stylists(active_only: bool = True):
    q = {"active": True} if active_only else {}
    items = await db.stylists.find(q).sort("name", 1).to_list(500)
    return [doc_out(d) for d in items]


# ---------------- Availability ----------------
@api.get("/availability")
async def availability(stylist_id: str, service_id: str, date_str: str = Query(..., alias="date")):
    try:
        day = datetime.strptime(date_str, "%Y-%m-%d").date()
    except ValueError:
        raise HTTPException(status_code=400, detail="Fecha inválida (YYYY-MM-DD)")
    if day < date.today():
        return {"date": date_str, "slots": []}
    try:
        svc = await db.services.find_one({"_id": ObjectId(service_id)})
        sty = await db.stylists.find_one({"_id": ObjectId(stylist_id)})
    except Exception:
        raise HTTPException(status_code=400, detail="IDs inválidos")
    if not svc or not sty:
        raise HTTPException(status_code=404, detail="Servicio o estilista no encontrado")
    duration = int(svc.get("duration_minutes", 60))
    all_slots = generate_slots(day, duration)

    # Remove booked
    booked = await db.bookings.find({
        "stylist_id": stylist_id,
        "date": date_str,
        "status": {"$in": ["pending", "confirmed"]},
    }).to_list(500)
    taken = set()
    for b in booked:
        b_time = b.get("time")
        b_duration = int(b.get("duration_minutes", 60))
        start_h, start_m = map(int, b_time.split(":"))
        start_dt = datetime.combine(day, time(start_h, start_m))
        end_dt = start_dt + timedelta(minutes=b_duration)
        for s in all_slots:
            sh, sm = map(int, s.split(":"))
            s_dt = datetime.combine(day, time(sh, sm))
            s_end = s_dt + timedelta(minutes=duration)
            if s_dt < end_dt and s_end > start_dt:
                taken.add(s)
    available = [s for s in all_slots if s not in taken]
    return {"date": date_str, "slots": available, "duration_minutes": duration}


# ---------------- Bookings (public create) ----------------
@api.post("/bookings")
async def create_booking(payload: BookingIn):
    try:
        svc = await db.services.find_one({"_id": ObjectId(payload.service_id)})
        sty = await db.stylists.find_one({"_id": ObjectId(payload.stylist_id)})
    except Exception:
        raise HTTPException(status_code=400, detail="IDs inválidos")
    if not svc or not sty:
        raise HTTPException(status_code=404, detail="Servicio o estilista no encontrado")

    try:
        day = datetime.strptime(payload.date, "%Y-%m-%d").date()
        datetime.strptime(payload.time, "%H:%M")
    except ValueError:
        raise HTTPException(status_code=400, detail="Fecha u hora inválida")

    if day < date.today():
        raise HTTPException(status_code=400, detail="No se puede reservar en fechas pasadas")

    duration = int(svc.get("duration_minutes", 60))

    # Verify slot still available
    avail = await availability(stylist_id=payload.stylist_id, service_id=payload.service_id, date_str=payload.date)
    if payload.time not in avail["slots"]:
        raise HTTPException(status_code=409, detail="El horario ya no está disponible")

    customer_email = payload.customer_email.lower().strip()
    # Upsert client
    client_doc = await db.clients.find_one({"email": customer_email})
    if not client_doc:
        await db.clients.insert_one({
            "name": payload.customer_name,
            "email": customer_email,
            "phone": payload.customer_phone,
            "created_at": now_utc(),
            "bookings_count": 1,
        })
    else:
        await db.clients.update_one(
            {"email": customer_email},
            {"$inc": {"bookings_count": 1}, "$set": {"name": payload.customer_name, "phone": payload.customer_phone}}
        )

    booking_doc = {
        "service_id": payload.service_id,
        "service_name": svc["name"],
        "service_price": float(svc["price"]),
        "stylist_id": payload.stylist_id,
        "stylist_name": sty["name"],
        "date": payload.date,
        "time": payload.time,
        "duration_minutes": duration,
        "customer_name": payload.customer_name,
        "customer_email": customer_email,
        "customer_phone": payload.customer_phone,
        "notes": payload.notes or "",
        "status": "confirmed",
        "created_at": now_utc(),
    }
    res = await db.bookings.insert_one(booking_doc)
    booking_doc["_id"] = res.inserted_id
    return doc_out(booking_doc)


# ---------------- Visits tracking ----------------
@api.post("/visits")
async def track_visit(payload: VisitIn, request: Request):
    doc = {
        "path": payload.path,
        "referrer": payload.referrer or "",
        "user_agent": payload.user_agent or request.headers.get("user-agent", ""),
        "ip": request.client.host if request.client else "",
        "created_at": now_utc(),
    }
    await db.visits.insert_one(doc)
    return {"ok": True}


# ---------------- Admin: Services CRUD ----------------
@api.get("/admin/services")
async def admin_list_services(_: dict = Depends(require_admin)):
    items = await db.services.find({}).sort("created_at", -1).to_list(1000)
    return [doc_out(d) for d in items]


@api.post("/admin/services")
async def admin_create_service(payload: ServiceIn, _: dict = Depends(require_admin)):
    doc = payload.model_dump()
    doc["created_at"] = now_utc()
    res = await db.services.insert_one(doc)
    doc["_id"] = res.inserted_id
    return doc_out(doc)


@api.put("/admin/services/{service_id}")
async def admin_update_service(service_id: str, payload: ServiceIn, _: dict = Depends(require_admin)):
    try:
        oid = ObjectId(service_id)
    except Exception:
        raise HTTPException(400, "ID inválido")
    await db.services.update_one({"_id": oid}, {"$set": payload.model_dump()})
    doc = await db.services.find_one({"_id": oid})
    return doc_out(doc)


@api.delete("/admin/services/{service_id}")
async def admin_delete_service(service_id: str, _: dict = Depends(require_admin)):
    try:
        oid = ObjectId(service_id)
    except Exception:
        raise HTTPException(400, "ID inválido")
    await db.services.delete_one({"_id": oid})
    return {"ok": True}


# ---------------- Admin: Stylists CRUD ----------------
@api.get("/admin/stylists")
async def admin_list_stylists(_: dict = Depends(require_admin)):
    items = await db.stylists.find({}).sort("name", 1).to_list(1000)
    return [doc_out(d) for d in items]


@api.post("/admin/stylists")
async def admin_create_stylist(payload: StylistIn, _: dict = Depends(require_admin)):
    doc = payload.model_dump()
    doc["created_at"] = now_utc()
    res = await db.stylists.insert_one(doc)
    doc["_id"] = res.inserted_id
    return doc_out(doc)


@api.put("/admin/stylists/{sid}")
async def admin_update_stylist(sid: str, payload: StylistIn, _: dict = Depends(require_admin)):
    try:
        oid = ObjectId(sid)
    except Exception:
        raise HTTPException(400, "ID inválido")
    await db.stylists.update_one({"_id": oid}, {"$set": payload.model_dump()})
    doc = await db.stylists.find_one({"_id": oid})
    return doc_out(doc)


@api.delete("/admin/stylists/{sid}")
async def admin_delete_stylist(sid: str, _: dict = Depends(require_admin)):
    try:
        oid = ObjectId(sid)
    except Exception:
        raise HTTPException(400, "ID inválido")
    await db.stylists.delete_one({"_id": oid})
    return {"ok": True}


# ---------------- Admin: Products CRUD ----------------
@api.get("/admin/products")
async def admin_list_products(_: dict = Depends(require_admin)):
    items = await db.products.find({}).sort("name", 1).to_list(1000)
    return [doc_out(d) for d in items]


@api.post("/admin/products")
async def admin_create_product(payload: ProductIn, _: dict = Depends(require_admin)):
    doc = payload.model_dump()
    doc["created_at"] = now_utc()
    res = await db.products.insert_one(doc)
    doc["_id"] = res.inserted_id
    return doc_out(doc)


@api.put("/admin/products/{pid}")
async def admin_update_product(pid: str, payload: ProductIn, _: dict = Depends(require_admin)):
    try:
        oid = ObjectId(pid)
    except Exception:
        raise HTTPException(400, "ID inválido")
    await db.products.update_one({"_id": oid}, {"$set": payload.model_dump()})
    doc = await db.products.find_one({"_id": oid})
    return doc_out(doc)


@api.delete("/admin/products/{pid}")
async def admin_delete_product(pid: str, _: dict = Depends(require_admin)):
    try:
        oid = ObjectId(pid)
    except Exception:
        raise HTTPException(400, "ID inválido")
    await db.products.delete_one({"_id": oid})
    return {"ok": True}


# ---------------- Admin: Bookings ----------------
@api.get("/admin/bookings")
async def admin_list_bookings(_: dict = Depends(require_admin)):
    items = await db.bookings.find({}).sort([("date", -1), ("time", -1)]).to_list(2000)
    return [doc_out(d) for d in items]


@api.put("/admin/bookings/{bid}")
async def admin_update_booking_status(bid: str, payload: BookingStatusUpdate, _: dict = Depends(require_admin)):
    try:
        oid = ObjectId(bid)
    except Exception:
        raise HTTPException(400, "ID inválido")
    if payload.status not in ["pending", "confirmed", "cancelled", "completed"]:
        raise HTTPException(400, "Estado inválido")
    await db.bookings.update_one({"_id": oid}, {"$set": {"status": payload.status}})
    doc = await db.bookings.find_one({"_id": oid})
    return doc_out(doc)


@api.delete("/admin/bookings/{bid}")
async def admin_delete_booking(bid: str, _: dict = Depends(require_admin)):
    try:
        oid = ObjectId(bid)
    except Exception:
        raise HTTPException(400, "ID inválido")
    await db.bookings.delete_one({"_id": oid})
    return {"ok": True}


# ---------------- Admin: Clients ----------------
@api.get("/admin/clients")
async def admin_list_clients(_: dict = Depends(require_admin)):
    items = await db.clients.find({}).sort("created_at", -1).to_list(2000)
    return [doc_out(d) for d in items]


# ---------------- Admin: Analytics ----------------
@api.get("/admin/analytics/summary")
async def admin_analytics_summary(_: dict = Depends(require_admin)):
    now = now_utc()
    today = now.replace(hour=0, minute=0, second=0, microsecond=0)
    week_ago = today - timedelta(days=7)
    month_ago = today - timedelta(days=30)

    visits_total = await db.visits.count_documents({})
    visits_week = await db.visits.count_documents({"created_at": {"$gte": week_ago}})
    visits_month = await db.visits.count_documents({"created_at": {"$gte": month_ago}})

    bookings_total = await db.bookings.count_documents({})
    bookings_week = await db.bookings.count_documents({"created_at": {"$gte": week_ago}})
    bookings_confirmed = await db.bookings.count_documents({"status": "confirmed"})

    clients_total = await db.clients.count_documents({})

    # Revenue
    pipeline = [
        {"$match": {"status": {"$in": ["confirmed", "completed"]}}},
        {"$group": {"_id": None, "total": {"$sum": "$service_price"}}},
    ]
    revenue_cursor = db.bookings.aggregate(pipeline)
    rev = await revenue_cursor.to_list(1)
    revenue_total = float(rev[0]["total"]) if rev else 0.0

    # Conversion = bookings_total / visits_total
    conversion = (bookings_total / visits_total * 100.0) if visits_total > 0 else 0.0

    # Low stock
    low_stock = await db.products.count_documents({"$expr": {"$lte": ["$stock", "$low_stock_threshold"]}})

    return {
        "visits_total": visits_total,
        "visits_week": visits_week,
        "visits_month": visits_month,
        "bookings_total": bookings_total,
        "bookings_week": bookings_week,
        "bookings_confirmed": bookings_confirmed,
        "clients_total": clients_total,
        "revenue_total": revenue_total,
        "conversion_rate": round(conversion, 2),
        "low_stock_count": low_stock,
    }


@api.get("/admin/analytics/timeseries")
async def admin_analytics_timeseries(_: dict = Depends(require_admin), days: int = 14):
    now = now_utc()
    today = now.replace(hour=0, minute=0, second=0, microsecond=0)
    series = []
    for i in range(days - 1, -1, -1):
        day_start = today - timedelta(days=i)
        day_end = day_start + timedelta(days=1)
        v = await db.visits.count_documents({"created_at": {"$gte": day_start, "$lt": day_end}})
        b = await db.bookings.count_documents({"created_at": {"$gte": day_start, "$lt": day_end}})
        series.append({"date": day_start.strftime("%Y-%m-%d"), "visits": v, "bookings": b})
    return series


@api.get("/admin/analytics/top-services")
async def admin_top_services(_: dict = Depends(require_admin)):
    pipeline = [
        {"$group": {"_id": "$service_name", "count": {"$sum": 1}, "revenue": {"$sum": "$service_price"}}},
        {"$sort": {"count": -1}},
        {"$limit": 5},
    ]
    cursor = db.bookings.aggregate(pipeline)
    items = await cursor.to_list(10)
    return [{"name": i["_id"] or "Desconocido", "count": i["count"], "revenue": float(i["revenue"])} for i in items]


# ---------------- Admin: Visits raw ----------------
@api.get("/admin/visits")
async def admin_list_visits(_: dict = Depends(require_admin), limit: int = 500):
    items = await db.visits.find({}).sort("created_at", -1).to_list(limit)
    return [doc_out(d) for d in items]


# ---------------- Export (CSV) ----------------
async def _export_collection_csv(coll_name: str, columns: List[str]) -> StreamingResponse:
    items = await db[coll_name].find({}).to_list(10000)
    rows = []
    for d in items:
        d = doc_out(d)
        row = {c: d.get(c, "") for c in columns}
        rows.append(row)
    df = pd.DataFrame(rows, columns=columns)
    buffer = io.StringIO()
    df.to_csv(buffer, index=False)
    buffer.seek(0)
    return StreamingResponse(
        iter([buffer.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": f"attachment; filename={coll_name}.csv"},
    )


@api.get("/admin/export/products")
async def export_products(_: dict = Depends(require_admin)):
    return await _export_collection_csv("products", ["id", "name", "brand", "description", "price", "stock", "sku", "low_stock_threshold", "image_url"])


@api.get("/admin/export/clients")
async def export_clients(_: dict = Depends(require_admin)):
    return await _export_collection_csv("clients", ["id", "name", "email", "phone", "bookings_count", "created_at"])


@api.get("/admin/export/bookings")
async def export_bookings(_: dict = Depends(require_admin)):
    return await _export_collection_csv("bookings", ["id", "date", "time", "service_name", "stylist_name", "customer_name", "customer_email", "customer_phone", "status", "service_price", "created_at"])


@api.get("/admin/export/visits")
async def export_visits(_: dict = Depends(require_admin)):
    return await _export_collection_csv("visits", ["id", "path", "referrer", "user_agent", "ip", "created_at"])


# ---------------- Import (CSV/XLSX) ----------------
def _read_upload(file_bytes: bytes, filename: str) -> pd.DataFrame:
    name = filename.lower()
    if name.endswith(".csv"):
        return pd.read_csv(io.BytesIO(file_bytes))
    if name.endswith(".xlsx") or name.endswith(".xls"):
        return pd.read_excel(io.BytesIO(file_bytes))
    raise HTTPException(400, "Formato no soportado. Use .csv o .xlsx")


@api.post("/admin/import/products")
async def import_products(file: UploadFile = File(...), _: dict = Depends(require_admin)):
    content = await file.read()
    df = _read_upload(content, file.filename or "")
    inserted = 0
    for _row_idx, row in df.iterrows():
        doc = {
            "name": str(row.get("name", "")).strip(),
            "brand": str(row.get("brand", "")).strip(),
            "description": str(row.get("description", "")).strip(),
            "price": float(row.get("price", 0) or 0),
            "stock": int(row.get("stock", 0) or 0),
            "sku": str(row.get("sku", "")).strip(),
            "image_url": str(row.get("image_url", "")).strip(),
            "low_stock_threshold": int(row.get("low_stock_threshold", 5) or 5),
            "created_at": now_utc(),
        }
        if not doc["name"]:
            continue
        await db.products.insert_one(doc)
        inserted += 1
    return {"inserted": inserted}


@api.post("/admin/import/clients")
async def import_clients(file: UploadFile = File(...), _: dict = Depends(require_admin)):
    content = await file.read()
    df = _read_upload(content, file.filename or "")
    inserted = 0
    for _idx, row in df.iterrows():
        email = str(row.get("email", "")).strip().lower()
        if not email:
            continue
        doc = {
            "name": str(row.get("name", "")).strip(),
            "email": email,
            "phone": str(row.get("phone", "")).strip(),
            "bookings_count": int(row.get("bookings_count", 0) or 0),
            "created_at": now_utc(),
        }
        try:
            await db.clients.insert_one(doc)
            inserted += 1
        except Exception:
            await db.clients.update_one({"email": email}, {"$set": {"name": doc["name"], "phone": doc["phone"]}})
    return {"inserted": inserted}


@api.post("/admin/import/bookings")
async def import_bookings(file: UploadFile = File(...), _: dict = Depends(require_admin)):
    content = await file.read()
    df = _read_upload(content, file.filename or "")
    inserted = 0
    for _idx, row in df.iterrows():
        doc = {
            "date": str(row.get("date", "")).strip(),
            "time": str(row.get("time", "")).strip(),
            "service_name": str(row.get("service_name", "")).strip(),
            "stylist_name": str(row.get("stylist_name", "")).strip(),
            "customer_name": str(row.get("customer_name", "")).strip(),
            "customer_email": str(row.get("customer_email", "")).strip().lower(),
            "customer_phone": str(row.get("customer_phone", "")).strip(),
            "status": str(row.get("status", "confirmed")).strip() or "confirmed",
            "service_price": float(row.get("service_price", 0) or 0),
            "service_id": "",
            "stylist_id": "",
            "duration_minutes": 60,
            "notes": "",
            "created_at": now_utc(),
        }
        if not doc["date"] or not doc["customer_email"]:
            continue
        await db.bookings.insert_one(doc)
        inserted += 1
    return {"inserted": inserted}


@api.post("/admin/import/visits")
async def import_visits(file: UploadFile = File(...), _: dict = Depends(require_admin)):
    content = await file.read()
    df = _read_upload(content, file.filename or "")
    inserted = 0
    for _idx, row in df.iterrows():
        doc = {
            "path": str(row.get("path", "")).strip() or "/",
            "referrer": str(row.get("referrer", "")).strip(),
            "user_agent": str(row.get("user_agent", "")).strip(),
            "ip": str(row.get("ip", "")).strip(),
            "created_at": now_utc(),
        }
        await db.visits.insert_one(doc)
        inserted += 1
    return {"inserted": inserted}


app.include_router(api)
