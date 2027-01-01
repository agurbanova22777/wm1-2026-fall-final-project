import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import DiscoveryPage from './pages/DiscoveryPage';
import ListingDetailPage from './pages/ListingDetailPage';
import FavoritesPage from './pages/FavoritesPage';
import ProfilePage from './pages/ProfilePage';
import PublicProfilePage from './pages/PublicProfilePage';

function Navbar() {
  const { users, activeUserId, switchUser, loadingUsers } = useAuth();
  return (
    <header>
      <nav>
        <Link to="/">Discover</Link> | <Link to="/favorites">Favourites</Link> |{' '}
        <Link to="/profile">Profile</Link> | <Link to="/provider">Provider</Link> |{' '}
        <Link to="/transactions">Transactions</Link> | <Link to="/dashboard">Dashboard</Link>
      </nav>
      {!loadingUsers && (
        <label>
          Active user:{' '}
          <select value={activeUserId} onChange={(e) => switchUser(e.target.value)}>
            {users.map((u) => <option key={u.id} value={u.id}>{u.name} ({u.id})</option>)}
          </select>
        </label>
      )}
    </header>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/" element={<DiscoveryPage />} />
          <Route path="/listings/:id" element={<p>TODO: ListingDetailPage (M03)</p>} />
          <Route path="/favorites" element={<p>TODO: FavoritesPage (M04)</p>} />
          <Route path="/profile" element={<p>TODO: ProfilePage (M01)</p>} />
          <Route path="/users/:id" element={<p>TODO: PublicProfilePage (M01)</p>} />
          <Route path="/provider" element={<p>TODO: ProviderPage (M05)</p>} />
          <Route path="/transactions" element={<p>TODO: TransactionsPage (M07)</p>} />
          <Route path="/dashboard" element={<p>TODO: DashboardPage (M09)</p>} />
          <Route path="*" element={<p>Page not found</p>} />
          <Route path="/listings/:id" element={<ListingDetailPage />} />
          <Route path="/favorites" element={<FavoritesPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/users/:id" element={<PublicProfilePage />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}