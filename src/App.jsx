import { useState } from 'react';
import './index.css';

function App() {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [image, setImage] = useState(null);
  const [error, setError] = useState(null);

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    
    setLoading(true);
    setImage(null);
    setError(null);
    
    try {
      const response = await fetch(
        "https://router.huggingface.co/nscale/v1/images/generations",
        {
          headers: {
            Authorization: `Bearer ${import.meta.env.VITE_HF_TOKEN}`,
            "Content-Type": "application/json",
          },
          method: "POST",
          body: JSON.stringify({
            response_format: "b64_json",
            prompt: prompt,
            model: "stabilityai/stable-diffusion-xl-base-1.0",
          }),
        }
      );

      if (!response.ok) {
        throw new Error("API request failed. Please try again.");
      }

      const data = await response.json();
      
      if (data && data.data && data.data[0] && data.data[0].b64_json) {
        setImage(`data:image/jpeg;base64,${data.data[0].b64_json}`);
      } else {
        throw new Error("Received unexpected response format from API.");
      }
    } catch (err) {
      setError(err.message || "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="card">
        <header className="header">
          <h1 className="title">
            <span className="gradient-text">Imagine</span> Studio
          </h1>
          <p className="subtitle">Transform your words into stunning visual art in seconds.</p>
        </header>

        <form className="generation-form" onSubmit={handleGenerate}>
          <div className="input-wrapper">
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe what you want to see..."
              className="prompt-input"
              disabled={loading}
              autoFocus
            />
            <button 
              type="submit" 
              className={`generate-btn ${loading ? 'loading' : ''}`}
              disabled={loading || !prompt.trim()}
            >
              {loading ? (
                <>
                  <span className="spinner"></span>
                  Generating...
                </>
              ) : (
                'Generate Image'
              )}
            </button>
          </div>
        </form>

        <div className="display-section">
          {loading && (
            <div className="loading-state">
              <div className="pulse-ring"></div>
              <p>Dreaming up your vision...</p>
            </div>
          )}
          
          {image && !loading && (
            <div className="image-container animate-in">
              <img src={image} alt="Generated result" className="generated-image" />
              <div className="image-overlay">
                <button className="icon-btn" title="Download">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                    <polyline points="7 10 12 15 17 10"></polyline>
                    <line x1="12" y1="15" x2="12" y2="3"></line>
                  </svg>
                </button>
                <button className="icon-btn" title="Share">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="18" cy="5" r="3"></circle>
                    <circle cx="6" cy="12" r="3"></circle>
                    <circle cx="18" cy="19" r="3"></circle>
                    <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line>
                    <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line>
                  </svg>
                </button>
              </div>
            </div>
          )}
          
          {!image && !loading && !error && (
            <div className="empty-state">
              <div className="empty-icon">✨</div>
              <p>Your creation will appear here</p>
            </div>
          )}

          {error && !loading && (
            <div className="error-state">
              <div className="error-icon">⚠️</div>
              <p className="error-message">{error}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
