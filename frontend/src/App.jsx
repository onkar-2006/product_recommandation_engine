import { useState, useEffect, useRef } from 'react';
import { marked } from 'marked';
import { 
  Sparkles, 
  Bot, 
  Search, 
  Plus, 
  ChevronDown, 
  ArrowUp, 
  Tag, 
  ExternalLink, 
  Star, 
  AlertTriangle,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

const API_BASE = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
  ? 'http://127.0.0.1:8000'
  : '';

function App() {
  const [productName, setProductName] = useState('');
  const [view, setView] = useState('home'); // 'home' or 'chat'
  const [loading, setLoading] = useState(false);
  const [loadingText, setLoadingText] = useState('Searching e-commerce platforms...');
  const [deals, setDeals] = useState([]);
  const [recommendation, setRecommendation] = useState('');
  const [error, setError] = useState('');

  const loadingIntervalRef = useRef(null);
  const sliderRef = useRef(null);

  const scrollDeals = (direction) => {
    if (sliderRef.current) {
      const scrollAmount = 260;
      sliderRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  const startLoadingSimulation = () => {
    setLoadingText('Searching Amazon, Flipkart, Meesho & Myntra...');
    let elapsed = 0;
    
    loadingIntervalRef.current = setInterval(() => {
      elapsed += 1;
      if (elapsed === 4) {
        setLoadingText('Extracting product deals & page URLs...');
      } else if (elapsed === 8) {
        setLoadingText('Analyzing pricing and generating recommendation...');
      }
    }, 1000);
  };

  const handleSearchSubmit = async (query) => {
    if (!query.trim()) return;

    setView('chat');
    setLoading(true);
    setDeals([]);
    setRecommendation('');
    setError('');
    
    startLoadingSimulation();

    try {
      const response = await fetch(`${API_BASE}/api/research`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ product_name: query }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'An error occurred during research.');
      }

      setDeals(data.extracted_deals || []);
      setRecommendation(data.recommendation || '');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
      if (loadingIntervalRef.current) {
        clearInterval(loadingIntervalRef.current);
      }
    }
  };

  const onInitialSubmit = (e) => {
    e.preventDefault();
    handleSearchSubmit(productName);
  };

  const onChatSubmit = (e) => {
    e.preventDefault();
    const query = e.target.elements.chatInput.value.trim();
    if (!query) return;
    
    setProductName(query);
    e.target.elements.chatInput.value = '';
    handleSearchSubmit(query);
  };

  const getAvailabilityClass = (avail) => {
    const text = (avail || '').toLowerCase();
    if (text.includes('in stock') || text.includes('available')) return 'in-stock';
    if (text.includes('out of stock')) return 'out-of-stock';
    return 'unknown';
  };

  return (
    <>
      <div className="glow-bg"></div>

      {/* Navbar Header */}
      <header className="navbar">
        <div className="brand">
          <span class="brand-name">SmartBuy <span class="brand-accent">AI</span></span>
        </div>
        <div className="nav-actions">
          <button className="upgrade-btn">
            <Star size={14} fill="#a8c7fa" />
            <span>Upgrade</span>
          </button>
          <div className="profile-avatar">
            <span>O</span>
          </div>
        </div>
      </header>

      <main className="app-container">
        {/* Home view */}
        {view === 'home' && (
          <div className="home-view">
            <div className="hero-section">
              <h1 className="greeting">Hi Onkar, what's on your mind?</h1>
            </div>
            
            <div className="search-container">
              <form onSubmit={onInitialSubmit} className="search-box">
                <button type="button" className="search-box-btn plus-btn">
                  <Plus size={20} />
                </button>
                <input 
                  type="text" 
                  value={productName}
                  onChange={(e) => setProductName(e.target.value)}
                  placeholder="Research a product (e.g. iPhone 16 Pro 256GB India)" 
                  required 
                  autoComplete="off"
                />
                <div className="search-box-actions">
                  <div className="model-badge">
                    <span>Shopping ReAct</span>
                    <ChevronDown size={12} />
                  </div>
                  <button type="submit" className="search-box-btn submit-btn">
                    <ArrowUp size={20} />
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Chat view */}
        {view === 'chat' && (
          <div className="chat-view">
            {/* User message block */}
            <div className="user-message-row">
              <div className="avatar user-avatar">O</div>
              <div className="message-text">{productName}</div>
            </div>

            {/* Agent response block */}
            <div className="agent-message-row">
              <div className="avatar agent-avatar">
                <Bot size={18} />
              </div>
              <div className="agent-content-area">
                {loading && (
                  <div className="agent-loader">
                    <div className="pulse-bar">
                      <div className="bar bar-1"></div>
                      <div className="bar bar-2"></div>
                      <div className="bar bar-3"></div>
                    </div>
                    <p className="loader-status">{loadingText}</p>
                  </div>
                )}

                {error && (
                  <div style={{ background: 'rgba(239, 68, 68, 0.05)', border: '1px solid rgba(239, 68, 68, 0.2)', padding: '1.25rem', borderRadius: '16px', display: 'flex', gap: '0.8rem', alignItems: 'center', color: '#f87171' }}>
                    <AlertTriangle size={20} />
                    <p>Error: {error}</p>
                  </div>
                )}

                {!loading && !error && (
                  <div className="agent-results">
                    {/* Deals Grid */}
                    <div className="deals-section">
                      <h3 className="results-subtitle">
                        <Tag size={16} />
                        <span>Deals Found</span>
                      </h3>
                      {deals.length === 0 ? (
                        <div style={{ background: 'rgba(255,255,255,0.02)', padding: '1.5rem', borderRadius: '16px', textAlign: 'center', color: '#8e918f' }}>
                          No direct deals could be parsed from the search results.
                        </div>
                      ) : deals.length >= 5 ? (
                        <div className="slider-wrapper">
                          <button type="button" className="slider-arrow prev" onClick={() => scrollDeals('left')}>
                            <ChevronLeft size={20} />
                          </button>
                          <div className="deals-slider" ref={sliderRef}>
                            {deals.map((deal, idx) => (
                              <div key={idx} className="deal-card slider-card">
                                <div className="deal-header">
                                  <span className="store-name">{deal.store}</span>
                                  <span className={`avail-badge ${getAvailabilityClass(deal.availability)}`}>
                                    {deal.availability || 'Unknown'}
                                  </span>
                                </div>
                                {deal.image_url && (
                                  <div className="deal-image-container">
                                    <img src={deal.image_url} alt={`${deal.store} product`} className="deal-image" />
                                  </div>
                                )}
                                <div className="deal-price-box">
                                  <div className="price-title">Price</div>
                                  <div className="price-value">{deal.price}</div>
                                </div>
                                <div className="deal-delivery">
                                  <span>Delivery: {deal.delivery || 'N/A'}</span>
                                </div>
                                <a href={deal.url} target="_blank" rel="noopener noreferrer" className="buy-btn">
                                  <span>Go to Store</span>
                                  <ExternalLink size={12} />
                                </a>
                              </div>
                            ))}
                          </div>
                          <button type="button" className="slider-arrow next" onClick={() => scrollDeals('right')}>
                            <ChevronRight size={20} />
                          </button>
                        </div>
                      ) : (
                        <div className="deals-grid">
                          {deals.map((deal, idx) => (
                            <div key={idx} className="deal-card">
                              <div className="deal-header">
                                <span className="store-name">{deal.store}</span>
                                <span className={`avail-badge ${getAvailabilityClass(deal.availability)}`}>
                                  {deal.availability || 'Unknown'}
                                </span>
                              </div>
                              {deal.image_url && (
                                <div className="deal-image-container">
                                  <img src={deal.image_url} alt={`${deal.store} product`} className="deal-image" />
                                </div>
                              )}
                              <div className="deal-price-box">
                                <div className="price-title">Price</div>
                                <div className="price-value">{deal.price}</div>
                              </div>
                              <div className="deal-delivery">
                                <span>Delivery: {deal.delivery || 'N/A'}</span>
                              </div>
                              <a href={deal.url} target="_blank" rel="noopener noreferrer" className="buy-btn">
                                <span>Go to Store</span>
                                <ExternalLink size={12} />
                              </a>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Recommendation markdown block */}
                    {recommendation && (
                      <div className="recommendations-section">
                        <h3 className="results-subtitle">
                          <Sparkles size={16} />
                          <span>AI Analysis & Verdict</span>
                        </h3>
                        <div 
                          className="advice-content markdown-body"
                          dangerouslySetInnerHTML={{ __html: marked.parse(recommendation) }}
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Bottom search container */}
            <div className="bottom-input-container">
              <form onSubmit={onChatSubmit} className="search-box">
                <button type="button" className="search-box-btn plus-btn">
                  <Plus size={20} />
                </button>
                <input 
                  type="text" 
                  name="chatInput"
                  placeholder="Ask search agent another product..." 
                  required 
                  autoComplete="off"
                />
                <div className="search-box-actions">
                  <div className="model-badge">
                    <span>Shopping ReAct</span>
                    <ChevronDown size={12} />
                  </div>
                  <button type="submit" className="search-box-btn submit-btn">
                    <ArrowUp size={20} />
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </>
  );
}

export default App;
