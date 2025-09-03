// Create a register page
// Create a login page
// Create a page where it shows clues and has the ability to scan QR codes

// Scanning a QR code returns a token or a decoded value
// Use that to make an API call to the backend to verify the answer
// Sample code
/* 
fetch(`${BASE_URL}scan`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    scannedLocation : """decoded_value_from_qr_code"""
  })
}).then(res => res.json())
  .then(data => console.log(data));
*/


// Based on the response from the backend, have ways to display the output