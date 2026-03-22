import React, { useEffect, useState } from 'react';
import api from '../api';

const Dashboard: React.FC = () => {
  const [tickets, setTickets] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      setUser(JSON.parse(userStr));
    } else {
      window.location.href = '/login';
    }
    fetchTickets();
  }, []);

  const fetchTickets = async () => {
    try {
      const { data } = await api.get('/tickets');
      setTickets(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/tickets', { title, description });
      setTitle('');
      setDescription('');
      fetchTickets();
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = '/login';
  };

  if (!user) return null;

  return (
    <div style={{ maxWidth: '800px', margin: '2rem auto', padding: '1rem' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>{user.role === 'support' ? 'Support Dashboard' : 'User Dashboard'}</h2>
        <button onClick={handleLogout}>Logout</button>
      </header>

      {user.role === 'user' && (
        <section style={{ marginBottom: '2rem', padding: '1rem', border: '1px solid #ccc' }}>
          <h3>Create New Ticket</h3>
          <form onSubmit={handleCreateTicket}>
            <div>
              <label>Title</label><br />
              <input id="ticket-title" style={{ width: '100%' }} value={title} onChange={(e) => setTitle(e.target.value)} required />
            </div>
            <div>
              <label>Description</label><br />
              <textarea style={{ width: '100%', height: '100px' }} value={description} onChange={(e) => setDescription(e.target.value)} required />
            </div>
            <button type="submit" style={{ marginTop: '0.5rem' }}>Submit Ticket</button>
          </form>
        </section>
      )}

      <section>
        <h3>Tickets</h3>
        <ul style={{ listStyle: 'none', padding: 0 }}>
          {tickets.map((ticket: any) => (
            <li key={ticket.id} style={{ padding: '1rem', borderBottom: '1px solid #eee' }}>
              <a href={`/tickets/${ticket.id}`} style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>{ticket.title}</a>
              <p>Status: <span style={{ color: ticket.status === 'open' ? 'red' : 'green' }}>{ticket.status}</span></p>
              {user.role === 'support' && <p>User: {ticket.creator}</p>}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
};

export default Dashboard;
