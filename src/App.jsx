import React, { useEffect, useState } from 'react';

function ItemList({ items, onSelect }) {
  return (
    <ul>
      {items.map((item) => (
        <li key={item.id}>
          <button onClick={() => onSelect(item)}>
            {item.name}
          </button>
        </li>
      ))}
    </ul>
  );
}

function ItemDetails({ item, onBack }) {
  return (
    <section>
      <h2>{item.name}</h2>
      <p>Price: {item.price ?? 'Not available'}</p>
      <button onClick={onBack}>Back</button>
    </section>
  );
}

function AddForm({ onAdd }) {
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();

    if (!name.trim()) {
      setError('Name is required');
      return;
    }

    setError('');
    setSaving(true);

    try {
      await onAdd({ name: name.trim() });
      setName('');
    } catch {
      setError('Failed to add item');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2>Add Item</h2>

      <label htmlFor="name">Name</label>
      <input
        id="name"
        value={name}
        onChange={(event) => {
          setName(event.target.value);
          setError('');
        }}
      />

      {error && <p role="alert">{error}</p>}

      <button type="submit" disabled={saving}>
        Add
      </button>
    </form>
  );
}

export default function App() {
  const [items, setItems] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function fetchItems() {
    const response = await fetch('/api/items');

    if (!response.ok) {
      throw new Error('Failed to load items');
    }

    return await response.json();
  }

  useEffect(() => {
    async function loadItems() {
      try {
        const data = await fetchItems();
        setItems(data);
      } catch {
        setError('Error: Failed to load items');
      } finally {
        setLoading(false);
      }
    }

    loadItems();
  }, []);

  async function addItem(item) {
    const response = await fetch('/api/items', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(item)
    });

    if (!response.ok) {
      throw new Error('Failed to add item');
    }

    const newItem = await response.json();

    try {
      const updatedItems = await fetchItems();

      if (updatedItems.some((i) => i.id === newItem.id)) {
        setItems(updatedItems);
      } else {
        setItems([...updatedItems, newItem]);
      }
    } catch {
      setItems((previousItems) => [...previousItems, newItem]);
    }
  }

  return (
    <main>
      <h1>Items</h1>

      {loading && <p role="status">Loading...</p>}

      {error && <p role="alert">{error}</p>}

      {!loading && !error && (
        <>
          {selectedItem ? (
            <ItemDetails
              item={selectedItem}
              onBack={() => setSelectedItem(null)}
            />
          ) : (
            <ItemList
              items={items}
              onSelect={setSelectedItem}
            />
          )}

          <AddForm onAdd={addItem} />
        </>
      )}
    </main>
  );
}