const axios = require('axios');

async function check() {
  try {
    const avocatId = '688c7e8353f44c7861a779d4'; // seeded avocat
    const date = new Date();
    const ds = date.toISOString().split('T')[0];
    const days = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
    const day = days[date.getDay()];
    const url = `http://localhost:4000/api/rendezvous/slots`;
    const resp = await axios.get(url, { params: { avocatId, day, date: ds } });
    console.log('Requested:', { avocatId, day, date: ds });
    console.log('Status:', resp.status);
    console.log('Slots returned:', resp.data.length);
    console.log(resp.data.map(s => s.startTime));
  } catch (err) {
    console.error('Error fetching slots:', err.message);
    if (err.response) {
      console.error('Response status:', err.response.status);
      console.error('Response data:', err.response.data);
    }
  }
}

check();
