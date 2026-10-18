// --- INTERFACES ---
export interface GenImageResult {
  url: string;
  prompt: string;
  timestamp: number;
}

// --- CONFIGURATION ---
const DB_NAME = 'AIWebBuilderDB';
const STORE_NAME = 'images';
const DB_VERSION = 1;
const RATE_LIMIT_DELAY = 4000; // 4 seconds between requests to avoid rate limits
const MAX_RETRIES = 3;

// --- STATE MANAGEMENT ---
const memoryCache: Record<string, GenImageResult> = {};
// Deduplication Map: Tracks requests currently in progress to prevent double-firing
const pendingRequests = new Map<string, Promise<GenImageResult>>();

// --- INDEXED DB UTILS (Storage Engine) ---

const initDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
    
    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'key' });
      }
    };
  });
};

const getImageFromDB = async (key: string): Promise<GenImageResult | null> => {
  try {
    const db = await initDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction([STORE_NAME], 'readonly');
      const store = transaction.objectStore(STORE_NAME);
      const request = store.get(key);
      
      request.onsuccess = () => {
        resolve(request.result ? request.result.data : null);
      };
      request.onerror = () => resolve(null); // Fail gracefully
    });
  } catch (e) {
    console.error("IDB Read Error:", e);
    return null;
  }
};

const saveImageToDB = async (key: string, data: GenImageResult) => {
  try {
    const db = await initDB();
    const transaction = db.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    store.put({ key, data });
  } catch (e) {
    console.error("IDB Write Error:", e);
  }
};

// --- QUEUE SYSTEM ---

type QueueItem = {
  resolve: (value: GenImageResult | PromiseLike<GenImageResult>) => void;
  reject: (reason?: any) => void;
  type: string;
  description: string;
  referenceImage?: string; // Base64 of uploaded image for img2img
  retries?: number;
};

const requestQueue: QueueItem[] = [];
let isProcessingQueue = false;

async function processQueue() {
  if (isProcessingQueue || requestQueue.length === 0) return;
  isProcessingQueue = true;

  while (requestQueue.length > 0) {
    // Peek at the first item
    const item = requestQueue[0];

    try {
      const result = await performApiCall(item.type, item.description, item.referenceImage);
      
      // Success
      item.resolve(result);
      requestQueue.shift(); // Remove from queue only on success or fatal error
      
      // Wait standard delay to respect rate limits
      if (requestQueue.length > 0) {
        await new Promise(resolve => setTimeout(resolve, RATE_LIMIT_DELAY));
      }
      
    } catch (error: any) {
       // Check for Rate Limit (429) OR Model Hallucination (Text instead of Image)
       const isRateLimit = error.status === 429 || error.code === 429 || 
                           (error.message && (error.message.includes('429') || error.message.includes('RESOURCE_EXHAUSTED') || error.message.includes('quota')));
       const isHallucination = error.message && (error.message.includes("No image part found") || error.message.includes("Text output"));
       
       const currentRetries = item.retries || 0;

       if ((isRateLimit || isHallucination) && currentRetries < MAX_RETRIES) {
           console.warn(`Transient error (Rate Limit or Hallucination). Retrying request (${currentRetries + 1}/${MAX_RETRIES})...`);
           
           // Exponential Backoff for rate limits, faster retry for hallucinations
           const backoffTime = isRateLimit ? RATE_LIMIT_DELAY * Math.pow(2, currentRetries + 1) : 1000;
           
           // Update retries
           item.retries = currentRetries + 1;
           
           // Pause queue processing for the backoff time
           await new Promise(resolve => setTimeout(resolve, backoffTime));
           continue; // Retry loop with same item
       } else {
           console.error("Fatal Image Generation Error:", error);
           item.reject(error);
           requestQueue.shift(); // Remove failed item
       }
    }
  }
  isProcessingQueue = false;
}

// --- API IMPLEMENTATION ---

async function performApiCall(type: string, description: string, referenceImage?: string): Promise<GenImageResult> {
    // Call Next.js API route instead of calling Gemini directly
    const response = await fetch('/api/images/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, description, referenceImage })
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to generate image');
    }

    const data = await response.json();
    return data;
}

// --- MAIN EXPORTED FUNCTION ---

export async function getCachedWebImage(
  type: string,
  description: string
): Promise<GenImageResult | null> {
  const cacheKey = `${type}-${description}-noref`;
  if (memoryCache[cacheKey]) return memoryCache[cacheKey];
  const dbResult = await getImageFromDB(cacheKey);
  if (dbResult) {
    memoryCache[cacheKey] = dbResult;
    return dbResult;
  }
  return null;
}

export async function generateWebImage(
  type: string, 
  description: string, 
  forceRegenerate: boolean = false, 
  referenceImage?: string
): Promise<GenImageResult> {
  
  // Create a cache key that includes reference image presence to differentiate text-only vs img2img
  const cacheKey = `${type}-${description}-${referenceImage ? 'ref' : 'noref'}`;

  // 1. Check Memory Cache
  if (!forceRegenerate && memoryCache[cacheKey]) {
    return memoryCache[cacheKey];
  }

  // 2. Check IndexedDB
  if (!forceRegenerate) {
    const dbResult = await getImageFromDB(cacheKey);
    if (dbResult) {
      memoryCache[cacheKey] = dbResult;
      return dbResult;
    }
  }

  // 3. Check Pending Requests (Deduplication)
  if (pendingRequests.has(cacheKey)) {
    return pendingRequests.get(cacheKey)!;
  }

  // 4. Create New Request
  const requestPromise = new Promise<GenImageResult>((resolve, reject) => {
    requestQueue.push({ resolve, reject, type, description, referenceImage });
    processQueue();
  });

  pendingRequests.set(cacheKey, requestPromise);

  try {
    const result = await requestPromise;
    
    // Save to caches
    memoryCache[cacheKey] = result;
    await saveImageToDB(cacheKey, result);
    
    return result;
  } finally {
    pendingRequests.delete(cacheKey);
  }
}
