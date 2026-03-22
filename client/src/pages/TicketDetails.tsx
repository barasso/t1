import React, { useEffect, useState } from 'react';
import api from '../api';
import { useParams } from 'react-router-dom';

const TicketDetails: React.FC = () => {
  const { id } = useParams();
  const [ticket, setTicket] = useState<any>(null);
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState('');
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      setUser(JSON.parse(userStr));
    } else {
      window.location.href = '/login';
    }
    fetchTicket();
  }, [id]);

  const fetchTicket = async () => {
    try {
      const { data } = await api.get(`/tickets/${id}/messages`);
      setTicket(data.ticket);
      setMessages(data.messages);
    } catch (err) {
      console.error(err);
      window.location.href = '/';
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post(`/tickets/${id}/messages`, { message });
      setMessage('');
      fetchTicket();
    } catch (err) {
      console.error(err);
    }
  };

  if (!ticket || !user) return <div>Loading...</div>;

  return (
    <div style={{ maxWidth: '800px', margin: '2rem auto', padding: '1rem' }}>
      <button onClick={() => window.location.href = '/'}>Back to Dashboard</button>
      <h2>Ticket: {ticket.title}</h2>
      <p style={{ backgroundColor: '#f9f9f9', padding: '1rem', border: '1px solid #eee' }}>{ticket.description}</p>
      <p>Status: <span style={{ fontWeight: 'bold' }}>{ticket.status}</span></p>

      <section style={{ marginTop: '2rem' }}>
        <h3>Conversation</h3>
        <div style={{ border: '1px solid #ccc', padding: '1rem', height: '400px', overflowY: 'auto', marginBottom: '1rem' }}>
          {messages.map((msg: any) => (
            <div key={msg.id} style={{ marginBottom: '1rem', textAlign: msg.senderId === user.id ? 'right' : 'left' }}>
              <div style={{ display: 'inline-block', padding: '0.5rem', borderRadius: '8px', backgroundColor: msg.senderRole === 'support' ? '#e0f7fa' : '#fff9c4' }}>
                <p style={{ fontSize: '0.8rem', margin: 0, fontWeight: 'bold' }}>{msg.sender} ({msg.senderRole})</p>
                <p style={{ margin: 0 }}>{msg.message}</p>
              </div>
            </div>
          ))}
        </div>

        <form onSubmit={handleSendMessage} style={{ display: 'flex' }}>
          <input
            style={{ flex: 1, padding: '0.5rem' }}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Type your reply here..."
            required
          />
          <button type="submit" style={{ marginLeft: '0.5rem' }}>Send</button>
        </form>
      </section>
    </div>
  );
};

export default TicketDetails;
