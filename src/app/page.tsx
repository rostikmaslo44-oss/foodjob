"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  ArrowLeft, ArrowRight, BadgeCheck, Bike, Check, ChevronDown, Clock3, Coffee,
  CookingPot, CreditCard, Croissant, Fish, Hamburger, Heart, Home as HomeIcon, Leaf, LocateFixed,
  MapPin, Minus, PackageCheck, Phone, Pizza, Plus, Search, ShoppingBag,
  SlidersHorizontal, Star, Store, UtensilsCrossed, UserRound, UserRoundCheck, X,
} from "lucide-react";

type Restaurant = {
  id: number;
  name: string;
  category: string;
  rating: number;
  reviews: string;
  time: string;
  fee: string;
  delivery: number;
  image: string;
  accent: string;
  badge?: string;
};

type CartItem = {
  id: number;
  name: string;
  price: number;
  quantity: number;
  image: string;
};

type OrderRecord = {
  id: number;
  number: string;
  address: string;
  status: string;
  subtotal: number;
  delivery_fee: number;
  total: number;
  items: Array<{ name: string; price: number; quantity: number }>;
};

type SearchDish = {
  id: number;
  restaurant_id: number;
  restaurant_name: string;
  name: string;
  category: string;
  description: string;
  price: number;
  image: string;
};

type SearchResponse = {
  dishes: SearchDish[];
  restaurants: Restaurant[];
  categories: string[];
};

type SearchOption =
  | { type: "dish"; value: SearchDish }
  | { type: "restaurant"; value: Restaurant }
  | { type: "category"; value: string };

type SearchPanelProps = {
  query: string;
  results: SearchResponse;
  isOpen: boolean;
  isLoading: boolean;
  error: string;
  highlightedIndex: number;
  inputRef: React.RefObject<HTMLInputElement | null>;
  onQueryChange: (value: string) => void;
  onSubmit: () => void;
  onFocus: () => void;
  onClear: () => void;
  onClose: () => void;
  onHighlight: (index: number) => void;
  onSelect: (option: SearchOption) => void;
  className?: string;
};

const categories = [
  { name: "Усі", icon: UtensilsCrossed },
  { name: "Піца", icon: Pizza },
  { name: "Суші", icon: Fish },
  { name: "Бургери", icon: Hamburger },
  { name: "Здорове", icon: Leaf },
  { name: "Азійська", icon: CookingPot },
  { name: "Десерти", icon: Croissant },
  { name: "Кава", icon: Coffee },
];

const restaurants: Restaurant[] = [
  { id: 1, name: "Мама Піца", category: "Піца", rating: 4.9, reviews: "1,2 тис.", time: "20–30 хв", fee: "Безкоштовно", delivery: 0, image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=900&q=85", accent: "#f1b76b", badge: "Хіт тижня" },
  { id: 2, name: "Суші Сторі", category: "Суші", rating: 4.8, reviews: "840", time: "25–35 хв", fee: "від 55 ₴", delivery: 55, image: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=900&q=85", accent: "#9cc8c2" },
  { id: 3, name: "Зелено і Смачно", category: "Здорове", rating: 4.7, reviews: "620", time: "15–25 хв", fee: "Безкоштовно", delivery: 0, image: "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=900&q=85", accent: "#b8cc76", badge: "Здорове" },
  { id: 4, name: "Бургерна", category: "Бургери", rating: 4.9, reviews: "2,1 тис.", time: "20–35 хв", fee: "від 49 ₴", delivery: 49, image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=85", accent: "#df9a67" },
  { id: 5, name: "Смак Азії", category: "Азійська", rating: 4.7, reviews: "510", time: "30–40 хв", fee: "від 59 ₴", delivery: 59, image: "https://images.unsplash.com/photo-1569050467447-ce54b3bbc37d?auto=format&fit=crop&w=900&q=85", accent: "#d8b69c" },
  { id: 6, name: "Солодкий Кут", category: "Десерти", rating: 4.9, reviews: "390", time: "15–25 хв", fee: "Безкоштовно", delivery: 0, image: "https://images.unsplash.com/photo-1551024506-0bccd828d307?auto=format&fit=crop&w=900&q=85", accent: "#edbcc8", badge: "Новинка" },
  { id: 7, name: "Кав'ярня", category: "Кава", rating: 4.8, reviews: "760", time: "10–20 хв", fee: "Безкоштовно", delivery: 0, image: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=85", accent: "#be9b79" },
  { id: 8, name: "Гриль Двір", category: "Бургери", rating: 4.6, reviews: "430", time: "25–40 хв", fee: "від 59 ₴", delivery: 59, image: "https://images.unsplash.com/photo-1529692236671-f1f6cf9683ba?auto=format&fit=crop&w=900&q=85", accent: "#c9a76d" },
  { id: 9, name: "Піца Двір", category: "Піца", rating: 4.8, reviews: "580", time: "25–35 хв", fee: "від 49 ₴", delivery: 49, image: "https://images.unsplash.com/photo-1579751626657-72bc17010498?auto=format&fit=crop&w=900&q=85", accent: "#e5bd84" },
  { id: 10, name: "Токіо Рол", category: "Суші", rating: 4.7, reviews: "690", time: "30–40 хв", fee: "від 59 ₴", delivery: 59, image: "https://images.unsplash.com/photo-1553621042-f6e147245754?auto=format&fit=crop&w=900&q=85", accent: "#9cc8c2" },
  { id: 11, name: "Боул і Зелень", category: "Здорове", rating: 4.8, reviews: "470", time: "20–30 хв", fee: "від 49 ₴", delivery: 49, image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=85", accent: "#b8cc76" },
  { id: 12, name: "Курячий Бургер", category: "Бургери", rating: 4.8, reviews: "530", time: "20–30 хв", fee: "від 49 ₴", delivery: 49, image: "https://images.unsplash.com/photo-1571091718767-18b5b1457add?auto=format&fit=crop&w=900&q=85", accent: "#df9a67", badge: "Новинка" },
  { id: 13, name: "Раменна", category: "Азійська", rating: 4.9, reviews: "720", time: "25–35 хв", fee: "від 59 ₴", delivery: 59, image: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=900&q=85", accent: "#d8b69c" },
  { id: 14, name: "Кондитерська Лавка", category: "Десерти", rating: 4.8, reviews: "350", time: "20–30 хв", fee: "від 49 ₴", delivery: 49, image: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=900&q=85", accent: "#edbcc8" },
  { id: 15, name: "Кава і Зерно", category: "Кава", rating: 4.7, reviews: "610", time: "15–25 хв", fee: "від 49 ₴", delivery: 49, image: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=85", accent: "#be9b79" },
  { id: 16, name: "Соковитий Бургер", category: "Бургери", rating: 4.7, reviews: "390", time: "25–35 хв", fee: "від 55 ₴", delivery: 55, image: "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=900&q=85", accent: "#c9a76d" },
];

const dishes = [
  { id: 101, name: "Пепероні з медом", category: "Піца", price: 289, image: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=700&q=85" },
  { id: 102, name: "Маргарита з базиліком", category: "Піца", price: 249, image: "https://images.unsplash.com/photo-1579751626657-72bc17010498?auto=format&fit=crop&w=700&q=85" },
  { id: 103, name: "Філадельфія сет", category: "Суші", price: 529, image: "https://images.unsplash.com/photo-1553621042-f6e147245754?auto=format&fit=crop&w=700&q=85" },
  { id: 104, name: "Бургер із картоплею", category: "Бургери", price: 319, image: "https://images.unsplash.com/photo-1571091718767-18b5b1457add?auto=format&fit=crop&w=700&q=85" },
  { id: 105, name: "Рамен з куркою", category: "Азійська", price: 239, image: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=700&q=85" },
  { id: 106, name: "Димний бургер", category: "Бургери", price: 289, image: "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=700&q=85" },
  { id: 107, name: "Боул із лососем", category: "Здорове", price: 349, image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=700&q=85" },
  { id: 108, name: "Круасан із кремом", category: "Десерти", price: 149, image: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=700&q=85" },
  { id: 109, name: "Піца чотири сири", category: "Піца", price: 339, image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=700&q=85" },
  { id: 110, name: "Каліфорнія з лососем", category: "Суші", price: 429, image: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=700&q=85" },
  { id: 111, name: "Курячий бургер", category: "Бургери", price: 299, image: "https://images.unsplash.com/photo-1571091718767-18b5b1457add?auto=format&fit=crop&w=700&q=85" },
  { id: 113, name: "Рамен із яловичиною", category: "Азійська", price: 289, image: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=700&q=85" },
  { id: 114, name: "Салат «Цезар»", category: "Здорове", price: 269, image: "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=700&q=85" },
  { id: 115, name: "Чізкейк із ягодами", category: "Десерти", price: 189, image: "https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=700&q=85" },
  { id: 116, name: "Капучино", category: "Кава", price: 95, image: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=700&q=85" },
  { id: 117, name: "Лате", category: "Кава", price: 109, image: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=700&q=85" },
];

const restaurantNameTranslations: Record<string, string> = {
  "Mama Pizza": "Мама Піца",
  "Sushi Story": "Суші Сторі",
  "Green & Tasty": "Зелено і Смачно",
  "Burger House": "Бургерна",
  "Smak Asia": "Смак Азії",
  "Sweet Corner": "Солодкий Кут",
  "Coffee Room": "Кав'ярня",
  "Grill Yard": "Гриль Двір",
};

const dishNameTranslations: Record<string, string> = {
  "Burger & Fries": "Бургер із картоплею",
  "Бургер Smoky": "Димний бургер",
  "Круасан з кремом": "Круасан із кремом",
};

function localizeRestaurant(restaurant: Restaurant): Restaurant {
  return { ...restaurant, name: restaurantNameTranslations[restaurant.name] ?? restaurant.name };
}

function localizeDish<T extends { name: string }>(dish: T): T {
  return { ...dish, name: dishNameTranslations[dish.name] ?? dish.name };
}

const emptySearchResults: SearchResponse = { dishes: [], restaurants: [], categories: [] };

function getSearchOptions(results: SearchResponse): SearchOption[] {
  return [
    ...results.dishes.map((value) => ({ type: "dish" as const, value })),
    ...results.restaurants.map((value) => ({ type: "restaurant" as const, value })),
    ...results.categories.map((value) => ({ type: "category" as const, value })),
  ];
}

function SearchPanel({
  query,
  results,
  isOpen,
  isLoading,
  error,
  highlightedIndex,
  inputRef,
  onQueryChange,
  onSubmit,
  onFocus,
  onClear,
  onClose,
  onHighlight,
  onSelect,
  className = "",
}: SearchPanelProps) {
  const options = getSearchOptions(results);
  const formRef = useRef<HTMLFormElement>(null);
  const [suggestionPosition, setSuggestionPosition] = useState<React.CSSProperties | null>(null);
  let optionIndex = 0;

  useEffect(() => {
    if (!isOpen || !query.trim()) return;
    function updatePosition() {
      const rect = formRef.current?.getBoundingClientRect();
      if (rect) setSuggestionPosition({ position: "fixed", top: rect.bottom + 10, left: rect.left, width: rect.width, zIndex: 100 });
    }
    const frame = window.requestAnimationFrame(updatePosition);
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [isOpen, query]);

  function renderOption(option: SearchOption) {
    const index = optionIndex++;
    const highlighted = highlightedIndex === index;
    const commonProps = {
      id: `search-option-${index}`,
      type: "button" as const,
      role: "option" as const,
      "aria-selected": highlighted,
      className: `search-option ${highlighted ? "highlighted" : ""}`,
      onMouseEnter: () => onHighlight(index),
      onClick: () => onSelect(option),
    };

    if (option.type === "dish") {
      return (
        <button {...commonProps} key={`dish-${option.value.id}`}>
          <img className="search-option-image" src={option.value.image} alt="" />
          <span className="search-option-copy"><strong>{dishNameTranslations[option.value.name] ?? option.value.name}</strong><small>{restaurantNameTranslations[option.value.restaurant_name] ?? option.value.restaurant_name} · {option.value.category}</small></span>
          <b className="search-option-price">{option.value.price} ₴</b>
        </button>
      );
    }

    if (option.type === "restaurant") {
      return (
        <button {...commonProps} key={`restaurant-${option.value.id}`}>
          <img className="search-option-image" src={option.value.image} alt="" />
          <span className="search-option-copy"><strong>{restaurantNameTranslations[option.value.name] ?? option.value.name}</strong><small>{option.value.category}</small></span>
          <span className="search-option-rating"><Star size={14} fill="currentColor" />{option.value.rating}</span>
        </button>
      );
    }

    const Icon = categories.find((category) => category.name === option.value)?.icon ?? UtensilsCrossed;
    return (
      <button {...commonProps} key={`category-${option.value}`}>
        <span className="search-option-category-icon"><Icon size={20} /></span>
        <span className="search-option-copy"><strong>{option.value}</strong><small>Категорія меню</small></span>
        <ArrowRight className="search-option-arrow" size={17} />
      </button>
    );
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      onClose();
      return;
    }
    if (event.key === "ArrowDown" && options.length) {
      event.preventDefault();
      onHighlight(highlightedIndex < 0 ? 0 : (highlightedIndex + 1) % options.length);
      return;
    }
    if (event.key === "ArrowUp" && options.length) {
      event.preventDefault();
      onHighlight(highlightedIndex <= 0 ? options.length - 1 : highlightedIndex - 1);
      return;
    }
    if (event.key === "Enter") {
      event.preventDefault();
      if (isOpen && highlightedIndex >= 0 && options[highlightedIndex]) onSelect(options[highlightedIndex]);
      else onSubmit();
    }
  }

  return (
    <div className={`search-panel ${className}`}>
      <form ref={formRef} className={`search-box ${query ? "has-query" : ""}`} role="search" onSubmit={(event) => { event.preventDefault(); onSubmit(); }}>
        <Search className="search-leading-icon" size={20} aria-hidden="true" />
        <input
          role="combobox"
          ref={inputRef}
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          onFocus={onFocus}
          onKeyDown={handleKeyDown}
          placeholder="Що хочете замовити?"
          aria-label="Пошук страв, закладів або категорій"
          aria-autocomplete="list"
          aria-controls="search-suggestions"
          aria-expanded={isOpen && Boolean(query.trim())}
          aria-activedescendant={highlightedIndex >= 0 ? `search-option-${highlightedIndex}` : undefined}
          autoComplete="off"
        />
        {query && <button className="search-clear" type="button" aria-label="Очистити пошук" onClick={onClear}><X size={16} /></button>}
        <button className="search-submit" type="submit" aria-label="Шукати"><ArrowRight size={20} /></button>
      </form>
      {isOpen && query.trim() && suggestionPosition && typeof document !== "undefined" && createPortal(
        <div className="search-suggestions" id="search-suggestions" style={suggestionPosition} role="listbox" aria-label="Результати пошуку">
          {isLoading ? <p className="search-feedback"><span className="search-spinner" />Шукаємо…</p> : error ? (
            <p className="search-feedback search-feedback-error">{error}</p>
          ) : options.length === 0 ? (
            <p className="search-feedback">За вашим запитом нічого не знайдено</p>
          ) : (
            <>
              {results.dishes.length > 0 && <section className="search-group"><h3>Страви</h3>{results.dishes.map((value) => renderOption({ type: "dish", value }))}</section>}
              {results.restaurants.length > 0 && <section className="search-group"><h3>Заклади</h3>{results.restaurants.map((value) => renderOption({ type: "restaurant", value }))}</section>}
              {results.categories.length > 0 && <section className="search-group"><h3>Категорії</h3>{results.categories.map((value) => renderOption({ type: "category", value }))}</section>}
            </>
          )}
        </div>,
        document.body,
      )}
    </div>
  );
}

export default function Home() {
  const [view, setView] = useState<"catalog" | "restaurant" | "checkout" | "orders" | "favorites" | "profile">("catalog");
  const [activeCategory, setActiveCategory] = useState("Усі");
  const [query, setQuery] = useState("");
  const [submittedQuery, setSubmittedQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResponse>(emptySearchResults);
  const [searchResultsQuery, setSearchResultsQuery] = useState("");
  const [submittedSearchResults, setSubmittedSearchResults] = useState<SearchResponse>(emptySearchResults);
  const [submittedResultsQuery, setSubmittedResultsQuery] = useState("");
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [searchErrorQuery, setSearchErrorQuery] = useState("");
  const [searchUrlRevision, setSearchUrlRevision] = useState(0);
  const [searchDropdownOpen, setSearchDropdownOpen] = useState(false);
  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [highlightedSearchIndex, setHighlightedSearchIndex] = useState(-1);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchModalInputRef = useRef<HTMLInputElement>(null);
  const [favorites, setFavorites] = useState<number[]>([]);
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant>(restaurants[0]);
  const [cartOpen, setCartOpen] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [addressOpen, setAddressOpen] = useState(false);
  const [address, setAddress] = useState("Буськ, вул. Львівська 5");
  const [addressDraft, setAddressDraft] = useState(address);
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [payment, setPayment] = useState<"cash" | "card">("cash");
  const [orderError, setOrderError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [freeDeliveryOnly, setFreeDeliveryOnly] = useState(false);
  const [highRatingOnly, setHighRatingOnly] = useState(false);
  const [sortBy, setSortBy] = useState<"popular" | "rating" | "time">("popular");
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [menuDishes, setMenuDishes] = useState(dishes);
  const [stateHydrated, setStateHydrated] = useState(false);
  const [addedDishId, setAddedDishId] = useState<number | null>(null);
  const [cartNotice, setCartNotice] = useState("");
  const cartNoticeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const restaurantsSectionRef = useRef<HTMLElement>(null);

  const visibleRestaurants = useMemo(() => {
    const matchingIds = new Set([
      ...submittedSearchResults.restaurants.map((restaurant) => restaurant.id),
      ...submittedSearchResults.dishes.map((dish) => dish.restaurant_id),
    ]);
    const source = submittedQuery && submittedResultsQuery === submittedQuery
      ? [
          ...submittedSearchResults.restaurants.map((item) => restaurants.find((restaurant) => restaurant.id === item.id) ?? localizeRestaurant(item)),
          ...restaurants.filter((restaurant) => matchingIds.has(restaurant.id) && !submittedSearchResults.restaurants.some((item) => item.id === restaurant.id)),
        ]
      : submittedQuery ? [] : restaurants;
    const result = source.filter((restaurant) => {
      const categoryMatch = activeCategory === "Усі" || restaurant.category === activeCategory;
      const deliveryMatch = !freeDeliveryOnly || restaurant.delivery === 0;
      const ratingMatch = !highRatingOnly || restaurant.rating >= 4.8;
      return categoryMatch && deliveryMatch && ratingMatch;
    });
    if (sortBy === "rating") return [...result].sort((a, b) => b.rating - a.rating);
    if (sortBy === "time") return [...result].sort((a, b) => Number.parseInt(a.time) - Number.parseInt(b.time));
    return result;
  }, [activeCategory, freeDeliveryOnly, highRatingOnly, submittedResultsQuery, submittedSearchResults, submittedQuery, sortBy]);

  const displayedSearchResults = submittedResultsQuery === submittedQuery ? submittedSearchResults : emptySearchResults;
  const searchResultCount = displayedSearchResults.dishes.length + displayedSearchResults.restaurants.length + displayedSearchResults.categories.length;

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const deliveryFee = subtotal >= 600 || subtotal === 0 ? 0 : 49;

  useEffect(() => {
    queueMicrotask(() => {
      try {
        const storedCart = window.localStorage.getItem("smak-cart");
        const storedFavorites = window.localStorage.getItem("smak-favorites");
        const storedAddress = window.localStorage.getItem("smak-address");
        if (storedCart) setCart(JSON.parse(storedCart));
        if (storedFavorites) setFavorites(JSON.parse(storedFavorites));
        if (storedAddress) setAddress(storedAddress);
        setStateHydrated(true);
      } catch {
        window.localStorage.removeItem("smak-cart");
        window.localStorage.removeItem("smak-favorites");
        setStateHydrated(true);
      }
    });
  }, []);

  useEffect(() => {
    const initialQuery = new URLSearchParams(window.location.search).get("search")?.trim() ?? "";
    if (initialQuery) {
      queueMicrotask(() => {
        setQuery(initialQuery);
        setSubmittedQuery(initialQuery);
        setSubmittedResultsQuery("");
        setView("catalog");
      });
    }

    function syncSearchFromHistory() {
      const nextQuery = new URLSearchParams(window.location.search).get("search")?.trim() ?? "";
      setQuery(nextQuery);
      setSubmittedQuery(nextQuery);
      setSubmittedResultsQuery("");
      setSubmittedSearchResults(emptySearchResults);
      setSearchDropdownOpen(false);
      setSearchLoading(Boolean(nextQuery));
      setSearchError("");
      setSearchErrorQuery("");
      setSearchUrlRevision((revision) => revision + 1);
      if (nextQuery) setView("catalog");
    }

    window.addEventListener("popstate", syncSearchFromHistory);
    return () => window.removeEventListener("popstate", syncSearchFromHistory);
  }, []);

  useEffect(() => {
    const normalized = query.trim();
    if (!normalized) return;

    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      setSearchLoading(true);
      fetch(`http://127.0.0.1:8000/search?q=${encodeURIComponent(normalized)}`, { signal: controller.signal })
        .then((response) => {
          if (!response.ok) throw new Error("Не вдалося виконати пошук. Спробуйте ще раз.");
          return response.json() as Promise<SearchResponse>;
        })
        .then((data) => {
          const localizedResults = {
            dishes: Array.isArray(data.dishes) ? data.dishes.map(localizeDish) : [],
            restaurants: Array.isArray(data.restaurants) ? data.restaurants.map(localizeRestaurant) : [],
            categories: Array.isArray(data.categories) ? data.categories : [],
          };
          setSearchResults(localizedResults);
          setSearchResultsQuery(normalized);
          if (new URLSearchParams(window.location.search).get("search")?.trim() === normalized) {
            setSubmittedSearchResults(localizedResults);
            setSubmittedResultsQuery(normalized);
          }
          setHighlightedSearchIndex(-1);
        })
        .catch((error: unknown) => {
          if (error instanceof DOMException && error.name === "AbortError") return;
          setSearchError(error instanceof Error ? error.message : "Не вдалося виконати пошук. Спробуйте ще раз.");
          setSearchErrorQuery(normalized);
          setSearchResults(emptySearchResults);
        })
        .finally(() => {
          if (!controller.signal.aborted) setSearchLoading(false);
        });
    }, 300);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query, searchUrlRevision]);

  useEffect(() => {
    if (!searchDropdownOpen && !searchModalOpen) return;
    function handleOutsidePointer(event: PointerEvent) {
      if (event.target instanceof Element && event.target.closest(".search-panel, .search-modal-trigger, .search-suggestions")) return;
      setSearchDropdownOpen(false);
      setSearchModalOpen(false);
    }
    document.addEventListener("pointerdown", handleOutsidePointer);
    return () => document.removeEventListener("pointerdown", handleOutsidePointer);
  }, [searchDropdownOpen, searchModalOpen]);

  useEffect(() => () => {
    if (cartNoticeTimer.current) clearTimeout(cartNoticeTimer.current);
  }, []);

  useEffect(() => {
    if (!stateHydrated) return;
    window.localStorage.setItem("smak-cart", JSON.stringify(cart));
  }, [cart, stateHydrated]);

  useEffect(() => {
    if (!stateHydrated) return;
    window.localStorage.setItem("smak-favorites", JSON.stringify(favorites));
  }, [favorites, stateHydrated]);

  useEffect(() => {
    if (!stateHydrated) return;
    window.localStorage.setItem("smak-address", address);
  }, [address, stateHydrated]);

  useEffect(() => {
    const overlayOpen = cartOpen || filterOpen || addressOpen;
    document.body.style.overflow = overlayOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [addressOpen, cartOpen, filterOpen]);

  useEffect(() => {
    function closeOverlays(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setCartOpen(false);
      setFilterOpen(false);
      setAddressOpen(false);
      setSearchDropdownOpen(false);
      setSearchModalOpen(false);
    }
    window.addEventListener("keydown", closeOverlays);
    return () => window.removeEventListener("keydown", closeOverlays);
  }, []);

  useEffect(() => {
    if (view !== "orders") return;
    let cancelled = false;
    queueMicrotask(() => setOrdersLoading(true));
    fetch("http://127.0.0.1:8000/orders")
      .then((response) => {
        if (!response.ok) throw new Error("Не вдалося завантажити замовлення");
        return response.json();
      })
      .then((data: OrderRecord[]) => {
        if (!cancelled) setOrders(data);
      })
      .catch(() => {
        if (!cancelled) setOrders([]);
      })
      .finally(() => {
        if (!cancelled) setOrdersLoading(false);
      });
    return () => { cancelled = true; };
  }, [view]);

  function toggleFavorite(id: number) {
    setFavorites((current) => current.includes(id) ? current.filter((favorite) => favorite !== id) : [...current, id]);
  }

  function selectCategory(categoryName: string) {
    setActiveCategory(categoryName);
    window.requestAnimationFrame(() => {
      restaurantsSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  function openRestaurant(restaurant: Restaurant) {
    const localizedRestaurant = localizeRestaurant(restaurant);
    const categoryMenu = dishes.filter((dish) => dish.category === localizedRestaurant.category);
    setSelectedRestaurant(localizedRestaurant);
    setMenuDishes(categoryMenu);
    setView("restaurant");
    fetch(`http://127.0.0.1:8000/dishes?restaurant_id=${localizedRestaurant.id}`)
      .then((response) => response.ok ? response.json() : [])
      .then((data: typeof dishes) => {
        const backendDishes = Array.isArray(data) ? data.map(localizeDish) : [];
        const mergedMenu = [
          ...backendDishes,
          ...categoryMenu.filter((dish) => !backendDishes.some((menuDish) => menuDish.name === dish.name)),
        ];
        setMenuDishes(mergedMenu.length ? mergedMenu : categoryMenu);
      })
      .catch(() => setMenuDishes(categoryMenu));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function addToCart(dish = dishes[0]) {
    setCart((current) => {
      const existing = current.find((item) => item.id === dish.id);
      if (existing) return current.map((item) => item.id === dish.id ? { ...item, quantity: item.quantity + 1 } : item);
      return [...current, { id: dish.id, name: dish.name, price: dish.price, quantity: 1, image: dish.image }];
    });
    setAddedDishId(dish.id);
    setCartNotice(dish.name);
    if (cartNoticeTimer.current) clearTimeout(cartNoticeTimer.current);
    cartNoticeTimer.current = setTimeout(() => {
      setAddedDishId(null);
      setCartNotice("");
      cartNoticeTimer.current = null;
    }, 2200);
  }

  function changeQuantity(id: number, delta: number) {
    setCart((current) => current
      .map((item) => item.id === id ? { ...item, quantity: item.quantity + delta } : item)
      .filter((item) => item.quantity > 0));
  }

  function openCheckout() {
    if (!cart.length) return;
    setCartOpen(false);
    setOrderError("");
    setView("checkout");
  }

  function openCatalogSearch() {
    if (view !== "catalog") {
      setSearchModalOpen(true);
      setSearchDropdownOpen(true);
      queueMicrotask(() => searchModalInputRef.current?.focus());
      return;
    }
    setSearchDropdownOpen(true);
    document.getElementById("catalog-search")?.scrollIntoView({ behavior: "smooth", block: "center" });
    window.setTimeout(() => searchInputRef.current?.focus(), 250);
  }

  function closeSearchSuggestions() {
    setSearchDropdownOpen(false);
    setSearchModalOpen(false);
    setHighlightedSearchIndex(-1);
  }

  function clearSearch() {
    setQuery("");
    setSubmittedQuery("");
    setSubmittedResultsQuery("");
    setSubmittedSearchResults(emptySearchResults);
    setSearchResults(emptySearchResults);
    setSearchError("");
    setSearchErrorQuery("");
    setSearchLoading(false);
    setActiveCategory("Усі");
    setSearchDropdownOpen(false);
    setSearchModalOpen(false);
    if (window.location.search) window.history.pushState({}, "", window.location.pathname);
  }

  function updateSearchQuery(value: string) {
    setQuery(value);
    setSearchLoading(Boolean(value.trim()));
    setSearchError("");
    setSearchErrorQuery("");
    setSearchDropdownOpen(Boolean(value.trim()));
    setHighlightedSearchIndex(-1);
    if (!value.trim()) {
      setSearchLoading(false);
      setSearchError("");
      setSearchErrorQuery("");
      setSearchResults(emptySearchResults);
      setSearchResultsQuery("");
    }
  }

  function submitSearch() {
    const normalized = query.trim();
    if (!normalized) return;
    setQuery(normalized);
    setSubmittedQuery(normalized);
    setSubmittedSearchResults(searchResultsQuery === normalized ? searchResults : emptySearchResults);
    setSubmittedResultsQuery(searchResultsQuery === normalized ? normalized : "");
    setActiveCategory("Усі");
    setSearchDropdownOpen(false);
    setSearchModalOpen(false);
    setHighlightedSearchIndex(-1);
    setView("catalog");
    window.history.pushState({}, "", `/?search=${encodeURIComponent(normalized)}`);
    setSearchError("");
    setSearchErrorQuery("");
    setSearchLoading(true);
    setSearchUrlRevision((revision) => revision + 1);
    window.setTimeout(() => document.getElementById("catalog-search-results")?.scrollIntoView({ behavior: "smooth", block: "start" }), 0);
  }

  function selectSearchOption(option: SearchOption) {
    setSearchDropdownOpen(false);
    setSearchModalOpen(false);
    setHighlightedSearchIndex(-1);
    if (option.type === "category") {
      setQuery("");
      setSearchLoading(false);
      setSearchError("");
      setSearchErrorQuery("");
      setSubmittedQuery("");
      setSubmittedSearchResults(emptySearchResults);
      setSubmittedResultsQuery("");
      selectCategory(option.value);
      if (window.location.search) window.history.pushState({}, "", window.location.pathname);
      setView("catalog");
      return;
    }

    if (option.type === "restaurant") {
      setSubmittedQuery("");
      setQuery("");
      setSearchLoading(false);
      setSearchError("");
      setSearchErrorQuery("");
      setSubmittedSearchResults(emptySearchResults);
      setSubmittedResultsQuery("");
      if (window.location.search) window.history.pushState({}, "", window.location.pathname);
      openRestaurant(option.value);
      return;
    }

    const restaurant = restaurants.find((item) => item.id === option.value.restaurant_id || item.name === option.value.restaurant_name);
    setSubmittedQuery("");
    setQuery("");
    setSearchLoading(false);
    setSearchError("");
    setSearchErrorQuery("");
    setSubmittedSearchResults(emptySearchResults);
    setSubmittedResultsQuery("");
    if (window.location.search) window.history.pushState({}, "", window.location.pathname);
    if (restaurant) {
      openRestaurant(restaurant);
      return;
    }
    fetch(`http://127.0.0.1:8000/restaurants/${option.value.restaurant_id}`)
      .then((response) => {
        if (!response.ok) throw new Error("Не вдалося відкрити заклад.");
        return response.json() as Promise<Restaurant>;
      })
      .then(openRestaurant)
      .catch((error: unknown) => setSearchError(error instanceof Error ? error.message : "Не вдалося відкрити заклад."));
  }

  async function placeOrder(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!cart.length) return;
    if (!customerName.trim() || !phone.trim()) {
      setOrderError("Вкажіть ім’я та номер телефону");
      return;
    }

    setSubmitting(true);
    setOrderError("");
    try {
      const response = await fetch("http://127.0.0.1:8000/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_name: customerName.trim(),
          address,
          items: cart.map((item) => ({
            dish_id: item.id,
            name: item.name,
            price: item.price,
            quantity: item.quantity,
          })),
        }),
      });
      if (!response.ok) throw new Error("Не вдалося оформити замовлення");
      await response.json();
      setCart([]);
      setOrderPlaced(true);
      setView("orders");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setOrderError("Сервіс тимчасово недоступний. Спробуйте ще раз.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="app-shell">
      {cartNotice && (
        <div className="cart-toast" role="status" aria-live="polite" aria-atomic="true">
          <span className="cart-toast-check"><Check size={22} strokeWidth={3} /></span>
          <span><strong>Додано до кошика</strong><small>{cartNotice}</small></span>
        </div>
      )}
      <header className="topbar">
        <button className="brand" type="button" onClick={() => setView("catalog")} aria-label="Smak — головна">
          <span className="brand-mark"><Store size={20} strokeWidth={2.4} /></span>
          <span>smak</span>
        </button>
        <button className="location-button" type="button" aria-label="Змінити адресу доставки" onClick={() => { setAddressDraft(address); setAddressOpen(true); }}>
          <span className="location-icon"><MapPin size={18} /></span>
          <span className="location-copy"><small>Доставка сюди</small><strong>{address}</strong></span>
          <ChevronDown size={17} className="chevron" />
        </button>
        <nav className="header-actions" aria-label="Навігація">
          <button className="round-button desktop-search" type="button" aria-label="Пошук" onClick={openCatalogSearch}>
            <Search size={19} />
          </button>
          <button className="round-button" type="button" aria-label="Обране" onClick={() => setView("favorites")}><Heart size={19} /></button>
          <button className="round-button" type="button" aria-label="Замовлення" onClick={() => setView("orders")}><PackageCheck size={19} /></button>
          <button className="round-button" type="button" aria-label="Профіль" onClick={() => setView("profile")}><UserRound size={19} /></button>
          <button className="cart-button" type="button" onClick={() => setCartOpen(true)} aria-label="Відкрити кошик">
            <ShoppingBag size={19} /><span>Кошик</span><b>{cartCount}</b>
          </button>
        </nav>
      </header>

      {view === "catalog" && (
        <main>
          <section className="hero">
            <div className="hero-copy">
              <p className="eyebrow">Доставка до 30 хвилин</p>
              <h1>Смачно.<br />Близько.<br /><span>Вчасно.</span></h1>
              <div id="catalog-search">
                <SearchPanel
                  className="hero-search-panel"
                  query={query}
                  results={searchResults}
                  isOpen={searchDropdownOpen}
                  isLoading={searchLoading}
                  error={searchError}
                  highlightedIndex={highlightedSearchIndex}
                  inputRef={searchInputRef}
                  onQueryChange={updateSearchQuery}
                  onSubmit={submitSearch}
                  onFocus={() => setSearchDropdownOpen(true)}
                  onClear={clearSearch}
                  onClose={closeSearchSuggestions}
                  onHighlight={setHighlightedSearchIndex}
                  onSelect={selectSearchOption}
                />
              </div>
            </div>
            <div className="hero-art" aria-hidden="true">
              <div className="hero-plate"><img src="https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=900&q=85" alt="" /></div>
              <div className="floating-card floating-rating"><Star size={14} fill="currentColor" /><strong>4.9</strong><span>топ заклади</span></div>
              <div className="floating-card floating-time"><span className="floating-icon"><Bike size={16} /></span><span><strong>24 хв</strong><small>середня доставка</small></span></div>
            </div>
          </section>

          {submittedQuery && (
            <section className="catalog-search-results" id="catalog-search-results" aria-live="polite">
              <div className="section-heading search-results-heading">
                <div><p className="eyebrow dark">Пошук у каталозі</p><h2>Результати пошуку: {submittedQuery}</h2><p className="search-result-count">{submittedResultsQuery !== submittedQuery && searchErrorQuery !== submittedQuery ? "Шукаємо…" : `${searchResultCount} результатів`}</p></div>
                <button className="text-link" type="button" onClick={clearSearch}>Очистити пошук <X size={15} /></button>
              </div>
              {submittedResultsQuery !== submittedQuery && searchErrorQuery !== submittedQuery ? <p className="search-results-feedback"><span className="search-spinner" />Шукаємо…</p> : searchError && searchErrorQuery === submittedQuery ? (
                <p className="search-results-feedback search-feedback-error">{searchError}</p>
              ) : searchResultCount === 0 ? (
                <p className="search-results-feedback">За вашим запитом нічого не знайдено</p>
              ) : displayedSearchResults.dishes.length > 0 ? (
                <div className="search-results-dishes">
                  {displayedSearchResults.dishes.map((dish) => (
                    <article className="search-result-dish" key={dish.id}>
                      <button type="button" className="search-result-dish-main" onClick={() => selectSearchOption({ type: "dish", value: dish })}>
                        <img src={dish.image} alt="" /><span><small>{restaurantNameTranslations[dish.restaurant_name] ?? dish.restaurant_name} · {dish.category}</small><strong>{dishNameTranslations[dish.name] ?? dish.name}</strong><b>{dish.price} ₴</b></span>
                      </button>
                      <button type="button" className="search-result-dish-add" onClick={() => addToCart(dish)} aria-label={`Додати ${dish.name} до кошика`}><Plus size={19} /></button>
                    </article>
                  ))}
                </div>
              ) : null}
            </section>
          )}

          <section className="quick-actions" aria-label="Швидкі дії">
            <button type="button" onClick={() => selectCategory("Усі")}><span className="quick-icon"><LocateFixed size={20} /></span><span><strong>Поруч зі мною</strong><small>Перевірено адресу</small></span></button>
            <button type="button" onClick={() => selectCategory("Здорове")}><span className="quick-icon lime"><Leaf size={20} /></span><span><strong>Здоровий вибір</strong><small>Свіже та збалансовано</small></span></button>
            <button type="button" onClick={() => selectCategory("Десерти")}><span className="quick-icon peach"><Clock3 size={20} /></span><span><strong>Швидка доставка</strong><small>До 30 хвилин</small></span></button>
          </section>

          <section className="categories-section">
            <div className="section-heading"><div><p className="eyebrow dark">Меню на кожен смак</p><h2>Що замовляємо?</h2></div></div>
            <div className="categories">
              {categories.map((category) => (
                <button className={`category ${activeCategory === category.name ? "active" : ""}`} type="button" key={category.name} aria-pressed={activeCategory === category.name} onClick={() => selectCategory(category.name)}>
                  <span className="category-icon"><category.icon size={27} strokeWidth={1.8} /></span>
                  <span>{category.name}</span>
                </button>
              ))}
            </div>
          </section>

          <section className="promos">
            <article className="promo promo-peach">
              <div className="promo-copy"><span className="promo-label">Пропозиція тижня</span><h3>Знижка −30% на перше замовлення</h3><button type="button" onClick={() => selectCategory("Піца")}>Обрати піцу <ArrowRight size={15} /></button></div>
              <img src="https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=700&q=85" alt="Піца" />
            </article>
            <article className="promo promo-blue">
              <div className="promo-copy"><span className="promo-label">Безпечно і швидко</span><h3>Доставка від 49 ₴ у ваш район</h3><button type="button" onClick={() => selectCategory("Усі")}>До закладів <ArrowRight size={15} /></button></div>
              <div className="promo-route" aria-hidden="true"><span /><Bike size={58} /><span /></div>
            </article>
          </section>

          <section className="popular-dishes">
            <div className="section-heading"><div><p className="eyebrow dark">Замовляють зараз</p><h2>Популярні страви</h2></div><button className="text-link" type="button" onClick={() => selectCategory("Усі")}>Усі пропозиції <ArrowRight size={15} /></button></div>
            <div className="popular-dishes-grid">
              {dishes.map((dish) => (
                <article className="popular-dish" key={dish.id}>
                  <button className={addedDishId === dish.id ? "added" : ""} type="button" onClick={() => addToCart(dish)} aria-label={`Додати ${dish.name}`}>
                    <img src={dish.image} alt={dish.name} />
                    <span className="popular-dish-info"><small>{dish.category}</small><strong>{dish.name}</strong><b>{dish.price} ₴</b></span>
                    <span className="popular-dish-add">{addedDishId === dish.id ? <Check size={22} strokeWidth={3} /> : <Plus size={21} />}</span>
                  </button>
                </article>
              ))}
            </div>
          </section>

          <section className="editorial-grid" aria-label="Добірки">
            <article className="editorial-card editorial-warm">
              <div><span>Для вечора</span><h3>Комфортна їжа та затишок вдома</h3><button type="button" onClick={() => selectCategory("Бургери")}>Подивитися <ArrowRight size={14} /></button></div>
              <img src="https://images.unsplash.com/photo-1565299507177-b0ac66763828?auto=format&fit=crop&w=700&q=85" alt="Страви для вечора" />
            </article>
            <article className="editorial-card editorial-cool">
              <div><span>Легко і свіже</span><h3>Збалансовані обіди на кожен день</h3><button type="button" onClick={() => selectCategory("Здорове")}>До здорового меню <ArrowRight size={14} /></button></div>
              <img src="https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=700&q=85" alt="Здорові страви" />
            </article>
          </section>

          <section className="restaurants-section" ref={restaurantsSectionRef}>
            <div className="section-heading restaurants-heading">
              <div><p className="eyebrow dark">Популярне поруч</p><h2>Заклади у вашому районі</h2></div>
              <button className={`filter-button ${(freeDeliveryOnly || highRatingOnly || sortBy !== "popular") ? "active" : ""}`} type="button" onClick={() => setFilterOpen(true)}><SlidersHorizontal size={17} /><span>Фільтри</span>{(freeDeliveryOnly || highRatingOnly || sortBy !== "popular") && <b />}</button>
            </div>
            {visibleRestaurants.length ? (
              <div className="restaurants">
                {visibleRestaurants.map((restaurant) => (
                  <article className="restaurant-card" key={restaurant.id}>
                    <button className="restaurant-image" type="button" onClick={() => openRestaurant(restaurant)} aria-label={`Відкрити ${restaurant.name}`}>
                      <img src={restaurant.image} alt="" />
                      {restaurant.badge && <span className="restaurant-badge"><BadgeCheck size={13} />{restaurant.badge}</span>}
                      <span className="delivery-badge"><Clock3 size={12} />{restaurant.time}</span>
                    </button>
                    <button className={`favorite ${favorites.includes(restaurant.id) ? "active" : ""}`} type="button" onClick={() => toggleFavorite(restaurant.id)} aria-label={`Додати ${restaurant.name} в обране`}>
                      <Heart size={17} fill={favorites.includes(restaurant.id) ? "currentColor" : "none"} />
                    </button>
                    <div className="restaurant-info">
                      <button className="restaurant-title" type="button" onClick={() => openRestaurant(restaurant)}><h3>{restaurant.name}</h3></button>
                      <div className="restaurant-meta">
                        <strong><Star size={12} fill="currentColor" />{restaurant.rating}</strong>
                        <span>{restaurant.reviews}</span><i />
                        <span>{restaurant.category}</span>
                      </div>
                      <div className="restaurant-footer"><span>{restaurant.fee}</span><button type="button" onClick={() => openRestaurant(restaurant)}>Обрати <ArrowRight size={14} /></button></div>
                    </div>
                  </article>
                ))}
              </div>
            ) : !submittedQuery ? (
              <div className="no-results"><Search size={26} /><h3>Нічого не знайдено</h3><p>Спробуйте іншу назву або категорію</p>              <button type="button" onClick={() => { setQuery(""); setActiveCategory("Усі"); setFreeDeliveryOnly(false); setHighRatingOnly(false); }}>Скинути пошук</button></div>
            ) : null}
          </section>

          <section className="benefits-section" aria-label="Переваги доставки">
            <article><span><Clock3 size={21} /></span><div><strong>Швидка доставка</strong><p>Середній час доставки 24 хвилини</p></div></article>
            <article><span><BadgeCheck size={21} /></span><div><strong>Перевірені заклади</strong><p>Тільки якісні кухні й перевірені відгуки</p></div></article>
            <article><span><Bike size={21} /></span><div><strong>Зручне відстеження</strong><p>Статус кур’єра видно в реальному часі</p></div></article>
          </section>

          <section className="app-banner">
            <div className="app-banner-copy">
              <p className="eyebrow">Smak у телефоні</p>
              <h2>Їжа поруч завжди.<br /><span>Навіть у дорозі.</span></h2>
              <p>Зберігайте адреси, обране й замовлення в одному місці.</p>
              <div className="app-store-row">
                <button type="button"><span>Завантажити для</span><strong>iOS</strong></button>
                <button type="button"><span>Доступно для</span><strong>Android</strong></button>
              </div>
            </div>
            <div className="app-banner-art" aria-hidden="true">
              <div className="phone-card phone-main"><span className="phone-notch" /><div className="phone-status"><b>smak</b><MapPin size={12} /></div><div className="phone-search"><Search size={11} /><span>Що замовляємо?</span></div><div className="phone-food"><img src="https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=500&q=85" alt="" /></div><div className="phone-dots"><span /><span /><span /></div></div>
              <div className="phone-card phone-small"><Bike size={24} /><strong>24 хв</strong><small>Кур’єр у дорозі</small></div>
            </div>
          </section>

          <footer className="site-footer">
            <div className="footer-brand"><span className="brand-mark"><Store size={18} /></span><strong>smak</strong></div>
            <nav aria-label="Додаткові посилання"><button type="button">Про Smak</button><button type="button">Для закладів</button><button type="button">Для кур’єрів</button><button type="button">Допомога</button></nav>
            <p>© 2026 Smak. Буськ та околиці.</p>
          </footer>
        </main>
      )}

      {view === "restaurant" && (
        <main className="restaurant-page">
          <button className="back-button" type="button" onClick={() => setView("catalog")}><ArrowLeft size={18} />Назад до закладів</button>
          <section className="restaurant-hero" style={{ "--restaurant-accent": selectedRestaurant.accent } as React.CSSProperties}>
            <img src={selectedRestaurant.image} alt={selectedRestaurant.name} />
            <div className="restaurant-hero-copy">
              <span className="restaurant-status"><span />Відкрито зараз</span>
              <h1>{selectedRestaurant.name}</h1>
              <div className="restaurant-hero-meta"><strong><Star size={15} fill="currentColor" />{selectedRestaurant.rating}</strong><span>{selectedRestaurant.reviews} відгуків</span><i /><span>{selectedRestaurant.time}</span><i /><span>{selectedRestaurant.fee}</span></div>
            </div>
          </section>
          <section className="menu-section">
            <div className="section-heading"><div><p className="eyebrow dark">Меню закладу</p><h2>Популярні страви</h2></div></div>
            <div className="dishes">
              {menuDishes.map((dish) => (
                <article className="dish-card" key={dish.id}>
                  <img src={dish.image} alt={dish.name} />
                  <div><h3>{dish.name}</h3><p>Фірмова страва · 390 г</p><div><strong>{dish.price} ₴</strong><button className={addedDishId === dish.id ? "added" : ""} type="button" onClick={() => addToCart(dish)} aria-label={`Додати ${dish.name}`}>{addedDishId === dish.id ? <Check size={22} strokeWidth={3} /> : <Plus size={21} />}</button></div></div>
                </article>
              ))}
            </div>
          </section>
        </main>
      )}

      {view === "orders" && (
        <main className="orders-page">
          <button className="back-button" type="button" onClick={() => setView("catalog")}><ArrowLeft size={18} />До каталогу</button>
          <section className="orders-heading"><p className="eyebrow dark">Особистий кабінет</p><h1>Мої замовлення</h1></section>
          {ordersLoading ? (
            <div className="orders-empty"><PackageCheck size={42} /><h2>Завантажуємо замовлення…</h2></div>
          ) : (orderPlaced || orders.length > 0) ? (
            <section className="active-order">
              <div className="active-order-status"><span className="status-icon"><Bike size={26} /></span><div><small>Замовлення №{orders[0]?.number || "SM2408"}</small><h2>Кур’єр уже прямує до вас</h2><p>Орієнтовно за 24 хвилини</p></div></div>
              <div className="tracking">
                <div className="tracking-line"><span /></div>
                <div className="tracking-step complete"><span><BadgeCheck size={15} /></span><strong>Прийнято</strong><small>12:31</small></div>
                <div className="tracking-step complete"><span><Store size={15} /></span><strong>Готується</strong><small>12:36</small></div>
                <div className="tracking-step current"><span><Bike size={15} /></span><strong>В дорозі</strong><small>Зараз</small></div>
                <div className="tracking-step"><span><HomeIcon size={15} /></span><strong>Доставлено</strong><small>—</small></div>
              </div>
            </section>
          ) : (
            <div className="orders-empty"><PackageCheck size={42} /><h2>Активних замовлень немає</h2><p>Тут з’явиться статус нового замовлення</p><button type="button" onClick={() => setView("catalog")}>Вибрати їжу</button></div>
          )}
        </main>
      )}

      {view === "favorites" && (
        <main className="favorites-page">
          <button className="back-button" type="button" onClick={() => setView("catalog")}><ArrowLeft size={18} />До каталогу</button>
          <section className="orders-heading"><p className="eyebrow dark">Збережене</p><h1>Обране</h1></section>
          {favorites.length ? (
            <div className="restaurants">
              {restaurants.filter((restaurant) => favorites.includes(restaurant.id)).map((restaurant) => (
                <article className="restaurant-card" key={restaurant.id}>
                  <button className="restaurant-image" type="button" onClick={() => openRestaurant(restaurant)}>
                    <img src={restaurant.image} alt="" />
                    <span className="delivery-badge"><Clock3 size={12} />{restaurant.time}</span>
                  </button>
                  <button className="favorite active" type="button" onClick={() => toggleFavorite(restaurant.id)} aria-label="Видалити з обраного">
                    <Heart size={17} fill="currentColor" />
                  </button>
                  <div className="restaurant-info">
                    <button className="restaurant-title" type="button" onClick={() => openRestaurant(restaurant)}><h3>{restaurant.name}</h3></button>
                    <div className="restaurant-meta"><strong><Star size={12} fill="currentColor" />{restaurant.rating}</strong><span>{restaurant.reviews}</span><i /><span>{restaurant.category}</span></div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="orders-empty"><Heart size={42} /><h2>Ще немає обраних закладів</h2><p>Зберігайте улюблені місця натисканням на сердечко</p><button type="button" onClick={() => setView("catalog")}>Переглянути заклади</button></div>
          )}
        </main>
      )}

      {view === "checkout" && (
        <main className="checkout-page">
          <button className="back-button" type="button" onClick={() => setView("catalog")}><ArrowLeft size={18} />До каталогу</button>
          <section className="orders-heading"><p className="eyebrow dark">Оформлення</p><h1>Контактні дані та оплата</h1></section>
          <form className="checkout-layout" onSubmit={placeOrder}>
            <div className="checkout-main">
              <section className="checkout-card">
                <div className="checkout-card-heading"><span>1</span><div><small>Контакти</small><h2>Кому доставити</h2></div></div>
                <div className="checkout-fields">
                  <label><span>Ім’я та прізвище</span><div className="input-wrap"><UserRoundCheck size={18} /><input value={customerName} onChange={(event) => setCustomerName(event.target.value)} placeholder="Наприклад, Марія Коваль" /></div></label>
                  <label><span>Номер телефону</span><div className="input-wrap"><Phone size={18} /><input value={phone} onChange={(event) => setPhone(event.target.value)} inputMode="tel" placeholder="+380 00 000 00 00" /></div></label>
                </div>
              </section>
              <section className="checkout-card">
                <div className="checkout-card-heading"><span>2</span><div><small>Адреса</small><h2>Куди доставити</h2></div></div>
                <button className="checkout-address" type="button" onClick={() => { setAddressDraft(address); setAddressOpen(true); }}><MapPin size={20} /><span><small>Адреса доставки</small><strong>{address}</strong></span><ChevronDown size={18} /></button>
              </section>
              <section className="checkout-card">
                <div className="checkout-card-heading"><span>3</span><div><small>Оплата</small><h2>Спосіб оплати</h2></div></div>
                <div className="payment-options">
                  <button className={payment === "cash" ? "active" : ""} type="button" onClick={() => setPayment("cash")}><span><Store size={20} /></span><strong>Готівкою</strong><small>Кур’єру при отриманні</small></button>
                  <button className={payment === "card" ? "active" : ""} type="button" onClick={() => setPayment("card")}><span><CreditCard size={20} /></span><strong>Карткою</strong><small>Онлайн-оплата</small></button>
                </div>
              </section>
            </div>
            <aside className="checkout-summary">
              <h2>Ваше замовлення</h2>
              {cart.map((item) => <div className="checkout-item" key={item.id}><img src={item.image} alt="" /><div><strong>{item.name}</strong><small>{item.quantity} × {item.price} ₴</small></div><b>{item.price * item.quantity} ₴</b></div>)}
              <div className="cart-summary checkout-totals"><div><span>Сума</span><strong>{subtotal} ₴</strong></div><div><span>Доставка</span><strong>{deliveryFee === 0 ? "Безкоштовно" : `${deliveryFee} ₴`}</strong></div><div className="cart-total"><span>До сплати</span><strong>{subtotal + deliveryFee} ₴</strong></div></div>
              {orderError && <p className="form-error">{orderError}</p>}
              <button className="checkout-submit" type="submit" disabled={submitting}>{submitting ? "Оформлюємо…" : "Підтвердити замовлення"}<ArrowRight size={17} /></button>
            </aside>
          </form>
        </main>
      )}

      {view === "profile" && (
        <main className="profile-page">
          <button className="back-button" type="button" onClick={() => setView("catalog")}><ArrowLeft size={18} />До каталогу</button>
          <section className="orders-heading"><p className="eyebrow dark">Особистий кабінет</p><h1>Профіль</h1></section>
          <div className="profile-layout">
            <section className="profile-card">
              <div className="profile-avatar"><UserRound size={32} /></div>
              <div><small>Клієнт Smak</small><h2>{customerName || "Гість"}</h2><p>{phone || "Телефон не вказано"}</p></div>
            </section>
            <section className="profile-menu">
              <button type="button" onClick={() => setView("orders")}><PackageCheck size={20} /><span><strong>Мої замовлення</strong><small>Історія та статус</small></span><ArrowRight size={18} /></button>
              <button type="button" onClick={() => setView("favorites")}><Heart size={20} /><span><strong>Обране</strong><small>{favorites.length} збережених закладів</small></span><ArrowRight size={18} /></button>
              <button type="button" onClick={() => { setAddressDraft(address); setAddressOpen(true); }}><MapPin size={20} /><span><strong>Адреси доставки</strong><small>{address}</small></span><ArrowRight size={18} /></button>
            </section>
          </div>
        </main>
      )}

      {searchModalOpen && view !== "catalog" && (
        <div className="search-modal-backdrop">
          <section className="search-modal search-panel-trigger" role="dialog" aria-modal="true" aria-label="Пошук страв і закладів">
            <div className="search-modal-heading"><div><p className="eyebrow dark">Знайдіть улюблене</p><h2>Пошук</h2></div><button type="button" aria-label="Закрити пошук" onClick={closeSearchSuggestions}><X size={20} /></button></div>
            <SearchPanel
              className="modal-search-panel"
              query={query}
              results={searchResults}
              isOpen={searchDropdownOpen}
              isLoading={searchLoading}
              error={searchError}
              highlightedIndex={highlightedSearchIndex}
              inputRef={searchModalInputRef}
              onQueryChange={updateSearchQuery}
              onSubmit={submitSearch}
              onFocus={() => setSearchDropdownOpen(true)}
              onClear={clearSearch}
              onClose={closeSearchSuggestions}
              onHighlight={setHighlightedSearchIndex}
              onSelect={selectSearchOption}
            />
          </section>
        </div>
      )}

      {cartOpen && (
        <>
          <button className="overlay" type="button" aria-label="Закрити кошик" onClick={() => setCartOpen(false)} />
          <aside className="cart-drawer" aria-label="Кошик">
            <div className="drawer-header"><div><p>Ваше замовлення</p><h2>Кошик <span>{cartCount}</span></h2></div><button type="button" onClick={() => setCartOpen(false)} aria-label="Закрити"><X size={20} /></button></div>
            {cart.length === 0 ? (
              <div className="cart-empty"><span><ShoppingBag size={38} /></span><h3>Кошик порожній</h3><p>Додайте щось смачне з найближчого закладу</p><button type="button" onClick={() => setCartOpen(false)}>До каталогу</button></div>
            ) : (
              <>
                <div className="cart-items">
                  {cart.map((item) => (
                    <article className="cart-item" key={item.id}>
                      <img src={item.image} alt={item.name} />
                      <div className="cart-item-copy"><h3>{item.name}</h3><strong>{item.price} ₴</strong></div>
                      <div className="quantity"><button type="button" onClick={() => changeQuantity(item.id, -1)} aria-label="Зменшити кількість"><Minus size={14} /></button><span>{item.quantity}</span><button type="button" onClick={() => changeQuantity(item.id, 1)} aria-label="Збільшити кількість"><Plus size={14} /></button></div>
                    </article>
                  ))}
                </div>
                <div className="cart-summary">
                  <div><span>Сума</span><strong>{subtotal} ₴</strong></div>
                  <div><span>Доставка</span><strong>{deliveryFee === 0 ? "Безкоштовно" : `${deliveryFee} ₴`}</strong></div>
                  <div className="cart-total"><span>До сплати</span><strong>{subtotal + deliveryFee} ₴</strong></div>
                  <button type="button" onClick={openCheckout}>Оформити замовлення <ArrowRight size={17} /></button>
                </div>
              </>
            )}
          </aside>
        </>
      )}

      {filterOpen && (
        <>
          <button className="overlay" type="button" aria-label="Закрити фільтри" onClick={() => setFilterOpen(false)} />
          <aside className="filter-drawer" aria-label="Фільтри закладів">
            <div className="filter-drawer-grip" aria-hidden="true" />
            <div className="drawer-header filter-drawer-header"><div><p>Підбір закладів</p><h2>Фільтри</h2></div><button type="button" onClick={() => setFilterOpen(false)} aria-label="Закрити"><X size={20} /></button></div>
            <div className="filter-body">
              <fieldset>
                <legend>Особливості</legend>
                <div className="filter-chips">
                  <label className={freeDeliveryOnly ? "selected" : ""}><input type="checkbox" checked={freeDeliveryOnly} onChange={(event) => setFreeDeliveryOnly(event.target.checked)} /><Bike size={16} /><span>Безкоштовна доставка</span></label>
                  <label className={highRatingOnly ? "selected" : ""}><input type="checkbox" checked={highRatingOnly} onChange={(event) => setHighRatingOnly(event.target.checked)} /><Star size={16} /><span>Рейтинг 4.8+</span></label>
                </div>
              </fieldset>
              <fieldset>
                <legend>Сортувати</legend>
                <div className="filter-sort">
                  <label className={sortBy === "popular" ? "selected" : ""}><input type="radio" name="sort" checked={sortBy === "popular"} onChange={() => setSortBy("popular")} /><span>Популярні</span><small>Рекомендовано</small></label>
                  <label className={sortBy === "rating" ? "selected" : ""}><input type="radio" name="sort" checked={sortBy === "rating"} onChange={() => setSortBy("rating")} /><span>За рейтингом</span><small>Спочатку найкращі</small></label>
                  <label className={sortBy === "time" ? "selected" : ""}><input type="radio" name="sort" checked={sortBy === "time"} onChange={() => setSortBy("time")} /><span>За часом</span><small>Найшвидші</small></label>
                </div>
              </fieldset>
            </div>
            <div className="filter-footer"><button type="button" onClick={() => { setFreeDeliveryOnly(false); setHighRatingOnly(false); setSortBy("popular"); }}>Скинути</button><button type="button" onClick={() => setFilterOpen(false)}>Показати {visibleRestaurants.length}</button></div>
          </aside>
        </>
      )}

      {addressOpen && (
        <>
          <button className="overlay" type="button" aria-label="Закрити адресу" onClick={() => setAddressOpen(false)} />
          <section className="address-modal" role="dialog" aria-modal="true" aria-label="Адреса доставки">
            <div className="drawer-header"><div><p>Доставка</p><h2>Адреса</h2></div><button type="button" onClick={() => setAddressOpen(false)} aria-label="Закрити"><X size={20} /></button></div>
            <div className="address-modal-body">
              <label><span>Місто, вулиця, будинок</span><div className="input-wrap"><MapPin size={18} /><input value={addressDraft} onChange={(event) => setAddressDraft(event.target.value)} placeholder="Буськ, вул. Львівська 5" /></div></label>
              <button type="button" disabled={!addressDraft.trim()} onClick={() => { setAddress(addressDraft.trim()); setAddressOpen(false); }}>Зберегти адресу <ArrowRight size={17} /></button>
            </div>
          </section>
        </>
      )}

      <nav className="mobile-nav" aria-label="Мобільна навігація">
        <button className={view === "catalog" ? "active" : ""} type="button" onClick={() => setView("catalog")}><HomeIcon size={20} /><span>Головна</span></button>
        <button type="button" onClick={openCatalogSearch}><Search size={20} /><span>Пошук</span></button>
        <button className={view === "orders" ? "active" : ""} type="button" onClick={() => setView("orders")}><PackageCheck size={20} /><span>Замовлення</span></button>
        <button className={view === "profile" ? "active" : ""} type="button" aria-label="Профіль" onClick={() => setView("profile")}><UserRound size={20} /><span>Профіль</span></button>
      </nav>
    </div>
  );
}
