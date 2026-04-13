import React, { useState, useEffect, useRef } from 'react';
import { io } from 'socket.io-client';
import { 
  Send, Minimize2, MessageSquare, LayoutDashboard, ShoppingBag, 
  Users, BarChart3, Settings, Search, Bell, Hexagon, TrendingUp
} from 'lucide-react';
import './index.css';

const socket = io('http://localhost:3001');

const TEMPLATE_QUESTIONS = [
  "Where is my order?",
  "How do I return an item?",
  "Do you offer international shipping?",
  "What are your business hours?"
];

function App() {
  const [messages, setMessages] = useState([]);
  const [inputData, setInputData] = useState('');
  const [role, setRole] = useState('Customer');
  const [isOpen, setIsOpen] = useState(true);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    socket.on('initial_messages', (data) => {
      setMessages(data);
    });

    socket.on('receive_message', (data) => {
      setMessages((prev) => [...prev, data]);
    });

    return () => {
      socket.off('initial_messages');
      socket.off('receive_message');
    };
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessageText = (text) => {
    if (text.trim()) {
      socket.emit('send_message', {
        text: text,
        sender: role
      });
      setInputData('');
    }
  };

  const handleSend = (e) => {
    e.preventDefault();
    sendMessageText(inputData);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSend(e);
    }
  };

  return (
    <div className="dashboard-layout">
      {/* SIDEBAR NAVIGATION */}
      <div className="sidebar">
        <div className="sidebar-logo">
          <Hexagon size={28} color="#a855f7" />
          <span>Lumina Store</span>
        </div>
        <div className="nav-item active"><LayoutDashboard size={20} /> Dashboard</div>
        <div className="nav-item"><ShoppingBag size={20} /> Products</div>
        <div className="nav-item"><Users size={20} /> Customers</div>
        <div className="nav-item"><BarChart3 size={20} /> Analytics</div>
        <div style={{ flex: 1 }}></div>
        <div className="nav-item"><Settings size={20} /> Settings</div>
      </div>

      {/* MAIN CONTENT AREA */}
      <div className="main-content">
        <div className="top-header">
          <div className="search-bar">
            <Search size={18} />
            <input type="text" placeholder="Search orders, customers, or products..." />
          </div>
          <div className="header-actions">
            {/* Context Switcher for Demonstration */}
            <div className="role-switch">
              <label>View As:</label>
              <select value={role} onChange={(e) => setRole(e.target.value)}>
                <option value="Customer">Customer User</option>
                <option value="Support Agent">Admin / Support</option>
              </select>
            </div>
            
            <Bell size={20} style={{ color: 'var(--text-muted)', cursor: 'pointer' }} />
            <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'var(--primary-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 'bold' }}>
              {role === 'Customer' ? 'CU' : 'AD'}
            </div>
          </div>
        </div>

        <div className="dashboard-content">
          <div className="dashboard-title">Overview</div>
          
          <div className="stats-grid">
            <div className="stat-card">
              <h3><ShoppingBag size={16}/> Total Revenue</h3>
              <div className="value">$24,592.00</div>
              <div className="growth"><TrendingUp size={14} style={{verticalAlign: 'text-bottom', marginRight: 4}}/> +12.5% from last month</div>
            </div>
            <div className="stat-card">
              <h3><LayoutDashboard size={16}/> Active Orders</h3>
              <div className="value">142</div>
              <div className="growth"><TrendingUp size={14} style={{verticalAlign: 'text-bottom', marginRight: 4}}/> +5.2% from last week</div>
            </div>
            <div className="stat-card">
              <h3><Users size={16}/> Online Visitors</h3>
              <div className="value">891</div>
              <div className="growth" style={{ color: 'var(--text-muted)' }}>Steady traffic</div>
            </div>
          </div>

          <div className="recent-orders">
            <h2>Recent Transactions</h2>
            <table className="table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Product</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>#ORD-7352</td>
                  <td>Jane Doe</td>
                  <td>HyperX Gaming Mouse</td>
                  <td>$59.99</td>
                  <td><span className="tag">Paid</span></td>
                </tr>
                <tr>
                  <td>#ORD-7351</td>
                  <td>Michael Chen</td>
                  <td>Mechanical Keyboard K8</td>
                  <td>$124.50</td>
                  <td><span className="tag pending">Pending</span></td>
                </tr>
                <tr>
                  <td>#ORD-7350</td>
                  <td>Sarah Smith</td>
                  <td>USB-C Hub Pro</td>
                  <td>$45.00</td>
                  <td><span className="tag">Paid</span></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* FLOATING CHAT WIDGET */}
      {!isOpen && (
        <button 
          onClick={() => setIsOpen(true)}
          style={{
            position: 'fixed', bottom: 24, right: 24,
            width: 64, height: 64,
            borderRadius: '50%', background: 'var(--primary-gradient)',
            color: 'white', border: 'none', cursor: 'pointer',
            boxShadow: '0 10px 25px rgba(99, 102, 241, 0.4)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            transition: 'transform 0.2s', zIndex: 9999
          }}
          onMouseOver={e => e.currentTarget.style.transform = 'scale(1.05)'}
          onMouseOut={e => e.currentTarget.style.transform = 'scale(1)'}
        >
          <MessageSquare size={28} />
        </button>
      )}

      {isOpen && (
        <div className="chat-container">
          <div className="chat-header">
            <div className="chat-header-title">
              <div className="chat-status-indicator"></div>
              <span>Lumina Support Chat</span>
            </div>
            <button 
              onClick={() => setIsOpen(false)}
              style={{ background: 'transparent', border: 'none', color: 'rgba(255,255,255,0.7)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s', padding: '6px', borderRadius: '8px', zIndex: 10 }}
              title="Close Panel"
              onMouseOver={e => { e.currentTarget.style.color = 'white'; e.currentTarget.style.background = 'rgba(255,255,255,0.1)'; }}
              onMouseOut={e => { e.currentTarget.style.color = 'rgba(255,255,255,0.7)'; e.currentTarget.style.background = 'transparent'; }}
            >
              <Minimize2 size={20} />
            </button>
          </div>
          
          <div className="chat-messages">
            {messages.map((msg) => {
              const isMine = msg.sender === role;
              const msgClass = isMine ? 'message-user' : 'message-support';

              return (
                <div key={msg.id} className={`message-bubble ${msgClass}`}>
                  {msg.text}
                  <div className="message-meta">
                    {msg.sender} • {new Date(msg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                  </div>
                </div>
              )
            })}
            
            {role === 'Customer' && (
              <div style={{display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '10px', animation: 'slideUp 0.4s ease forwards'}}>
                {messages.length === 0 && <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textAlign: 'center', marginBottom: '4px', letterSpacing: '0.5px'}}>Frequently asked questions:</span>}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {TEMPLATE_QUESTIONS.map((q, idx) => (
                    <button 
                      key={idx} 
                      onClick={() => sendMessageText(q)}
                      className="template-btn"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="chat-input-area">
            <input 
              type="text" 
              className="chat-input"
              placeholder="Type your message..."
              value={inputData}
              onChange={(e) => setInputData(e.target.value)}
              onKeyPress={handleKeyPress}
            />
            <button className="chat-send-btn" onClick={handleSend}>
              <Send size={18} style={{ transform: 'translateX(-1px)' }}/>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
