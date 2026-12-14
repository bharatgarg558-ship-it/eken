import React, { createContext, useState, useEffect, useMemo, useCallback } from 'react';
import { useAuth } from '../hooks/useAuth';
import { products } from '../data/products';
import { getId, getValue, setValue, clearLegacySharedStorage } from '../utils/userStorage';

export const WishlistContext = createContext(undefined);

const WISHLIST_STORAGE_KEY = 'wishlist';

function sanitizeStoredWishlist(rawItems) {
  if (!Array.isArray(rawItems)) return { items: [], cleaned: true };
  const valid = [];
  const seenIds = new Set();
  let cleaned = false;

  for (const entry of rawItems) {
    if (!entry || !entry.product || typeof entry.product.id !== 'string') {
      cleaned = true;
      continue;
    }
    const catalogProduct = products.find((p) => p.id === entry.product.id);
    if (!catalogProduct || seenIds.has(catalogProduct.id)) {
      cleaned = true;
      continue;
    }
    seenIds.add(catalogProduct.id);
    if (entry.product.price !== catalogProduct.price) {
      cleaned = true;
    }
    valid.push({
      product: catalogProduct,
      addedAt: entry.addedAt || new Date().toISOString(),
    });
  }
  return { items: valid, cleaned };
}

export const WishlistProvider = ({ children }) => {
  const { user } = useAuth();
  const activeUserId = getId(user);

  const [wishlistState, setWishlistState] = useState({
    userId: null,
    items: [],
  });

  // Synchronize active wishlist state whenever authenticated user changes (login / logout / switch user)
  useEffect(() => {
    clearLegacySharedStorage();
    if (!activeUserId) {
      setWishlistState({ userId: null, items: [] });
      return;
    }
    const stored = getValue(activeUserId, WISHLIST_STORAGE_KEY, []);
    const { items: sanitized, cleaned } = sanitizeStoredWishlist(stored);
    if (cleaned) {
      setValue(activeUserId, WISHLIST_STORAGE_KEY, sanitized);
    }
    setWishlistState({ userId: activeUserId, items: sanitized });
  }, [activeUserId]);

  // Derived active items: immediately empty when logged out or while switching users
  const items = useMemo(() => {
    if (!activeUserId || wishlistState.userId !== activeUserId) {
      return [];
    }
    return wishlistState.items;
  }, [activeUserId, wishlistState]);

  const isInWishlist = useCallback(
    (productId) => {
      return items.some((item) => item.product.id === productId);
    },
    [items]
  );

  const toggleWishlist = useCallback(
    (product) => {
      if (!activeUserId || !product) {
        return { success: false, added: false, reason: 'UNAUTHENTICATED' };
      }

      const currentItems = wishlistState.userId === activeUserId ? wishlistState.items : [];
      const exists = currentItems.some((item) => item.product.id === product.id);
      const nextItems = exists
        ? currentItems.filter((item) => item.product.id !== product.id)
        : [...currentItems, { product, addedAt: new Date().toISOString() }];

      setWishlistState({ userId: activeUserId, items: nextItems });
      setValue(activeUserId, WISHLIST_STORAGE_KEY, nextItems);

      return { success: true, added: !exists };
    },
    [activeUserId, wishlistState]
  );

  const removeFromWishlist = useCallback(
    (productId) => {
      if (!activeUserId) return;
      const currentItems = wishlistState.userId === activeUserId ? wishlistState.items : [];
      const nextItems = currentItems.filter((item) => item.product.id !== productId);
      setWishlistState({ userId: activeUserId, items: nextItems });
      setValue(activeUserId, WISHLIST_STORAGE_KEY, nextItems);
    },
    [activeUserId, wishlistState]
  );

  const clearWishlist = useCallback(() => {
    if (!activeUserId) {
      setWishlistState({ userId: null, items: [] });
      return;
    }
    setWishlistState({ userId: activeUserId, items: [] });
    setValue(activeUserId, WISHLIST_STORAGE_KEY, []);
  }, [activeUserId]);

  return (
    <WishlistContext.Provider
      value={{
        items,
        toggleWishlist,
        isInWishlist,
        removeFromWishlist,
        clearWishlist,
        totalWishlistItems: items.length,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};
