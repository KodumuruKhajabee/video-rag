import { useState, useRef } from 'react';
import VideoPlayer from './components/VideoPlayer';
import ChatInterface from './components/ChatInterface';

function App() {
  const [videoUrl, setVideoUrl] = useState('');
  const [currentVideoUrl, setCurrentVideoUrl] = useState('');
  const [videoId, setVideoId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const playerRef = useRef(null);

  const extractVideoId = (url) => {
    const patterns = [
      /(?:v=|\/)([0-9A-Za-z_-]{11}).*/,
      /(?:embed\/)([0-9A-Za-z_-]{11})/,
      /^([0-9A-Za-z_-]{11})$/
    ];
    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match) return match[1];
    }
    return null;
  };

  const handleIngest = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const extractedId = extractVideoId(videoUrl);
    if (!extractedId) {
      setError('Invalid YouTube URL. Please check and try again.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/ingest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: videoUrl })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to ingest video');
      }

      const data = await response.json();
      setVideoId(data.video_id);
      setCurrentVideoUrl(videoUrl);
      setSuccess(`Successfully ingested! Processed ${data.chunks_processed} chunks.`);
      setVideoUrl('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleTimestampClick = (seconds) => {
    if (playerRef.current) {
      playerRef.current.seekTo(seconds);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-950 via-yellow-900 to-orange-900 relative overflow-hidden">
      {/* Animated background blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-amber-600 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-yellow-700 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
        <div className="absolute top-1/2 left-1/2 w-80 h-80 bg-orange-700 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
      </div>

      <div className="container mx-auto px-4 py-3 h-screen flex flex-col relative z-10">
        {/* Header */}
        <header className="mb-3 text-center">
          <div className="flex items-center justify-center gap-2 mb-1">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-amber-500 to-orange-500 rounded-full blur opacity-75"></div>
              <svg className="w-8 h-8 text-white relative z-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                  d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                  d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-yellow-400 to-orange-400 tracking-tight">
              TubeMind
            </h1>
          </div>
          <p className="text-amber-200 text-xs font-light tracking-wide">
            AI-Powered YouTube Intelligence
          </p>
        </header>

        {/* URL Input */}
        <div className="bg-white/10 backdrop-blur-xl rounded-lg shadow-lg p-3 mb-3 border border-white/20">
          <form onSubmit={handleIngest} className="flex gap-2">
            <input
              type="text"
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              placeholder="Paste YouTube URL here..."
              disabled={loading}
              className="flex-1 px-3 py-2.5 bg-white/90 rounded-lg focus:outline-none text-gray-800 text-sm"
            />
            <button
              type="submit"
              disabled={loading || !videoUrl.trim()}
              className="px-4 py-2.5 bg-gradient-to-r from-amber-600 to-orange-600 text-white rounded-lg hover:scale-105 transition-all text-sm"
            >
              {loading ? 'Processing...' : 'Ingest Video'}
            </button>
          </form>

          {(error || success) && (
            <div className={`mt-2 p-2 rounded-lg text-xs ${error ? 'bg-red-500/20 text-red-100' : 'bg-green-500/20 text-green-100'}`}>
              {error || success}
            </div>
          )}
        </div>

        {/* Main Content */}
        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-3 h-[calc(100vh-180px)]">
          {/* Video */}
          <div className="lg:col-span-6 bg-black/40 backdrop-blur-xl rounded-lg overflow-hidden border border-white/10">
            {currentVideoUrl ? (
              <VideoPlayer ref={playerRef} url={currentVideoUrl} />
            ) : (
              <div className="h-full flex items-center justify-center text-white/60 text-sm">
                Paste a YouTube URL and click Ingest Video
              </div>
            )}
          </div>

          {/* Chat */}
          <div className="lg:col-span-6 bg-gradient-to-br from-white/98 to-gray-50/98 backdrop-blur-xl rounded-lg shadow-xl overflow-hidden border border-gray-200/50 flex flex-col">
            <div className="px-4 py-3 border-b bg-gradient-to-r from-amber-50 to-orange-50">
              <h3 className="text-base font-bold text-gray-800">AI Assistant</h3>
              <p className="text-xs text-gray-600">Ask about the video content</p>
            </div>
            <div className="flex-1 min-h-0">
              <ChatInterface videoId={videoId} onTimestampClick={handleTimestampClick} />
            </div>
          </div>
        </div>

        {/* Footer */}
        <footer className="mt-2 text-center">
          <p className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300/80 via-yellow-300/80 to-orange-300/80 text-xs">
            DESIGNED BY KHAJU ✨
          </p>
        </footer>
      </div>
    </div>
  );
}

export default App;
