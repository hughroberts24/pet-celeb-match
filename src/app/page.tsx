'use client';

import { useState, useRef } from 'react';

interface Result {
  celebrity: string;
  explanation: string;
  matchScore: number;
}

export default function Home() {
  const [image, setImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please upload an image file');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      setImage(e.target?.result as string);
      setResult(null);
      setError(null);
    };
    reader.readAsDataURL(file);
  };

  const analyzeImage = async () => {
    if (!image) return;

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image }),
      });

      if (!response.ok) {
        throw new Error('Failed to analyze image');
      }

      const data = await response.json();
      setResult(data);
    } catch (err) {
      setError('Something went wrong. Please try again!');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const reset = () => {
    setImage(null);
    setResult(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-purple-600 via-pink-500 to-orange-400">
      <div className="container mx-auto px-4 py-12 max-w-2xl">
        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-5xl md:text-6xl font-bold text-white mb-4 drop-shadow-lg">
            🐾 Pet Celeb Match
          </h1>
          <p className="text-xl text-white/90">
            Upload a photo of your pet and discover their celebrity lookalike!
          </p>
        </div>

        {/* Upload Card */}
        <div className="bg-white rounded-3xl shadow-2xl p-8 mb-8">
          {!image ? (
            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-4 border-dashed border-purple-300 rounded-2xl p-12 text-center cursor-pointer hover:border-purple-500 hover:bg-purple-50 transition-all"
            >
              <div className="text-6xl mb-4">📸</div>
              <p className="text-xl font-semibold text-gray-700 mb-2">
                Drop your pet photo here
              </p>
              <p className="text-gray-500">or click to browse</p>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
            </div>
          ) : (
            <div className="space-y-6">
              {/* Preview */}
              <div className="relative">
                <img
                  src={image}
                  alt="Your pet"
                  className="w-full h-80 object-cover rounded-2xl"
                />
                <button
                  onClick={reset}
                  className="absolute top-3 right-3 bg-black/50 hover:bg-black/70 text-white rounded-full p-2 transition-colors"
                >
                  ✕
                </button>
              </div>

              {/* Result */}
              {result && (
                <div className="bg-gradient-to-r from-purple-100 to-pink-100 rounded-2xl p-6 text-center">
                  <div className="text-4xl mb-3">⭐</div>
                  <h2 className="text-2xl font-bold text-purple-800 mb-2">
                    Your pet looks like...
                  </h2>
                  <p className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600 mb-4">
                    {result.celebrity}
                  </p>
                  <p className="text-gray-700 text-lg mb-4">
                    {result.explanation}
                  </p>
                  <div className="inline-flex items-center gap-2 bg-white rounded-full px-4 py-2 shadow">
                    <span className="text-purple-600 font-semibold">Match Score:</span>
                    <span className="text-2xl font-bold text-pink-500">{result.matchScore}%</span>
                  </div>
                </div>
              )}

              {/* Error */}
              {error && (
                <div className="bg-red-100 text-red-700 rounded-xl p-4 text-center">
                  {error}
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-4">
                <button
                  onClick={reset}
                  className="flex-1 py-4 rounded-xl border-2 border-purple-300 text-purple-600 font-semibold hover:bg-purple-50 transition-colors"
                >
                  Try Another Photo
                </button>
                {!result && (
                  <button
                    onClick={analyzeImage}
                    disabled={isLoading}
                    className="flex-1 py-4 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white font-semibold hover:from-purple-700 hover:to-pink-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isLoading ? (
                      <span className="flex items-center justify-center gap-2">
                        <span className="animate-spin">🔮</span>
                        Analyzing...
                      </span>
                    ) : (
                      'Find Celebrity Match ✨'
                    )}
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <p className="text-center text-white/70 text-sm">
          Works with dogs, cats, hamsters, and any pet with star quality! 🌟
        </p>
      </div>
    </main>
  );
}
