import React, { createContext, useState, useEffect, useMemo, useCallback } from 'react';
import { useAuth } from '../hooks/useAuth';
import { products } from '../data/products';
import { getId, getValue, setValue, clearLegacySharedStorage } from '../utils/userStorage';
import {
  validateCartQuantityAddition,
  validateCartQuantityUpdate,
  getMaxPurchaseQuantity,
} from '../utils/quantityLimits';
import { calculateSubtotal, calculateTotal, SHIPPING_MINOR_UNITS, TAX_RATE } from '../utils/formatPrice';

export const CartContext = createContext(undefined);

const CART_STORAGE_KEY = 'cart';

function sanitizeStoredCart(rawItems) {
  if (!Array.isArray(rawItems)) return { items: [], cleaned: true };
  const valid = [];
  const seenIds = new Set();
  let cleaned = false;

  for (const entry of rawItems) {
    if (!entry || !entry.product || typeof entry.product.id !== 'string') {
      cleaned = true;
      continue;
    }
    // Strictly validate against authoritative catalog (prevents forged prices or non-existent IDs)
    const catalogProduct = products.find((p) => p.id === entry.product.id);
    if (!catalogProduct || seenIds.has(catalogProduct.id)) {
      cleaned = true;
      continue;
    }
    seenIds.add(catalogProduct.id);
    const maxQty = getMaxPurchaseQuantity(catalogProduct);
    const rawQty = Math.floor(Number(entry.quantity) || 1);
    const qty = Math.min(maxQty, Math.max(1, rawQty));
    if (qty !== entry.quantity || entry.product.price !== catalogProduct.price) {
      cleaned = true;
    }
    valid.push({ product: catalogProduct, quantity: qty });
  }
  return { items: valid, cleaned };
}

export const CartProvider = ({ children }) => {
  const { user } = useAuth();
  const activeUserId = getId(user);

  const [cartState, setCartState] = useState({
    userId: null,
    items: [],
  });

  // Synchronize active cart state whenever authenticated user changes (login / logout / switch user)
  useEffect(() => {
    clearLegacySharedStorage();
    if (!activeUserId) {
      setCartState({ userId: null, items: [] });
      return;
    }
    const stored = getValue(activeUserId, CART_STORAGE_KEY, []);
    const { items: sanitized, cleaned } = sanitizeStoredCart(stored);
    if (cleaned) {
      setValue(activeUserId, CART_STORAGE_KEY, sanitized);
    }
    setCartState({ userId: activeUserId, items: sanitized });
  }, [activeUserId]);

  // Derived active items: immediately empty when logged out or while transitioning users
  const items = useMemo(() => {
    if (!activeUserId || cartState.userId !== activeUserId) {
      return [];
    }
    return cartState.items;
  }, [activeUserId, cartState]);

  const getItemQuantity = useCallback(
    (productId) => {
      const found = items.find((item) => item.product.id === productId);
      return found ? found.quantity : 0;
    },
    [items]
  );

  const addItem = useCallback(
    (product, quantity = 1) => {
      if (!activeUserId || !product) {
        return {
          success: false,
          reason: 'UNAUTHENTICATED',
          message: 'Please sign in to add items to your cart.',
        };
      }

      const currentItems = cartState.userId === activeUserId ? cartState.items : [];
      const existingIndex = currentItems.findIndex((item) => item.product.id === product.id);
      const currentQty = existingIndex > -1 ? currentItems[existingIndex].quantity : 0;

      const validation = validateCartQuantityAddition(product, currentQty, quantity);
      if (!validation.allowed) {
        return {
          success: false,
          ...validation,
        };
      }

      let nextItems;
      if (existingIndex > -1) {
        nextItems = [...currentItems];
        nextItems[existingIndex] = {
          ...nextItems[existingIndex],
          product,
          quantity: validation.finalQty,
        };
      } else {
        nextItems = [...currentItems, { product, quantity: validation.finalQty }];
      }

      setCartState({ userId: activeUserId, items: nextItems });
      setValue(activeUserId, CART_STORAGE_KEY, nextItems);

      return {
        success: true,
        ...validation,
      };
    },
    [activeUserId, cartState]
  );

  const removeItem = useCallback(
    (productId) => {
      if (!activeUserId) return;
      const currentItems = cartState.userId === activeUserId ? cartState.items : [];
      const nextItems = currentItems.filter((item) => item.product.id !== productId);
      setCartState({ userId: activeUserId, items: nextItems });
      setValue(activeUserId, CART_STORAGE_KEY, nextItems);
    },
    [activeUserId, cartState]
  );

  const updateQuantity = useCallback(
    (productId, quantity) => {
      if (!activeUserId) {
        return { success: false, reason: 'UNAUTHENTICATED', message: 'Authentication required.' };
      }
      const currentItems = cartState.userId === activeUserId ? cartState.items : [];
      const existing = currentItems.find((item) => item.product.id === productId);
      if (!existing) {
        return { success: false, reason: 'NOT_FOUND', message: 'Item not found in cart.' };
      }

      if (quantity <= 0) {
        const nextItems = currentItems.filter((item) => item.product.id !== productId);
        setCartState({ userId: activeUserId, items: nextItems });
        setValue(activeUserId, CART_STORAGE_KEY, nextItems);
        return { success: true, reason: 'REMOVED', finalQty: 0 };
      }

      const validation = validateCartQuantityUpdate(existing.product, quantity);
      if (!validation.allowed) {
        return {
          success: false,
          ...validation,
        };
      }

      const nextItems = currentItems.map((item) =>
        item.product.id === productId ? { ...item, quantity: validation.clampedQty } : item
      );
      setCartState({ userId: activeUserId, items: nextItems });
      setValue(activeUserId, CART_STORAGE_KEY, nextItems);

      return {
        success: true,
        finalQty: validation.clampedQty,
        maxQty: validation.maxQty,
      };
    },
    [activeUserId, cartState]
  );

  const clearCart = useCallback(() => {
    if (!activeUserId) {
      setCartState({ userId: null, items: [] });
      return;
    }
    setCartState({ userId: activeUserId, items: [] });
    setValue(activeUserId, CART_STORAGE_KEY, []);
  }, [activeUserId]);

  // D-04: count total quantities rather than distinct products
  const totalItems = useMemo(() => {
    return items.reduce((sum, item) => sum + item.quantity, 0);
  }, [items]);

  // D-02: integer minor units arithmetic
  const subtotal = useMemo(() => {
    return calculateSubtotal(items);
  }, [items]);

  const shipping = SHIPPING_MINOR_UNITS;
  const tax = Math.round(subtotal * TAX_RATE);
  const total = useMemo(() => calculateTotal(subtotal), [subtotal]);
  const notice = 'Shipping and tax are not included in this version.';

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        getItemQuantity,
        totalItems,
        subtotal,
        shipping,
        tax,
        total,
        notice,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};
