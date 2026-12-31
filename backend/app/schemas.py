from pydantic import BaseModel, Field


class DishOut(BaseModel):
    id: int
    name: str
    category: str
    description: str
    price: int
    image: str

    model_config = {"from_attributes": True}


class RestaurantOut(BaseModel):
    id: int
    name: str
    category: str
    rating: float
    reviews: str
    time: str
    fee: str
    delivery: int
    image: str
    accent: str
    badge: str | None = None
    is_open: bool
    dishes: list[DishOut] = []

    model_config = {"from_attributes": True}


class SearchDishOut(BaseModel):
    id: int
    restaurant_id: int
    restaurant_name: str
    name: str
    category: str
    description: str
    price: int
    image: str


class SearchResponse(BaseModel):
    dishes: list[SearchDishOut]
    restaurants: list[RestaurantOut]
    categories: list[str]


class OrderItemIn(BaseModel):
    dish_id: int
    name: str
    price: int = Field(ge=0)
    quantity: int = Field(ge=1)


class OrderIn(BaseModel):
    customer_name: str = "Користувач"
    address: str = "Буськ, вул. Львівська 5"
    items: list[OrderItemIn] = Field(min_length=1)


class OrderOut(BaseModel):
    id: int
    number: str
    address: str
    status: str
    subtotal: int
    delivery_fee: int
    total: int
    items: list[dict]

    model_config = {"from_attributes": True}
