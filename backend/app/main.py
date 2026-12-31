from fastapi import Depends, FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from .database import Base, engine, get_db
from .models import Dish, Order, OrderItem, Restaurant
from .schemas import OrderIn, OrderOut, RestaurantOut, SearchResponse


app = FastAPI(
    title="Smak API",
    version="1.0.0",
    description="API для каталогу ресторанів, меню, кошика та замовлень",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def startup() -> None:
    Base.metadata.create_all(bind=engine)
    seed_database()


def seed_database() -> None:
    from sqlalchemy.orm import Session

    with Session(engine) as db:
        if db.scalar(select(Restaurant).limit(1)):
            return

        restaurants = [
            Restaurant(name="Mama Pizza", category="Піца", rating=4.9, reviews="1.2 тис.", time="20–30 хв", fee="Безкоштовно", delivery=0, image="https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=900&q=85", accent="#f1b76b", badge="Хіт тижня"),
            Restaurant(name="Sushi Story", category="Суші", rating=4.8, reviews="840", time="25–35 хв", fee="від 29 ₴", delivery=29, image="https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=900&q=85", accent="#9cc8c2"),
            Restaurant(name="Green & Tasty", category="Здорове", rating=4.7, reviews="620", time="15–25 хв", fee="Безкоштовно", delivery=0, image="https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=900&q=85", accent="#b8cc76", badge="Здорове"),
            Restaurant(name="Burger House", category="Бургери", rating=4.9, reviews="2.1 тис.", time="20–35 хв", fee="від 35 ₴", delivery=35, image="https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=85", accent="#df9a67"),
            Restaurant(name="Smak Asia", category="Азійська", rating=4.7, reviews="510", time="30–40 хв", fee="від 25 ₴", delivery=25, image="https://images.unsplash.com/photo-1569050467447-ce54b3bbc37d?auto=format&fit=crop&w=900&q=85", accent="#d8b69c"),
            Restaurant(name="Sweet Corner", category="Десерти", rating=4.9, reviews="390", time="15–25 хв", fee="Безкоштовно", delivery=0, image="https://images.unsplash.com/photo-1551024506-0bccd828d307?auto=format&fit=crop&w=900&q=85", accent="#edbcc8", badge="Новинка"),
            Restaurant(name="Coffee Room", category="Кава", rating=4.8, reviews="760", time="10–20 хв", fee="Безкоштовно", delivery=0, image="https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=85", accent="#be9b79"),
            Restaurant(name="Grill Yard", category="Бургери", rating=4.6, reviews="430", time="25–40 хв", fee="від 39 ₴", delivery=39, image="https://images.unsplash.com/photo-1529692236671-f1f6cf9683ba?auto=format&fit=crop&w=900&q=85", accent="#c9a76d"),
        ]
        db.add_all(restaurants)
        db.flush()

        dishes = [
            Dish(restaurant_id=restaurants[0].id, name="Пепероні з медом", category="Піца", description="Пепероні, моцарела, мед · 390 г", price=289, image="https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=700&q=85"),
            Dish(restaurant_id=restaurants[0].id, name="Маргарита з базиліком", category="Піца", description="Томат, моцарела, базилік · 380 г", price=249, image="https://images.unsplash.com/photo-1579751626657-72bc17010498?auto=format&fit=crop&w=700&q=85"),
            Dish(restaurant_id=restaurants[1].id, name="Філадельфія сет", category="Суші", description="Лосось, крем-сир, авокадо · 640 г", price=529, image="https://images.unsplash.com/photo-1553621042-f6e147245754?auto=format&fit=crop&w=700&q=85"),
            Dish(restaurant_id=restaurants[3].id, name="Burger & Fries", category="Бургери", description="Яловичина, сир, картопля · 480 г", price=319, image="https://images.unsplash.com/photo-1571091718767-18b5b1457add?auto=format&fit=crop&w=700&q=85"),
        ]
        db.add_all(dishes)
        db.commit()


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/categories")
def categories(db: Session = Depends(get_db)) -> list[str]:
    rows = db.scalars(select(Restaurant.category).distinct()).all()
    return ["Усі", *sorted(rows)]


@app.get("/search", response_model=SearchResponse)
def search_catalog(
    q: str = Query(min_length=1, max_length=100),
    db: Session = Depends(get_db),
) -> dict:
    query = " ".join(q.split()).casefold()
    if not query:
        return {"dishes": [], "restaurants": [], "categories": []}

    def relevance(*fields: str) -> tuple[int, int]:
        matches = [field.casefold() for field in fields if field and query in field.casefold()]
        if not matches:
            return (3, 0)
        if query in {match for match in matches}:
            return (0, min(len(match) for match in matches))
        if any(match.startswith(query) for match in matches):
            return (1, min(len(match) for match in matches))
        return (2, min(len(match) for match in matches))

    restaurant_rows = list(db.scalars(select(Restaurant)).all())
    matched_restaurants = [
        restaurant for restaurant in restaurant_rows
        if query in restaurant.name.casefold() or query in restaurant.category.casefold()
    ]
    matched_restaurants.sort(key=lambda restaurant: relevance(restaurant.name, restaurant.category))

    dish_rows = db.execute(select(Dish, Restaurant.name).join(Restaurant, Dish.restaurant_id == Restaurant.id)).all()
    matched_dishes = [
        (dish, restaurant_name) for dish, restaurant_name in dish_rows
        if any(query in field.casefold() for field in (dish.name, dish.category, dish.description, restaurant_name))
    ]
    matched_dishes.sort(key=lambda row: relevance(row[0].name, row[0].category, row[1], row[0].description))

    category_rows = db.scalars(select(Restaurant.category).distinct()).all()
    matched_categories = sorted(
        (category for category in category_rows if query in category.casefold()),
        key=lambda category: relevance(category),
    )

    return {
        "dishes": [
            {
                "id": dish.id,
                "restaurant_id": dish.restaurant_id,
                "restaurant_name": restaurant_name,
                "name": dish.name,
                "category": dish.category,
                "description": dish.description,
                "price": dish.price,
                "image": dish.image,
            }
            for dish, restaurant_name in matched_dishes
        ],
        "restaurants": matched_restaurants,
        "categories": matched_categories,
    }


@app.get("/restaurants", response_model=list[RestaurantOut])
def list_restaurants(
    category: str | None = Query(default=None),
    search: str | None = Query(default=None),
    db: Session = Depends(get_db),
) -> list[Restaurant]:
    stmt = select(Restaurant)
    if category and category != "Усі":
        stmt = stmt.where(Restaurant.category == category)
    if search:
        normalized = f"%{search.strip()}%"
        stmt = stmt.where(Restaurant.name.ilike(normalized) | Restaurant.category.ilike(normalized))
    return list(db.scalars(stmt).all())


@app.get("/restaurants/{restaurant_id}", response_model=RestaurantOut)
def get_restaurant(restaurant_id: int, db: Session = Depends(get_db)) -> Restaurant:
    restaurant = db.get(Restaurant, restaurant_id)
    if not restaurant:
        raise HTTPException(status_code=404, detail="Заклад не знайдено")
    return restaurant


@app.get("/dishes", response_model=None)
def list_dishes(restaurant_id: int | None = None, db: Session = Depends(get_db)) -> list[Dish]:
    stmt = select(Dish)
    if restaurant_id is not None:
        stmt = stmt.where(Dish.restaurant_id == restaurant_id)
    return list(db.scalars(stmt).all())


@app.post("/orders", response_model=OrderOut, status_code=201)
def create_order(payload: OrderIn, db: Session = Depends(get_db)) -> dict:
    subtotal = sum(item.price * item.quantity for item in payload.items)
    delivery_fee = 0 if subtotal >= 600 else 49
    order_count = db.scalar(select(func.count(Order.id))) or 0
    order_number = f"SM-{1000 + order_count + 1}"
    order = Order(
        number=order_number,
        customer_name=payload.customer_name,
        address=payload.address,
        status="accepted",
        subtotal=subtotal,
        delivery_fee=delivery_fee,
        total=subtotal + delivery_fee,
    )
    db.add(order)
    db.flush()
    items = [
        OrderItem(order_id=order.id, dish_id=item.dish_id, name=item.name, price=item.price, quantity=item.quantity)
        for item in payload.items
    ]
    db.add_all(items)
    db.commit()
    db.refresh(order)
    return {
        "id": order.id,
        "number": order.number,
        "address": order.address,
        "status": order.status,
        "subtotal": order.subtotal,
        "delivery_fee": order.delivery_fee,
        "total": order.total,
        "items": [{"name": item.name, "price": item.price, "quantity": item.quantity} for item in items],
    }


@app.get("/orders", response_model=list[OrderOut])
def list_orders(db: Session = Depends(get_db)) -> list[dict]:
    orders = db.scalars(select(Order).order_by(Order.created_at.desc())).all()
    return [
        {
            "id": order.id,
            "number": order.number,
            "address": order.address,
            "status": order.status,
            "subtotal": order.subtotal,
            "delivery_fee": order.delivery_fee,
            "total": order.total,
            "items": [{"name": item.name, "price": item.price, "quantity": item.quantity} for item in order.items],
        }
        for order in orders
    ]


@app.get("/orders/{order_id}", response_model=OrderOut)
def get_order(order_id: int, db: Session = Depends(get_db)) -> dict:
    order = db.get(Order, order_id)
    if not order:
        raise HTTPException(status_code=404, detail="Замовлення не знайдено")
    return {
        "id": order.id,
        "number": order.number,
        "address": order.address,
        "status": order.status,
        "subtotal": order.subtotal,
        "delivery_fee": order.delivery_fee,
        "total": order.total,
        "items": [{"name": item.name, "price": item.price, "quantity": item.quantity} for item in order.items],
    }
