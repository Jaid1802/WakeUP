async function run() {
  try {
    const res = await fetch('https://npiamvtkphxlrwitojma.supabase.co/functions/v1/make-server-fa0e873c/gemini/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messages: [{ role: 'user', parts: [{ text: 'Hello' }] }],
        profile: { level: 1, rank: 'E', target: 'general fitness' }
      })
    });
    const data = await res.text();
    console.log('Status:', res.status);
    console.log('Response:', data);
  } catch (e) {
    console.error('Fetch Error:', e.message);
  }
}
run();
