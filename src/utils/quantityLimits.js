/**
 * Centralized Product Quantity Limit Configuration & Validation
 * Enforces category/furniture-type maximum order quantities across Product Detail,
 * Quick Add, Wishlist Move-to-Cart, and Shopping Cart operations.
 */

export const QUANTITY_LIMIT_RULES = {
  LARGE_FURNITURE: {
    key: 'LARGE_FURNITURE',
    maxQuantity: 5,
    label: 'Large Furniture Pieces',
    reason: 'Maximum 5 units per order for large handcrafted furniture pieces.',
  },
  LOUNGE_AND_ACCENT_CHAIRS: {
    key: 'LOUNGE_AND_ACCENT_CHAIRS',
    maxQuantity: 10,
    label: 'Lounge & Accent Armchairs',
    reason: 'Maximum 10 units per order for lounge and accent armchairs.',
  },
  DINING_CHAIRS_AND_STOOLS: {
    key: 'DINING_CHAIRS_AND_STOOLS',
    maxQuantity: 15,
    label: 'Dining Chairs & Accent Stools',
    reason: 'Maximum 15 units per order for dining chairs and accent stools.',
  },
};

const DINING_CHAIR_OR_STOOL_TYPES = new Set([
  'Dining Chair',
  'Dining Chair Pair',
  'Accent Stool',
]);

const LOUNGE_OR_ACCENT_CHAIR_TYPES = new Set([
  'Accent Chair',
  'Armchair',
  'Lounge Chair',
  'Swivel Lounge Chair',
]);

/**
 * Determine the applicable quantity rule for a product.
 * Uses explicit product.furnitureType first, with resilient keyword fallback.
 * Note: Multi-piece dining sets (e.g. table + chairs) are classified as LARGE_FURNITURE (max 5).
 * @param {object|null|undefined} product
 * @returns {{ key: string, maxQuantity: number, label: string, reason: string }}
 */
export function getQuantityRule(product) {
  if (!product) return QUANTITY_LIMIT_RULES.LARGE_FURNITURE;

  const type = (product.furnitureType || '').trim();
  if (DINING_CHAIR_OR_STOOL_TYPES.has(type)) {
    return QUANTITY_LIMIT_RULES.DINING_CHAIRS_AND_STOOLS;
  }
  if (LOUNGE_OR_ACCENT_CHAIR_TYPES.has(type)) {
    return QUANTITY_LIMIT_RULES.LOUNGE_AND_ACCENT_CHAIRS;
  }
  if (type) {
    return QUANTITY_LIMIT_RULES.LARGE_FURNITURE;
  }

  // Fallback heuristic when furnitureType is absent
  const titleLower = (product.title || '').toLowerCase();
  const isSet = titleLower.includes('set') || titleLower.includes('table') || titleLower.includes('sofa') || titleLower.includes('bed') || titleLower.includes('bench') || titleLower.includes('desk') || titleLower.includes('sideboard') || titleLower.includes('credenza') || titleLower.includes('chest') || titleLower.includes('cabinet');

  if (!isSet) {
    if (titleLower.includes('dining chair') || titleLower.includes('stool')) {
      return QUANTITY_LIMIT_RULES.DINING_CHAIRS_AND_STOOLS;
    }
    if (titleLower.includes('chair')) {
      return QUANTITY_LIMIT_RULES.LOUNGE_AND_ACCENT_CHAIRS;
    }
  }

  return QUANTITY_LIMIT_RULES.LARGE_FURNITURE;
}

/**
 * Return the maximum permitted order quantity for a given product.
 * @param {object|null|undefined} product
 * @returns {number}
 */
export function getMaxPurchaseQuantity(product) {
  return getQuantityRule(product).maxQuantity;
}

/**
 * Validate adding `addQty` units of `product` when `currentQtyInCart` units are already present.
 * Never allows total quantity to exceed maxQty or drop below 1.
 * @param {object} product
 * @param {number} currentQtyInCart
 * @param {number} addQty
 * @returns {{ allowed: boolean, capped: boolean, addedQty: number, finalQty: number, maxQty: number, reason: string, message: string }}
 */
export function validateCartQuantityAddition(product, currentQtyInCart = 0, addQty = 1) {
  const rule = getQuantityRule(product);
  const maxQty = rule.maxQuantity;
  const safeCurrent = Math.max(0, Math.floor(Number(currentQtyInCart) || 0));
  const safeAdd = Math.max(1, Math.floor(Number(addQty) || 1));

  if (safeCurrent >= maxQty) {
    return {
      allowed: false,
      capped: false,
      addedQty: 0,
      finalQty: maxQty,
      maxQty,
      reason: 'MAX_LIMIT_REACHED',
      message: `Maximum limit reached (${maxQty} units) for "${product?.title || 'this piece'}". ${rule.reason}`,
    };
  }

  const remainingCapacity = maxQty - safeCurrent;
  if (safeAdd > remainingCapacity) {
    return {
      allowed: true,
      capped: true,
      addedQty: remainingCapacity,
      finalQty: maxQty,
      maxQty,
      reason: 'MAX_LIMIT_CAPPED',
      message: `Added ${remainingCapacity} unit(s). Maximum limit of ${maxQty} units reached for "${product?.title || 'this piece'}".`,
    };
  }

  return {
    allowed: true,
    capped: false,
    addedQty: safeAdd,
    finalQty: safeCurrent + safeAdd,
    maxQty,
    reason: 'OK',
    message: '',
  };
}

/**
 * Validate setting an exact cart quantity for `product`.
 * @param {object} product
 * @param {number} targetQty
 * @returns {{ allowed: boolean, clampedQty: number, maxQty: number, reason: string, message: string }}
 */
export function validateCartQuantityUpdate(product, targetQty) {
  const rule = getQuantityRule(product);
  const maxQty = rule.maxQuantity;
  const numericQty = Math.floor(Number(targetQty) || 0);

  if (numericQty <= 0) {
    return {
      allowed: true,
      clampedQty: 0,
      maxQty,
      reason: 'REMOVE_TRIGGERED',
      message: '',
    };
  }

  if (numericQty > maxQty) {
    return {
      allowed: false,
      clampedQty: maxQty,
      maxQty,
      reason: 'MAX_LIMIT_REACHED',
      message: `Limit reached: You can order up to ${maxQty} units of "${product?.title || 'this piece'}". ${rule.reason}`,
    };
  }

  return {
    allowed: true,
    clampedQty: numericQty,
    maxQty,
    reason: 'OK',
    message: '',
  };
}
