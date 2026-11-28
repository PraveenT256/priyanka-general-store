import { useEffect, useMemo, useState } from 'react'
import { useLocalStorage } from './useLocalStorage.js'
import { cleanItem, cleanItems } from './safety.js'
import { STORE_NAME, builtInPhotoFor, money } from './config.js'
import AddItemForm from './components/AddItemForm.jsx'
import ItemRow from './components/ItemRow.jsx'
import Hero from './components/Hero.jsx'
import Intro from './components/Intro.jsx'
import ChangeCalculator from './components/ChangeCalculator.jsx'

const makeId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8)

// When the shop's own pictures are added to the app, items that had an online
// picture picked earlier switch to the shop's picture. This runs once per version;
// raise the number after adding new built-in pictures to run it again.
const OWN_PICTURES_VERSION = 'grocery-shop:own-pictures-v4' // v4: fruit & vegetable photos
function useOwnPicturesFirst(setItems) {
  useEffect(() => {
    try {
      if (localStorage.getItem(OWN_PICTURES_VERSION)) return
      localStorage.setItem(OWN_PICTURES_VERSION, 'done')
    } catch {
      return
    }
    setItems((list) =>
      list.map((item) =>
        item.photo?.startsWith('http') && builtInPhotoFor(item.name)
          ? { ...item, photo: undefined }
          : item,
      ),
    )
  }, [setItems])
}

export default function App() {
  // Saved products are checked on load; damaged or tampered entries are dropped.
  const [items, setItems] = useLocalStorage('grocery-shop:items', [], cleanItems)
  const [editing, setEditing] = useState(null)
  const [query, setQuery] = useState('')
  // Which category button is selected; 'All' shows everything.
  const [shelf, setShelf] = useState('All')
  const [newId, setNewId] = useState(null)
  useOwnPicturesFirst(setItems)

  // The highlight on a freshly added row only needs to last a moment.
  useEffect(() => {
    if (!newId) return
    const timer = setTimeout(() => setNewId(null), 1600)
    return () => clearTimeout(timer)
  }, [newId])

  // Every product is checked (lengths, numbers, picture address) before it's saved.
  const addItem = (item) => {
    const clean = cleanItem({ ...item, id: makeId() })
    if (!clean) return
    setItems((list) => [...list, clean])
    setNewId(clean.id)
  }

  const updateItem = (id, patch) =>
    setItems((list) =>
      list.map((item) => (item.id === id ? (cleanItem({ ...item, ...patch, id }) ?? item) : item)),
    )

  const removeItem = (id) => {
    setItems((list) => list.filter((item) => item.id !== id))
    if (editing?.id === id) setEditing(null)
  }

  const saveEdit = (patch) => {
    updateItem(editing.id, patch)
    setEditing(null)
  }

  const stockValue = items.reduce((sum, item) => sum + item.price * item.qty, 0)

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase()
    const shown = items.filter(
      (item) =>
        (shelf === 'All' || item.category === shelf) &&
        (!q || item.name.toLowerCase().includes(q) || item.category.toLowerCase().includes(q)),
    )

    const byCategory = new Map()
    for (const item of shown) {
      if (!byCategory.has(item.category)) byCategory.set(item.category, [])
      byCategory.get(item.category).push(item)
    }

    return [...byCategory]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([category, list]) => [category, list.sort((a, b) => a.name.localeCompare(b.name))])
  }, [items, query, shelf])

  const categories = useMemo(() => [...new Set(items.map((item) => item.category))], [items])

  const inStock = items.filter((item) => item.qty > 0).length

  const noMatches = query.trim() || shelf !== 'All'

  return (
    <>
      <Intro />

      <nav className="topbar" aria-label="Main">
        <a className="brand" href="#top">
          {STORE_NAME}
        </a>
        <a className="topbar-link" href="#add">
          Add product
        </a>
      </nav>

      <Hero inStock={inStock} />

      <div className="shop" id="products">
        <aside className="side" id="add" aria-label={editing ? 'Edit product' : 'Add a product'}>
          <AddItemForm
            key={editing?.id ?? 'new'}
            editing={editing}
            knownCategories={categories}
            onAdd={addItem}
            onSave={saveEdit}
            onCancel={() => setEditing(null)}
          />
        </aside>

        <main className="catalog">
          <header className="masthead">
            <h2>Products</h2>
            <p className="summary">
              {items.length === 0
                ? 'Nothing on the shelves yet.'
                : `${items.length} ${items.length === 1 ? 'item' : 'items'}, stock worth ${money(stockValue)}`}
            </p>
          </header>

          {items.length === 0 ? (
            <p className="empty">Add your first product using the form. It is saved on this device.</p>
          ) : (
            <section aria-label="Items in stock">
              <div className="toolbar">
                {items.length > 0 && (
                  <div className="search">
                    <label className="sr-only" htmlFor="search">
                      Search groceries
                    </label>
                    <input
                      id="search"
                      type="search"
                      placeholder="Search groceries"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                    />
                  </div>
                )}
                {categories.length > 1 && (
                  <div className="chips" role="group" aria-label="Show category">
                    {['All', ...[...categories].sort((a, b) => a.localeCompare(b))].map((c) => (
                      <button
                        key={c}
                        className="chip"
                        aria-pressed={shelf === c}
                        onClick={() => setShelf(c)}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {groups.length === 0 && noMatches ? (
                <p className="empty">
                  No groceries match{query.trim() ? ` “${query}”` : ' this category'}.{' '}
                  <button
                    className="link"
                    onClick={() => {
                      setQuery('')
                      setShelf('All')
                    }}
                  >
                    Show all products
                  </button>
                </p>
              ) : (
                groups.map(([category, list]) => (
                  <div className="group" key={category}>
                    <h2>
                      {category} <span className="count">{list.length}</span>
                    </h2>
                    <ul className="grid">
                      {list.map((item) => (
                        <ItemRow
                          key={item.id}
                          item={item}
                          isNew={item.id === newId}
                          isEditing={item.id === editing?.id}
                          onEdit={() => {
                            setEditing(item)
                            document.getElementById('add')?.scrollIntoView({ block: 'start' })
                          }}
                          onQty={(qty) => updateItem(item.id, { qty })}
                          onRemove={() => removeItem(item.id)}
                        />
                      ))}
                    </ul>
                  </div>
                ))
              )}
            </section>
          )}
        </main>
      </div>

      <ChangeCalculator total={stockValue} />
    </>
  )
}
