import { PaynowInitResponse, PaynowPaymentDetails } from '../types';

// The URL of your local Node.js server (created in server.js)
const API_URL = 'http://localhost:5000/api/paynow/initiate';

export const initiatePaynowCheckout = async (details: PaynowPaymentDetails): Promise<PaynowInitResponse> => {
  try {
    console.log("Connecting to Backend Server...", API_URL);

    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(details),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `Server responded with ${response.status}`);
    }

    const data: PaynowInitResponse = await response.json();
    return data;

  } catch (error: any) {
    console.error("Payment Service Error:", error);
    
    // Return a structured error to the UI
    return {
      success: false,
      error: error.message.includes('Failed to fetch') 
        ? "Could not connect to the backend server. Is 'node server.js' running on port 5000?" 
        : error.message
    };
  }
};
