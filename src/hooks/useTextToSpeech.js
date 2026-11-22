import { useEffect, useState, useRef } from 'react'

export function useTextToSpeech() {
  const [isSpeaking, setIsSpeaking] = useState(false)
  const audioRef = useRef(null)

  useEffect(() => {
    return () => {
      stopSpeaking()
    }
  }, [])

  const speakText = async (text) => {
    if (!text) return Promise.resolve();

    // eslint-disable-next-line no-async-promise-executor
    return new Promise(async (resolve) => {
      // Immediately stop previous speech
      stopSpeaking()

      try {
        // Set to true so UI responds immediately while fetching
        setIsSpeaking(true)

        const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api'

        const response = await fetch(`${API_URL}/tts`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ text }),
        })

        const contentType = response.headers.get("content-type");
        if (contentType && contentType.indexOf("application/json") !== -1) {
          const errorData = await response.json();
          // Log info without an explicit warning or red error
          console.log(`ElevenLabs TTS unavailable: ${errorData.message || 'API Limit Check'}`);
          throw new Error('SILENT_FALLBACK');
        }

        if (!response.ok) {
          throw new Error('SILENT_FALLBACK');
        }

        // Convert audio binary stream to Blob and generate a URL
        const blob = await response.blob()
        const url = URL.createObjectURL(blob)

        const audio = new Audio(url)
        audioRef.current = audio

        // Handle HTMLAudioElement Events
        audio.onended = () => {
          setIsSpeaking(false)
          setTimeout(() => URL.revokeObjectURL(url), 5000) // Delay cleanup to avoid Chrome media player race condition
          resolve()
        }

        audio.onerror = () => {
          setIsSpeaking(false)
          setTimeout(() => URL.revokeObjectURL(url), 5000)
          resolve()
        }

        await audio.play().catch(() => {
          // Silently handle autoplay interruptions without throwing exceptions to UI
          resolve()
        })

      } catch (error) {
        console.log('Using browser TTS fallback...', error);
        const utterance = new SpeechSynthesisUtterance(text);

        const setVoice = () => {
          const voices = window.speechSynthesis.getVoices();
          // Prefer Hindi or Indian English voices for better Hinglish pronunciation
          const preferredVoice = voices.find(v => v.lang === 'hi-IN')
            || voices.find(v => v.lang.includes('hi'))
            || voices.find(v => v.lang === 'en-IN')
            || voices.find(v => v.lang.includes('en'));

          if (preferredVoice) {
            utterance.voice = preferredVoice;
            utterance.lang = preferredVoice.lang;
          } else {
            utterance.lang = 'hi-IN'; // Fallback language hint
          }

          // Slower rate often helps decrease cracking/distortion in native voices
          utterance.rate = 0.95;

          utterance.onend = () => {
            setIsSpeaking(false);
            resolve();
          };
          utterance.onerror = () => {
            setIsSpeaking(false);
            resolve();
          };

          window.speechSynthesis.speak(utterance);
        };

        // Handle async voice loading in some browsers
        if (window.speechSynthesis.getVoices().length > 0) {
          setVoice();
        } else {
          window.speechSynthesis.onvoiceschanged = setVoice;
        }
      }
    });
  }

  const stopSpeaking = () => {
    if (audioRef.current && typeof audioRef.current.pause === 'function') {
      audioRef.current.pause()
      audioRef.current.currentTime = 0
      audioRef.current = null
    }
    window.speechSynthesis.cancel() // Stop the fallback browser synthesis too
    setIsSpeaking(false)
  }

  return { isSpeaking, speakText, stopSpeaking }
}
