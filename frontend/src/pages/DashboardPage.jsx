import { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const [stats, setStats] = useState(null);
  const [stores, setStores] = useState([]);

  useEffect(() => {
    if (user?.role === 'ADMIN') {
      axios
        .get('http://localhost:5000/api/admin/dashboard', {
          headers: { Authorization: `Bearer ${user.token}` },
        })
        .then((res) => setStats(res.data));
    }
    if (user?.role === 'STORE_OWNER') {
      axios
        .get('http://localhost:5000/api/user/store-owner/dashboard', {
          headers: { Authorization: `Bearer ${user.token}` },
        })
        .then((res) => setStores(res.data));
    }
  }, [user]);

  const handleLogout = () => logout();

  return (
    <div className="container">
      <div className="card">
        <h1>Dashboard</h1>
        <p>Welcome, {user?.name}</p>
        <button onClick={handleLogout} className="secondary">Logout</button>
        {user?.role === 'ADMIN' && (
          <div>
            <h2>Admin overview</h2>
            <div>Total users: {stats?.userCount}</div>
            <div>Total stores: {stats?.storeCount}</div>
            <div>Total ratings: {stats?.ratingCount}</div>
          </div>
        )}
        {user?.role === 'STORE_OWNER' && (
          <div>
            <h2>Your stores</h2>
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Average Rating</th>
                  <th>Reviewers</th>
                </tr>
              </thead>
              <tbody>
                {stores.map((store) => (
                  <tr key={store.storeId}>
                    <td>{store.name}</td>
                    <td>{store.averageRating.toFixed(1)}</td>
                    <td>{store.reviewers.length}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
