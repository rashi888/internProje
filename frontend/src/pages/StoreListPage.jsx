import { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

export default function StoreListPage() {
  const { user } = useAuth();
  const [stores, setStores] = useState([]);
  const [search, setSearch] = useState({ name: '', address: '' });
  const [rating, setRating] = useState({});

  useEffect(() => {
    loadStores();
  }, []);

  const loadStores = async () => {
    const response = await axios.get('http://localhost:5000/api/store', {
      headers: { Authorization: `Bearer ${user.token}` },
      params: search,
    });
    setStores(response.data);
  };

  const handleSubmitRating = async (storeId) => {
    if (!rating[storeId]) return;
    await axios.post(
      `http://localhost:5000/api/store/${storeId}/rating`,
      { score: Number(rating[storeId]) },
      { headers: { Authorization: `Bearer ${user.token}` } }
    );
    loadStores();
  };

  return (
    <div className="container">
      <div className="card">
        <h1>Stores</h1>
        <div className="input-group">
          <label>Search name</label>
          <input value={search.name} onChange={(e) => setSearch({ ...search, name: e.target.value })} />
        </div>
        <div className="input-group">
          <label>Search address</label>
          <input value={search.address} onChange={(e) => setSearch({ ...search, address: e.target.value })} />
        </div>
        <button onClick={loadStores}>Search</button>
        <table className="table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Address</th>
              <th>Overall Rating</th>
              <th>Your Rating</th>
              <th>Submit</th>
            </tr>
          </thead>
          <tbody>
            {stores.map((store) => (
              <tr key={store.id}>
                <td>{store.name}</td>
                <td>{store.address}</td>
                <td>{store.overallRating.toFixed(1)}</td>
                <td>{store.submittedRating || '-'}</td>
                <td>
                  <select value={rating[store.id] || ''} onChange={(e) => setRating({ ...rating, [store.id]: e.target.value })}>
                    <option value="">Rate</option>
                    {[1, 2, 3, 4, 5].map((value) => (
                      <option key={value} value={value}>
                        {value}
                      </option>
                    ))}
                  </select>
                  <button onClick={() => handleSubmitRating(store.id)} className="secondary" style={{ marginLeft: 8 }}>
                    Submit
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
