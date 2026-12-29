// Karigar — Shared Domain Interfaces (JSDoc) & Runtime Validators

/** @typedef {'buyer' | 'artisan' | 'trader'} UserRole */
/** @typedef {'active' | 'pending' | 'draft' | 'sold'} ListingStatus */
/** @typedef {'new' | 'confirmed' | 'crafting' | 'packed' | 'shipped' | 'delivered' | 'cancelled'} OrderStatus */
/** @typedef {'sent' | 'quoted' | 'sampling' | 'po_issued' | 'in_transit' | 'received' | 'closed'} RfqStatus */
/** @typedef {'INR' | 'USD'} CurrencyCode */
/** @typedef {'email' | 'whatsapp' | 'in_app'} AlertChannel */

/**
 * @typedef {Object} UserProfile
 * @property {string} id
 * @property {string} email
 * @property {string} name
 * @property {UserRole} role
 * @property {string} [phone]
 * @property {string} [altPhone]
 * @property {string} [bio]
 * @property {string} [avatarUrl]
 * @property {string} [studioName]
 * @property {string} [karigarId]
 * @property {string} [craftSpecialty]
 * @property {string} [state]
 * @property {string} [gstNo]
 * @property {string} [iecCode]
 * @property {boolean} verified
 * @property {Record<string, boolean>} preferences
 * @property {string} createdAt
 */

/**
 * @typedef {Object} Address
 * @property {string} id
 * @property {string} userId
 * @property {string} label
 * @property {string} recipientName
 * @property {string} [phone]
 * @property {string} line1
 * @property {string} [line2]
 * @property {string} city
 * @property {string} state
 * @property {string} postalCode
 * @property {string} country
 * @property {boolean} isDefault
 */

/**
 * @typedef {Object} Category
 * @property {string} id
 * @property {string} name
 * @property {string} [shortName]
 * @property {string} [description]
 * @property {string} [imageUrl]
 * @property {string} [accentColor]
 * @property {number} sortOrder
 */

/**
 * @typedef {Object} ProductType
 * @property {string} id
 * @property {string} categoryId
 * @property {string} name
 * @property {string} [description]
 */

/**
 * @typedef {Object} Product
 * @property {string} id
 * @property {string} [sellerId]
 * @property {string} categoryId
 * @property {string} [productTypeId]
 * @property {string} title
 * @property {string} craft
 * @property {string} [materials]
 * @property {string} [description]
 * @property {string} [originPlace]
 * @property {string} originState
 * @property {number} priceInr
 * @property {number} priceUsd
 * @property {number} stock
 * @property {number} moq
 * @property {boolean} giTag
 * @property {ListingStatus} status
 * @property {boolean} featured
 * @property {string} imageUrl
 * @property {string[]} gallery
 * @property {number} views
 * @property {number} saves
 * @property {number} offers
 * @property {string} listedAt
 */

/**
 * Individual physical craft piece tied to a QR Origin Passport.
 * @typedef {Object} ProductItem
 * @property {string} id
 * @property {string} productId
 * @property {string} serialCode
 * @property {string} qrHash
 * @property {string} [artisanId]
 * @property {string} [ownerId]
 * @property {boolean} verified
 * @property {string[]} workshopChecks
 * @property {string} [craftedAt]
 * @property {'in_stock' | 'reserved' | 'sold' | 'retired'} status
 */

/**
 * @typedef {Object} OrderItem
 * @property {string} productId
 * @property {string} [productItemId]
 * @property {string} title
 * @property {number} quantity
 * @property {number} unitPriceInr
 * @property {number} unitPriceUsd
 */

/**
 * @typedef {Object} Order
 * @property {string} id
 * @property {string} buyerId
 * @property {string} [sellerId]
 * @property {CurrencyCode} currency
 * @property {number} totalInr
 * @property {number} totalUsd
 * @property {OrderStatus} status
 * @property {Address} [shippingAddress]
 * @property {string} [trackingCode]
 * @property {OrderItem[]} items
 * @property {string} createdAt
 */

/**
 * @typedef {Object} Rfq
 * @property {string} id
 * @property {string} traderId
 * @property {string} [supplierId]
 * @property {string} [productId]
 * @property {string} itemTitle
 * @property {string} supplierName
 * @property {string} state
 * @property {number} quantity
 * @property {number} targetUnitInr
 * @property {RfqStatus} status
 * @property {string} [notes]
 * @property {string} createdAt
 */

/**
 * @typedef {Object} ClusterAlert
 * @property {string} id
 * @property {string} traderId
 * @property {string} categoryId
 * @property {string} state
 * @property {AlertChannel} channel
 * @property {boolean} active
 */

/**
 * @typedef {Object} Scheme
 * @property {string} id
 * @property {string} name
 * @property {string} [nameHi]
 * @property {string} level
 * @property {string} status
 * @property {string} summary
 * @property {string[]} benefits
 * @property {string[]} documents
 * @property {string} [applyUrl]
 */

export const USER_ROLES = ['buyer', 'artisan', 'trader', 'admin'];
export const LISTING_STATUSES = ['active', 'pending', 'draft', 'sold'];
export const ORDER_STATUSES = ['new', 'confirmed', 'crafting', 'packed', 'shipped', 'delivered', 'cancelled'];
export const RFQ_STATUSES = ['sent', 'quoted', 'sampling', 'po_issued', 'in_transit', 'received', 'closed'];
export const ALERT_CHANNELS = ['email', 'whatsapp', 'in_app'];

export const PRODUCT_TYPE_MAP = {
  'Sarees & Ethnic Wear': ['Tussar Silk Sarees', 'Block-Print Kurtas', 'Handloom Dupattas', 'Stoles & Shawls'],
  'Bags & Accessories': ['Kantha Duffle Bags', 'Tote Bags', 'Crochet Charms', 'Embroidered Pouches'],
  'Furniture & Seating': ['Coffee Tables', 'Carved Stools', 'Side Cabinets', 'Charpoy Benches'],
  'Blue Pottery & Ceramics': ['Wall Plates', 'Painted Matkas', 'Floral Ewers', 'Bowls & Platters'],
  'Lighting & Lamps': ['Shadow Lamps', 'Brass Diyas', 'Terracotta Lanterns', 'Pendant Lights'],
  'Rugs & Home Textiles': ['Kilim Rugs', 'Embroidered Cushions', 'Wall Tapestries', 'Table Runners'],
  'Dolls, Toys & Figurines': ['Kathakali Dolls', 'Wooden Animals', 'Painted Camel Figurines', 'Folk Puppets'],
  'Wall Decor & Brassware': ['Meenakari Bowls', 'Brass Wall Hangings', 'Folk Paintings', 'Carved Panels'],
};

export function validateProductDraft(draft) {
  const errors = [];
  if (!draft?.title?.trim()) errors.push('Title is required.');
  if (!draft?.category?.trim() && !draft?.categoryId?.trim()) errors.push('Category is required.');
  const inr = Number(draft?.priceInr);
  if (!Number.isFinite(inr) || inr < 99) errors.push('Price (INR) must be at least ₹99.');
  const stock = Number(draft?.stock);
  if (!Number.isFinite(stock) || stock < 0) errors.push('Stock cannot be negative.');
  return { valid: errors.length === 0, errors };
}

export function validateProductItemDraft(item) {
  const errors = [];
  if (!item?.productId?.trim()) errors.push('Product ID is required.');
  if (!item?.serialCode?.trim()) errors.push('Serial code is required.');
  if (!item?.qrHash?.trim()) errors.push('QR hash is required.');
  return { valid: errors.length === 0, errors };
}

export function validateRfqDraft(rfq) {
  const errors = [];
  if (!rfq?.item?.trim() && !rfq?.itemTitle?.trim()) errors.push('Item title is required.');
  if (!Number.isFinite(Number(rfq?.qty ?? rfq?.quantity)) || Number(rfq?.qty ?? rfq?.quantity) < 1) {
    errors.push('Quantity must be at least 1.');
  }
  if (!Number.isFinite(Number(rfq?.unitInr ?? rfq?.targetUnitInr)) || Number(rfq?.unitInr ?? rfq?.targetUnitInr) < 1) {
    errors.push('Target unit price must be positive.');
  }
  return { valid: errors.length === 0, errors };
}
