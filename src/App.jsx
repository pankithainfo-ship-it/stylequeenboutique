import { useEffect, useMemo, useState } from 'react'
import './App.css'

const money = (amount) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount)

const readStoredCart = () => {
  try {
    return JSON.parse(localStorage.getItem('sqb-cart') || '[]')
  } catch {
    return []
  }
}

const initialRoute = () => {
  const params = new URLSearchParams(window.location.search)
  return {
    page: params.get('view') || 'home',
    productId: params.get('product'),
  }
}

function Icon({ children, className = '' }) {
  return <span aria-hidden="true" className={`material-symbols-outlined ${className}`}>{children}</span>
}

function Header({ count, onNavigate, onBag, onAccount, search, setSearch, onSearch }) {
  return (
    <>
      <div className="announcement">Complimentary insured delivery on every atelier order</div>
      <header className="site-header">
        <div className="header-inner">
          <button className="brand" type="button" onClick={() => onNavigate('home')} aria-label="Style Queen Boutique home">
            <Icon className="brand-crown">crown</Icon>
            <span>Style Queen <i>Boutique</i></span>
          </button>
          <nav className="desktop-nav" aria-label="Primary navigation">
            <button type="button" onClick={() => onNavigate('home')}>Home</button>
            <button type="button" onClick={() => onNavigate('collections')}>Collections</button>
            <a href="#atelier">Our atelier</a>
            <a href="#contact">Contact</a>
          </nav>
          <div className="header-actions">
            <button className="icon-button search-toggle" type="button" onClick={onSearch} aria-label="Search">
              <Icon>search</Icon>
            </button>
            <button className="icon-button account-button" type="button" onClick={onAccount} aria-label="Account information">
              <Icon>person</Icon>
            </button>
            <button className="bag-button" type="button" onClick={onBag}>
              <Icon>shopping_bag</Icon><span>Bag</span><b>{count}</b>
            </button>
          </div>
        </div>
        {search && (
          <form className="search-bar" onSubmit={(event) => { event.preventDefault(); onNavigate('collections', { q: search }) }}>
            <Icon>search</Icon>
            <input autoFocus value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search our collections..." aria-label="Search products" />
            <button className="text-button" type="submit">Search</button>
            <button className="icon-button" type="button" onClick={onSearch} aria-label="Close search"><Icon>close</Icon></button>
          </form>
        )}
      </header>
    </>
  )
}

function Footer({ onNavigate }) {
  return (
    <footer className="site-footer" id="contact">
      <div className="footer-inner">
        <div className="footer-brand">
          <div className="footer-wordmark">Style Queen <i>Boutique</i></div>
          <p>Considered design. Exceptional craft. Pieces made to be treasured.</p>
          <span>418 Mercer Promenade, Suite 2B<br />Tuesday – Sunday, 10:00 AM – 7:00 PM</span>
        </div>
        <div><h3>Explore</h3><button onClick={() => onNavigate('collections')}>All collections</button><a href="#atelier">Our atelier</a></div>
        <div><h3>Client care</h3><a href="mailto:hello@stylequeenatelier.com">Get in touch</a><a href="#contact">Shipping & returns</a></div>
        <div className="footer-note"><span>THE ATELIER LETTER</span><p>A little inspiration, delivered occasionally.</p><a href="mailto:hello@stylequeenatelier.com">Join our list <Icon>arrow_forward</Icon></a></div>
      </div>
      <div className="footer-bottom"><span>© 2026 Style Queen Boutique</span><span>Made with care in New York</span></div>
    </footer>
  )
}

function ProductCard({ product, onOpen, onAdd }) {
  return (
    <article className="product-card">
      <div className="product-photo">
        <button className="product-photo-link" type="button" onClick={() => onOpen(product.id)} aria-label={`View ${product.name}`}>
          <img src={product.images[0]} alt={product.name} loading="lazy" />
        </button>
        {product.badge && <span className="product-badge">{product.badge}</span>}
        <button className="quick-add" type="button" onClick={() => onAdd(product)}><Icon>add</Icon> Quick add</button>
      </div>
      <div className="product-card-copy">
        <div><p className="eyebrow">{product.category}</p><button className="product-name" type="button" onClick={() => onOpen(product.id)}>{product.name}</button><p className="product-material">{product.material}</p></div>
        <span className="product-price">{money(product.price)}</span>
      </div>
      <button className="quick-add-mobile" type="button" onClick={() => onAdd(product)}>Add to bag <Icon>arrow_forward</Icon></button>
    </article>
  )
}

function OrderSummary({ cart, catalog, onCheckout, compact = false }) {
  const rows = cart.map((item) => ({ ...item, product: catalog.products.find((product) => product.id === item.productId) })).filter((item) => item.product)
  const subtotal = rows.reduce((total, item) => total + item.product.price * item.qty, 0)
  return (
    <aside className={`order-summary ${compact ? 'compact-summary' : ''}`}>
      <h2>{compact ? 'In your bag' : 'Order summary'}</h2>
      {rows.length ? (
        <div className="summary-items">
          {rows.map(({ product, qty, size }) => (
            <div className="summary-item" key={`${product.id}-${size}`}>
              <img src={product.images[0]} alt="" />
              <div><strong>{product.name}</strong><span>{product.colors[0].name} · Size {size} · Qty {qty}</span></div>
              <b>{money(product.price * qty)}</b>
            </div>
          ))}
        </div>
      ) : <p className="muted">Your bag is waiting for something lovely.</p>}
      <div className="summary-line"><span>Subtotal</span><span>{money(subtotal)}</span></div>
      <div className="summary-line"><span>Insured atelier courier</span><span className="complimentary">Complimentary</span></div>
      <div className="summary-total"><strong>Estimated total</strong><strong>{money(subtotal)}</strong></div>
      {!compact && <button className="button button-primary full-button" type="button" disabled={!rows.length} onClick={onCheckout}>Continue to checkout <Icon>arrow_forward</Icon></button>}
      <p className="summary-footnote"><Icon>verified</Icon> Signature garment box · Complimentary 14-day returns</p>
    </aside>
  )
}

function App() {
  const [catalog, setCatalog] = useState(null)
  const [loadError, setLoadError] = useState('')
  const [route, setRoute] = useState(initialRoute)
  const [cart, setCart] = useState(readStoredCart)
  const [wishlist, setWishlist] = useState(() => {
    try { return JSON.parse(localStorage.getItem('sqb-wishlist') || '[]') } catch { return [] }
  })
  const [searchOpen, setSearchOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [activeCategory, setActiveCategory] = useState('All Collections')
  const [sort, setSort] = useState('Featured')
  const [selectedSize, setSelectedSize] = useState('S')
  const [selectedColor, setSelectedColor] = useState(0)
  const [galleryIndex, setGalleryIndex] = useState(0)
  const [notice, setNotice] = useState('')
  const [shipping, setShipping] = useState({ email: '', phone: '', firstName: '', lastName: '', street: '', city: '', state: '', postal: '' })
  const [shippingSaving, setShippingSaving] = useState(false)
  const [shippingError, setShippingError] = useState('')
  const [delivery, setDelivery] = useState('courier')
  const [paymentMethod, setPaymentMethod] = useState('card')
  const [order, setOrder] = useState(() => {
    try { return JSON.parse(sessionStorage.getItem('sqb-order') || 'null') } catch { return null }
  })

  useEffect(() => {
    Promise.all([fetch('/catalog.json'), fetch('/products.json')])
      .then(async ([catalogResponse, productsResponse]) => {
        if (!catalogResponse.ok) throw new Error(`Catalog request failed (${catalogResponse.status})`)
        if (!productsResponse.ok) throw new Error(`Product data request failed (${productsResponse.status})`)
        const [catalogData, productData] = await Promise.all([
          catalogResponse.json(),
          productsResponse.json(),
        ])
        return { ...catalogData, products: productData.products }
      })
      .then(setCatalog)
      .catch((error) => setLoadError(error.message))
  }, [])

  useEffect(() => {
    localStorage.setItem('sqb-cart', JSON.stringify(cart))
  }, [cart])

  useEffect(() => {
    localStorage.setItem('sqb-wishlist', JSON.stringify(wishlist))
  }, [wishlist])

  useEffect(() => {
    const handlePopState = () => setRoute(initialRoute())
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  useEffect(() => {
    const pageTitle = route.page === 'home'
      ? 'Style Queen Boutique'
      : route.page === 'product' && catalog
        ? `${catalog.products.find((product) => product.id === route.productId)?.name || 'Collections'} — Style Queen Boutique`
        : `${route.page[0].toUpperCase() + route.page.slice(1)} — Style Queen Boutique`
    document.title = pageTitle
  }, [route, catalog])

  const cartCount = cart.reduce((total, item) => total + item.qty, 0)
  const subtotal = useMemo(() => catalog ? cart.reduce((total, item) => {
    const product = catalog.products.find((entry) => entry.id === item.productId)
    return total + (product ? product.price * item.qty : 0)
  }, 0) : 0, [cart, catalog])
  const currentProduct = catalog?.products.find((product) => product.id === route.productId)
  const activeSize = currentProduct && !currentProduct.sizes.includes(selectedSize)
    ? currentProduct.sizes[0]
    : selectedSize
  const activeCollection = catalog?.collections.find((collection) => collection.name === activeCategory)
  const visibleProducts = useMemo(() => {
    if (!catalog) return []
    let products = [...catalog.products]
    if (activeCategory !== 'All Collections') products = products.filter((product) => product.category === activeCategory)
    if (search.trim()) products = products.filter((product) => `${product.name} ${product.material} ${product.category}`.toLowerCase().includes(search.toLowerCase()))
    if (sort === 'Price: Low to High') products.sort((a, b) => a.price - b.price)
    if (sort === 'Price: High to Low') products.sort((a, b) => b.price - a.price)
    if (sort === 'Newest Arrivals') products.sort((a, b) => b.isNew - a.isNew)
    return products
  }, [catalog, activeCategory, sort, search])

  const navigate = (page, params = {}) => {
    const query = new URLSearchParams({ view: page, ...params })
    window.history.pushState({}, '', `?${query.toString()}`)
    setRoute({ page, productId: params.product || null })
    if (page !== 'product') {
      setSelectedSize('S')
      setGalleryIndex(0)
    }
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const openProduct = (id) => {
    const product = catalog?.products.find((entry) => entry.id === id)
    setSelectedSize(product?.sizes.includes('S') ? 'S' : product?.sizes[0] || 'S')
    setSelectedColor(0)
    setGalleryIndex(0)
    navigate('product', { product: id })
  }

  const addToCart = (
    product,
    size = product.sizes.includes(selectedSize) ? selectedSize : product.sizes[0],
    colorIndex = product.colors[selectedColor] ? selectedColor : 0,
  ) => {
    setCart((items) => {
      const existing = items.find((item) => item.productId === product.id && item.size === size && item.colorIndex === colorIndex)
      return existing
        ? items.map((item) => item === existing ? { ...item, qty: item.qty + 1 } : item)
        : [...items, { productId: product.id, size, colorIndex, qty: 1 }]
    })
    setNotice(`${product.name} added to your bag`)
    window.setTimeout(() => setNotice(''), 2800)
  }

  const updateQuantity = (productId, size, colorIndex, delta) => {
    setCart((items) => items.map((item) => item.productId === productId && item.size === size && item.colorIndex === colorIndex
      ? { ...item, qty: item.qty + delta }
      : item).filter((item) => item.qty > 0))
  }

  const toggleWishlist = (product) => {
    const saved = wishlist.includes(product.id)
    setWishlist((items) => saved ? items.filter((id) => id !== product.id) : [...items, product.id])
    setNotice(saved ? 'Removed from your wishlist' : `${product.name} saved to your wishlist`)
    window.setTimeout(() => setNotice(''), 2800)
  }

  const updateShipping = (event) => setShipping((details) => ({ ...details, [event.target.name]: event.target.value }))

  const saveShippingAndContinue = async (event) => {
    event.preventDefault()
    setShippingError('')
    setShippingSaving(true)

    try {
      const response = await fetch('/api/shipping-details', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...shipping, delivery }),
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || 'The server rejected the shipping details.')
      navigate('payment')
    } catch (error) {
      setShippingError(`Could not save your shipping details: ${error.message}`)
    } finally {
      setShippingSaving(false)
    }
  }

  const placeOrder = (event) => {
    event.preventDefault()
    const newOrder = {
      number: `SQ-${Math.floor(10000 + Math.random() * 90000)}`,
      name: `${shipping.firstName} ${shipping.lastName}`.trim(),
      email: shipping.email,
      city: shipping.city,
      street: shipping.street,
      total: subtotal,
      items: cart,
      delivery,
      paymentMethod,
    }
    sessionStorage.setItem('sqb-order', JSON.stringify(newOrder))
    setOrder(newOrder)
    setCart([])
    navigate('confirmation')
  }

  if (loadError) return <main className="load-state"><h1>We couldn’t open the collection.</h1><p>{loadError}. Please refresh and try again.</p></main>
  if (!catalog) return <main className="load-state"><span className="loader" /><p>Opening the atelier…</p></main>

  return (
    <div className="app-shell">
      <Header
        count={cartCount}
        onNavigate={navigate}
        onBag={() => navigate('bag')}
        onAccount={() => setNotice('Account sign-in is not available in this boutique demo')}
        search={searchOpen}
        setSearch={setSearch}
        onSearch={() => { setSearchOpen((open) => !open); if (searchOpen) setSearch('') }}
      />

      {route.page === 'home' && (
        <main>
          <section className="home-hero">
            <div className="hero-copy">
              <span className="eyebrow">Autumn / Winter Atelier · 2026</span>
              <h1>Tailored grace<br /><em>for every occasion.</em></h1>
              <p>Discover hand-draped designer wear, heirloom bridal silhouettes, and bespoke pieces crafted inside our private atelier.</p>
              <div className="hero-actions"><button className="button button-primary" onClick={() => navigate('collections')}>Explore the collection <Icon>arrow_forward</Icon></button><a href="#atelier" className="underlined-link">Discover our atelier <Icon>east</Icon></a></div>
              <div className="hero-caption"><span className="caption-rule" /> Considered pieces, made to be kept.</div>
            </div>
            <div className="hero-image-wrap"><img src={catalog.heroImage} alt="A flowing garnet gown in a sunlit atelier" /><div className="hero-image-note">THE AUTUMN EDITION <span>New York · Est. 2012</span></div></div>
          </section>

          <section className="section featured-section">
            <div className="section-heading"><div><p className="eyebrow">A study in elegance</p><h2>Signature pieces</h2></div><button className="underlined-link" onClick={() => navigate('collections')}>View all collections <Icon>arrow_forward</Icon></button></div>
            <div className="product-grid featured-grid">
              {catalog.products.slice(0, 3).map((product) => <ProductCard key={product.id} product={product} onOpen={openProduct} onAdd={addToCart} />)}
            </div>
          </section>

          <section className="atelier-banner" id="atelier">
            <div className="atelier-image"><img src={catalog.atelierImage} alt="Atelier worktable with tailoring tools and silk" /></div>
            <div className="atelier-copy"><p className="eyebrow">The art of the atelier</p><h2>Made for you.<br /><em>Made to last.</em></h2><p>From the first sketch to the final hand-finished seam, every piece carries the quiet care of our atelier. Discover thoughtful tailoring and a more personal kind of luxury.</p><button className="button button-outline" onClick={() => navigate('collections')}>Discover our pieces <Icon>arrow_forward</Icon></button></div>
          </section>

          <section className="service-strip">
            {catalog.services.map((service) => <article key={service.title}><Icon>{service.icon}</Icon><h3>{service.title}</h3><p>{service.description}</p></article>)}
          </section>
          <Footer onNavigate={navigate} />
        </main>
      )}

      {route.page === 'collections' && (
        <main className="page-main">
          <div className="breadcrumbs"><button onClick={() => navigate('home')}>Home</button><Icon>chevron_right</Icon><span>Fashion Collections</span></div>
          <section className="collection-intro"><div><p className="eyebrow">The Style Queen edit</p><h1>Fashion collections</h1><p>{activeCollection?.description || 'Curated ready-to-wear and atelier-finished garments, available for immediate dispatch or custom fitting.'}</p></div><span className="collection-count">{visibleProducts.length.toString().padStart(2, '0')} pieces</span></section>
          <div className="collection-toolbar">
            <div className="filter-chips">{['All Collections', ...catalog.collections.map((collection) => collection.name)].map((category) => <button key={category} className={activeCategory === category ? 'filter-chip active' : 'filter-chip'} onClick={() => setActiveCategory(category)}>{category}</button>)}</div>
            <label className="sort-control">Sort by <select value={sort} onChange={(event) => setSort(event.target.value)}><option>Featured</option><option>Price: Low to High</option><option>Price: High to Low</option><option>Newest Arrivals</option></select></label>
          </div>
          {visibleProducts.length ? <div className="product-grid collection-grid">{visibleProducts.map((product) => <ProductCard key={product.id} product={product} onOpen={openProduct} onAdd={addToCart} />)}</div> : <div className="empty-search"><Icon>search_off</Icon><h2>No pieces found</h2><p>Try another search or choose a different collection.</p><button className="button button-outline" onClick={() => { setSearch(''); setActiveCategory('All Collections') }}>Clear filters</button></div>}
          <Footer onNavigate={navigate} />
        </main>
      )}

      {route.page === 'product' && currentProduct && (
        <main className="page-main product-page">
          <div className="breadcrumbs"><button onClick={() => navigate('home')}>Home</button><Icon>chevron_right</Icon><button onClick={() => navigate('collections')}>Fashion Collections</button><Icon>chevron_right</Icon><span>{currentProduct.name}</span></div>
          <div className="product-detail-layout">
            <div className="product-gallery">
              <div className="gallery-thumbnails">{currentProduct.images.map((image, index) => <button key={image} className={galleryIndex === index ? 'thumbnail selected' : 'thumbnail'} onClick={() => setGalleryIndex(index)} aria-label={`View image ${index + 1}`}><img src={image} alt="" /></button>)}</div>
              <div className="gallery-main"><img src={currentProduct.images[galleryIndex]} alt={currentProduct.name} /></div>
            </div>
            <section className="product-info">
              <div className="product-info-heading"><p className="eyebrow">{currentProduct.category}<span>{currentProduct.sku}</span></p><h1>{currentProduct.name}</h1><p className="detail-price">{money(currentProduct.price)}</p></div>
              <p className="product-description">{currentProduct.description}</p>
              <div className="option-group"><div className="option-heading"><span>Color: <b>{currentProduct.colors[selectedColor].name}</b></span></div><div className="color-options">{currentProduct.colors.map((color, index) => <button key={color.name} style={{ '--swatch': color.hex }} className={selectedColor === index ? 'color-swatch selected' : 'color-swatch'} onClick={() => setSelectedColor(index)} aria-label={color.name} aria-pressed={selectedColor === index} />)}</div></div>
              <div className="option-group"><div className="option-heading"><span>Select size</span><details className="size-guide"><summary><Icon>straighten</Icon> Size guide</summary><div className="size-popover"><strong>Find your fit</strong><p>Our pieces are designed for a relaxed, true-to-size fit. Between sizes? We recommend sizing up.</p><span>XS  ·  S  ·  M  ·  L  ·  XL</span></div></details></div><div className="size-options">{currentProduct.sizes.map((size) => <button key={size} className={activeSize === size ? 'size-option selected' : 'size-option'} onClick={() => setSelectedSize(size)} aria-pressed={activeSize === size}>{size}</button>)}</div></div>
              <div className="purchase-actions"><button className="button button-primary add-to-bag" onClick={() => addToCart(currentProduct, activeSize)}><Icon>shopping_bag</Icon> Add to bag</button><button className="icon-button wishlist-button" aria-label={wishlist.includes(currentProduct.id) ? 'Remove from wishlist' : 'Save to wishlist'} aria-pressed={wishlist.includes(currentProduct.id)} onClick={() => toggleWishlist(currentProduct)}><Icon className={wishlist.includes(currentProduct.id) ? 'filled-icon' : ''}>favorite</Icon></button></div>
              <button className="custom-stitching" onClick={() => setNotice('Our atelier team will be delighted to help. Write to hello@stylequeenatelier.com')}><Icon>content_cut</Icon> Request custom stitching</button>
              <div className="specifications">{currentProduct.specifications.map((spec) => <div key={spec.label}><span>{spec.label}</span><b>{spec.value}</b></div>)}</div>
            </section>
          </div>
          <section className="section related-section"><div className="section-heading"><div><p className="eyebrow">From the atelier</p><h2>You may also love</h2></div></div><div className="product-grid featured-grid">{catalog.products.filter((product) => product.id !== currentProduct.id).slice(0, 3).map((product) => <ProductCard key={product.id} product={product} onOpen={openProduct} onAdd={addToCart} />)}</div></section>
          <Footer onNavigate={navigate} />
        </main>
      )}

      {route.page === 'bag' && (
        <main className="page-main">
          <div className="breadcrumbs"><button onClick={() => navigate('home')}>Home</button><Icon>chevron_right</Icon><span>Shopping bag</span></div>
          <section className="page-title-row"><div><p className="eyebrow">Your selections</p><h1>Your shopping bag</h1></div><span>{cartCount} {cartCount === 1 ? 'garment' : 'garments'}</span></section>
          {cart.length ? <div className="bag-layout"><div className="bag-items">
            {cart.map((item) => {
              const product = catalog.products.find((entry) => entry.id === item.productId)
              if (!product) return null
              return <article className="bag-item" key={`${item.productId}-${item.size}-${item.colorIndex}`}><button className="bag-image" onClick={() => openProduct(product.id)}><img src={product.images[0]} alt={product.name} /></button><div className="bag-item-detail"><div className="bag-item-title"><div><span className="sku">{product.sku}</span><h2>{product.name}</h2><p>{product.colors[item.colorIndex]?.name || product.colors[0].name} · Size {item.size} · {product.material}</p></div><b>{money(product.price * item.qty)}</b></div><div className="bag-item-controls"><div className="quantity-control"><button aria-label="Decrease quantity" onClick={() => updateQuantity(item.productId, item.size, item.colorIndex, -1)}><Icon>remove</Icon></button><span>{item.qty}</span><button aria-label="Increase quantity" onClick={() => updateQuantity(item.productId, item.size, item.colorIndex, 1)}><Icon>add</Icon></button></div><button className="remove-button" onClick={() => updateQuantity(item.productId, item.size, item.colorIndex, -item.qty)}><Icon>delete</Icon> Remove</button></div></div></article>
            })}
            <label className="atelier-note">A note for our atelier<textarea rows="3" placeholder="Gift message or fitting request..." /></label>
          </div><OrderSummary cart={cart} catalog={catalog} onCheckout={() => navigate('checkout')} /></div> : <div className="empty-bag"><Icon>shopping_bag</Icon><h2>Your bag is taking a little breather.</h2><p>Find something beautiful in our latest collection.</p><button className="button button-primary" onClick={() => navigate('collections')}>Explore collections <Icon>arrow_forward</Icon></button></div>}
          <Footer onNavigate={navigate} />
        </main>
      )}

      {route.page === 'checkout' && (
        <main className="page-main checkout-page">
          <div className="checkout-top"><button className="back-link" onClick={() => navigate('bag')}><Icon>arrow_back</Icon> Back to bag</button><div className="checkout-steps"><span className="current">01 <i>Shipping</i></span><span>02 <i>Payment</i></span><span>03 <i>Confirmation</i></span></div></div>
          <div className="checkout-layout"><form className="checkout-form" onSubmit={saveShippingAndContinue}>
            <p className="eyebrow">Step 1 of 3</p><h1>Shipping &amp; delivery</h1>
            <fieldset><legend>Contact details</legend><div className="form-grid"><label>Email address<input name="email" type="email" value={shipping.email} onChange={updateShipping} required placeholder="you@example.com" /></label><label>Phone number<input name="phone" type="tel" value={shipping.phone} onChange={updateShipping} required placeholder="+1 (555) 000-0000" /></label></div></fieldset>
            <fieldset><legend>Delivery address</legend><div className="form-grid"><label>First name<input name="firstName" value={shipping.firstName} onChange={updateShipping} required /></label><label>Last name<input name="lastName" value={shipping.lastName} onChange={updateShipping} required /></label><label className="wide-field">Street address<input name="street" value={shipping.street} onChange={updateShipping} required /></label><label>City<input name="city" value={shipping.city} onChange={updateShipping} required /></label><div className="form-grid nested-grid"><label>State<input name="state" value={shipping.state} onChange={updateShipping} required /></label><label>Postal code<input name="postal" value={shipping.postal} onChange={updateShipping} required /></label></div></div></fieldset>
            <fieldset><legend>Delivery method</legend><div className="delivery-options"><label className={delivery === 'courier' ? 'delivery-option chosen' : 'delivery-option'}><input type="radio" name="delivery" checked={delivery === 'courier'} onChange={() => setDelivery('courier')} /><span><b>Insured express courier</b><small>2–3 business days in our signature garment box</small></span><strong>Free</strong></label><label className={delivery === 'pickup' ? 'delivery-option chosen' : 'delivery-option'}><input type="radio" name="delivery" checked={delivery === 'pickup'} onChange={() => setDelivery('pickup')} /><span><b>Atelier fitting &amp; pickup</b><small>Ready tomorrow at 418 Mercer Promenade</small></span><strong>Free</strong></label></div></fieldset>
            {shippingError && <p className="shipping-save-error" role="alert">{shippingError}</p>}
            <button className="button button-primary" type="submit" disabled={shippingSaving}>{shippingSaving ? 'Saving shipping details…' : 'Continue to payment'} {!shippingSaving && <Icon>arrow_forward</Icon>}</button>
            <p className="shipping-save-note">Your shipping details are saved to a local JSON file when you continue. This prototype is intended for local use only.</p>
          </form><OrderSummary cart={cart} catalog={catalog} compact /></div>
          <Footer onNavigate={navigate} />
        </main>
      )}

      {route.page === 'payment' && (
        <main className="page-main checkout-page">
          <div className="checkout-top"><button className="back-link" onClick={() => navigate('checkout')}><Icon>arrow_back</Icon> Back to shipping</button><div className="checkout-steps"><span className="complete">01 <i>Shipping</i></span><span className="current">02 <i>Payment</i></span><span>03 <i>Confirmation</i></span></div></div>
          <form className="checkout-layout" onSubmit={placeOrder}><section className="checkout-form">
            <p className="eyebrow">Step 2 of 3</p><h1>Payment details</h1><fieldset><legend>Select payment method</legend><div className="payment-options">{[['card', 'credit_card', 'Card'], ['wallet', 'account_balance_wallet', 'Express pay'], ['bank', 'account_balance', 'Bank transfer']].map(([value, icon, label]) => <button key={value} type="button" className={paymentMethod === value ? 'payment-option chosen' : 'payment-option'} onClick={() => setPaymentMethod(value)}><Icon>{icon}</Icon>{label}</button>)}</div></fieldset>
            {paymentMethod === 'card' ? <fieldset className="card-fieldset"><p className="demo-payment-note">Demo checkout only — no payment is processed. Do not enter real card details.</p><label>Name on card<input required autoComplete="cc-name" placeholder="Name as it appears on card" /></label><label>Card number<input required inputMode="numeric" autoComplete="cc-number" minLength="12" maxLength="19" placeholder="••••  ••••  ••••  ••••" /></label><div className="form-grid"><label>Expiration date<input required autoComplete="cc-exp" placeholder="MM / YY" /></label><label>Security code<input required inputMode="numeric" autoComplete="cc-csc" minLength="3" maxLength="4" placeholder="CVC" /></label></div><label className="checkbox-label"><input type="checkbox" defaultChecked /> Billing address matches shipping address</label></fieldset> : <div className="payment-message"><Icon>{paymentMethod === 'wallet' ? 'account_balance_wallet' : 'account_balance'}</Icon><p>{paymentMethod === 'wallet' ? 'You’ll securely confirm your express payment after placing your order.' : 'Bank transfer instructions will be included in your order confirmation.'}</p></div>}
            <button className="button button-primary payment-submit" type="submit" disabled={!cart.length}><Icon>lock</Icon> Place order · {money(subtotal)}</button><p className="secure-note"><Icon>verified_user</Icon> Demo checkout · payment details are never saved</p>
          </section><OrderSummary cart={cart} catalog={catalog} compact /></form>
          <Footer onNavigate={navigate} />
        </main>
      )}

      {route.page === 'confirmation' && (
        <main className="page-main confirmation-page">
          <section className="confirmation-card"><div className="success-mark"><Icon>check</Icon></div><p className="eyebrow">Order {order?.number || 'SQ-84921'}</p><h1>Thank you{order?.name ? `, ${order.name.split(' ')[0]}` : ''}.</h1><p>Your order is confirmed. Our atelier team is preparing your garments for dispatch{order?.email ? `, and a receipt is on its way to ${order.email}` : ''}.</p><button className="button button-primary" onClick={() => navigate('collections')}>Continue shopping <Icon>arrow_forward</Icon></button></section>
          {order && <>
            <div className="confirmation-details"><section><p className="eyebrow">Shipping destination</p><h2>{order.name}</h2><p>{order.street}<br />{order.city}</p><span>{order.delivery === 'pickup' ? 'Atelier fitting & pickup' : 'Insured express courier · Complimentary'}</span></section><section><p className="eyebrow">Order total</p><h2>{money(order.total)}</h2><p>Payment method · {order.paymentMethod === 'card' ? 'Card' : order.paymentMethod === 'wallet' ? 'Express pay' : 'Bank transfer'}</p></section></div>
            <section className="confirmation-receipt"><h2>Garments ordered</h2>{order.items.map((item) => { const product = catalog.products.find((entry) => entry.id === item.productId); return product ? <div className="receipt-item" key={`${item.productId}-${item.size}-${item.colorIndex}`}><img src={product.images[0]} alt="" /><div><strong>{product.name}</strong><span>{product.colors[item.colorIndex]?.name || product.colors[0].name} · Size {item.size} · Qty {item.qty}</span></div><b>{money(product.price * item.qty)}</b></div> : null })}</section>
          </>}
          <Footer onNavigate={navigate} />
        </main>
      )}

      {notice && <div className="toast" role="status"><Icon>check_circle</Icon>{notice}<button onClick={() => setNotice('')} aria-label="Dismiss"><Icon>close</Icon></button></div>}
    </div>
  )
}

export default App
