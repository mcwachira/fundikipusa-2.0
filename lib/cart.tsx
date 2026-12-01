"use client"

import { Store } from "@tanstack/store"
import { useStore } from "@tanstack/react-store"
import { useEffect } from "react"

export type CartItem = {
  key: string
  product_id: string
  slug: string
  name: string
  variant_id: string | null
  variant_name: string | null
  variant_sku: string | null
  unit_price: number
  currency: string
  image: string
  stock: number
  quantity: number
  options: Record<string, string>
}

export type CartItemInput = Omit<CartItem, "key">
type CartState = { items: CartItem[]; hydrated: boolean }

const STORAGE_KEY = "fk-cart"
const MAX_LINE_QUANTITY = 20

export const cartStore = new Store<CartState>({ items: [], hydrated: false })

function createCartKey(productId: string, variantId: string | null) {
  return `${productId}:variant:${variantId ?? "none"}`
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

function normalizeOptions(value: unknown): Record<string, string> | null {
  if (!isRecord(value)) return null
  const options: Record<string, string> = {}
  for (const [name, selected] of Object.entries(value)) {
    if (!name.trim() || typeof selected !== "string" || !selected.trim()) return null
    options[name] = selected
  }
  return options
}

function canonical(item: CartItemInput, quantity: number): CartItem {
  return { ...item, key: createCartKey(item.product_id, item.variant_id), quantity }
}

function parseItem(candidate: unknown): CartItemInput | null {
  if (!isRecord(candidate)) return null
  const legacy = typeof candidate.unit_price !== "number"
  const options = normalizeOptions(candidate.options)
  const variantId = candidate.variant_id === undefined ? null : candidate.variant_id
  const price = legacy ? candidate.price_kes : candidate.unit_price
  const currency = candidate.currency ?? (legacy ? "KES" : undefined)

  // Old option-only cart records have no trustworthy variant identity; keep
  // compatible simple product lines and discard ambiguous variant lines.
  if (legacy && options && Object.keys(options).length > 0) return null
  if (
    typeof candidate.product_id !== "string" || !candidate.product_id ||
    typeof candidate.slug !== "string" || !candidate.slug ||
    typeof candidate.name !== "string" || !candidate.name ||
    typeof candidate.image !== "string" ||
    typeof price !== "number" || !Number.isFinite(price) || price < 0 ||
    typeof currency !== "string" || !/^[A-Z]{3}$/.test(currency) ||
    typeof candidate.stock !== "number" || !Number.isSafeInteger(candidate.stock) || candidate.stock < 0 ||
    typeof candidate.quantity !== "number" || !Number.isSafeInteger(candidate.quantity) || candidate.quantity < 1 ||
    !options ||
    (variantId !== null && (typeof variantId !== "string" || !variantId))
  ) return null

  return {
    product_id: candidate.product_id,
    slug: candidate.slug,
    name: candidate.name,
    variant_id: variantId as string | null,
    variant_name: typeof candidate.variant_name === "string" ? candidate.variant_name : null,
    variant_sku: typeof candidate.variant_sku === "string" ? candidate.variant_sku : null,
    unit_price: price,
    currency,
    image: candidate.image,
    stock: candidate.stock,
    quantity: candidate.quantity,
    options,
  }
}

function sanitizeCartItems(value: unknown): CartItem[] {
  if (!Array.isArray(value)) return []
  const items = new Map<string, CartItem>()
  for (const candidate of value) {
    const item = parseItem(candidate)
    if (!item) continue
    const key = createCartKey(item.product_id, item.variant_id)
    const existing = items.get(key)
    const max = Math.max(1, Math.min(MAX_LINE_QUANTITY, item.stock))
    const quantity = Math.min(max, (existing?.quantity ?? 0) + item.quantity)
    if (quantity > 0) items.set(key, canonical(item, quantity))
  }
  return Array.from(items.values())
}

function persistCart(items: CartItem[]) {
  if (typeof window === "undefined") return
  try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items)) } catch { /* in-memory cart remains usable */ }
}

export function hydrateCart() {
  if (typeof window === "undefined" || cartStore.state.hydrated) return
  let items: CartItem[] = []
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    items = saved ? sanitizeCartItems(JSON.parse(saved) as unknown) : []
  } catch {
    try { window.localStorage.removeItem(STORAGE_KEY) } catch { /* ignore storage failures */ }
  }
  cartStore.setState((state) => ({ ...state, items, hydrated: true }))
  persistCart(items)
}

export function addToCart(input: CartItemInput): boolean {
  const parsed = parseItem(input)
  if (!parsed || parsed.stock < 1 || input.quantity < 1 || !Number.isSafeInteger(input.quantity)) return false
  const key = createCartKey(parsed.product_id, parsed.variant_id)
  const existing = cartStore.state.items.find((item) => item.key === key)
  const nextQuantity = (existing?.quantity ?? 0) + parsed.quantity
  if (nextQuantity > Math.min(MAX_LINE_QUANTITY, parsed.stock)) return false
  cartStore.setState((state) => {
    const items = existing
      ? state.items.map((item) => item.key === key ? canonical(parsed, nextQuantity) : item)
      : [...state.items, canonical(parsed, parsed.quantity)]
    persistCart(items)
    return { ...state, items }
  })
  return true
}

export function setCartQuantity(key: string, quantity: number) {
  const item = cartStore.state.items.find((entry) => entry.key === key)
  if (!item) return
  const max = Math.min(MAX_LINE_QUANTITY, item.stock)
  if (max < 1) return
  const safe = Number.isFinite(quantity) ? Math.max(1, Math.min(max, Math.floor(quantity))) : 1
  cartStore.setState((state) => {
    const items = state.items.map((entry) => entry.key === key ? { ...entry, quantity: safe } : entry)
    persistCart(items)
    return { ...state, items }
  })
}

export function removeFromCart(key: string) {
  cartStore.setState((state) => {
    const items = state.items.filter((item) => item.key !== key)
    persistCart(items)
    return { ...state, items }
  })
}

export function clearCart() {
  cartStore.setState((state) => { persistCart([]); return { ...state, items: [] } })
}

export function useCart() {
  const items = useStore(cartStore, (state) => state.items)
  const hydrated = useStore(cartStore, (state) => state.hydrated)
  const count = items.reduce((total, item) => total + item.quantity, 0)
  const totalsByCurrency = items.reduce<Record<string, number>>((totals, item) => {
    totals[item.currency] = (totals[item.currency] ?? 0) + item.unit_price * item.quantity
    return totals
  }, {})
  return { items, count, totalsByCurrency, hydrated, add: addToCart, setQty: setCartQuantity, remove: removeFromCart, clear: clearCart }
}

export function CartHydration() {
  useEffect(() => { hydrateCart() }, [])
  return null
}
