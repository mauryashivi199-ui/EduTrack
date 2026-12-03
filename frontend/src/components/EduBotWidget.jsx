import { useEffect, useState } from 'react';
import { Bot, Send, Sparkles, X } from 'lucide-react';
import { apiRequest } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';

const DEFAULT_SUGGESTIONS = {
  public: ['Show MGIMT details', 'How does tenant isolation work?', 'What AWS services are used?'],
  super_admin: ['Platform summary', 'Show pending approvals', 'Check RLS security'],
  institution_admin: ['Low attendance alerts', 'Branch-wise overview', 'Pending fee summary'],
  faculty: ['Low attendance alerts', 'Branch-wise overview', 'Campus live summary'],
  student: ['What is my attendance?', 'Show my exam results', 'Check my fee status'],
};

export default function EduBotWidget() {
  const { user, accessToken, inspectInstitution } = useAuth();
  const roleKey = user?.role || 'public';

  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState(DEFAULT_SUGGESTIONS[roleKey]);
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      sender: 'bot',
      text: 'Hi! I am EduBot AI. Ask me about live campus attendance, branches, exam results, fees, or EduTrack multi-tenant architecture.',
    },
  ]);

  useEffect(() => {
    setSuggestions(DEFAULT_SUGGESTIONS[roleKey] || DEFAULT_SUGGESTIONS.public);
  }, [roleKey]);

  const sendMessage = async (text) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const userMsg = { id: `u-${Date.now()}`, sender: 'user', text: trimmed };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await apiRequest('/ai/chat', {
        method: 'POST',
        token: accessToken,
        institutionId: inspectInstitution?.id || null,
        body: { message: trimmed },
      });

      setMessages((prev) => [
        ...prev,
        { id: `b-${Date.now()}`, sender: 'bot', text: res.reply },
      ]);
      if (Array.isArray(res.suggestions) && res.suggestions.length > 0) {
        setSuggestions(res.suggestions);
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          sender: 'bot',
          text: err.message || 'Unable to reach EduBot AI right now. Make sure the backend container is running.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage(input);
  };

  return (
    <div className="edubot-root">
      {open && (
        <section className="edubot-drawer" aria-label="EduBot AI Assistant">
          <header className="edubot-header">
            <div className="edubot-header__left">
              <div className="edubot-avatar">
                <Bot size={18} />
              </div>
              <div>
                <strong>EduBot AI Copilot</strong>
                <span>
                  {user ? `${user.role.replace('_', ' ')} · RLS Scoped` : 'Campus & Cloud Assistant'}
                </span>
              </div>
            </div>
            <button
              type="button"
              className="edubot-close"
              aria-label="Close AI Assistant"
              onClick={() => setOpen(false)}
            >
              <X size={16} />
            </button>
          </header>

          <div className="edubot-messages">
            {messages.map((m) => (
              <div key={m.id} className={`edubot-msg edubot-msg--${m.sender}`}>
                {m.text}
              </div>
            ))}
            {loading && <div className="edubot-msg edubot-msg--bot">Thinking...</div>}
          </div>

          <div className="edubot-suggestions">
            {suggestions.map((s) => (
              <button
                key={s}
                type="button"
                className="edubot-chip"
                onClick={() => sendMessage(s)}
              >
                <Sparkles size={11} />
                <span>{s}</span>
              </button>
            ))}
          </div>

          <form className="edubot-form" onSubmit={handleSubmit}>
            <input
              type="text"
              placeholder="Ask EduBot anything..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
            />
            <button type="submit" disabled={loading || !input.trim()} aria-label="Send">
              <Send size={15} />
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        className="edubot-fab"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Toggle EduBot AI"
      >
        <Bot size={20} />
        <span>EduBot AI</span>
      </button>
    </div>
  );
}
