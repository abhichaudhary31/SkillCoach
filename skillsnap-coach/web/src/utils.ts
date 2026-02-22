import imageCompression from 'browser-image-compression';

export async function compressImage(file: File): Promise<string> {
  const options = {
    maxSizeMB: 0.6,
    maxWidthOrHeight: 1024,
    useWebWorker: true,
    fileType: 'image/jpeg',
  };

  try {
    const compressedFile = await imageCompression(file, options);
    return await fileToBase64(compressedFile);
  } catch (error) {
    console.error('Compression error:', error);
    return await fileToBase64(file);
  }
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function speakText(text: string): void {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel(); // Cancel any ongoing speech
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.9;
    utterance.pitch = 1;
    window.speechSynthesis.speak(utterance);
  } else {
    console.warn('Speech synthesis not supported');
  }
}

export function stopSpeaking(): void {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export function fuzzyMatch(userAnswer: string, expectedAnswer: string): boolean {
  const normalize = (str: string) =>
    str.toLowerCase().replace(/[^a-z0-9\s]/g, '').trim();
  
  const userNorm = normalize(userAnswer);
  const expectedNorm = normalize(expectedAnswer);

  // Simple fuzzy match: check if user answer contains key words from expected answer
  const expectedWords = expectedNorm.split(/\s+/);
  const matchedWords = expectedWords.filter((word) =>
    word.length > 2 && userNorm.includes(word)
  );

  // Pass if at least 50% of significant words match
  return matchedWords.length >= Math.ceil(expectedWords.length * 0.5);
}
