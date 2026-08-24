async function testYouTube() {
  console.log('Testing YouTube channel fetch for @saurabhsareecenter-11...');
  try {
    const res = await fetch('https://www.youtube.com/@saurabhsareecenter-11');
    const html = await res.text();

    // Look for videoId patterns in HTML
    const videoMatches = html.match(/"videoId":"([a-zA-Z0-9_-]{11})"/g);
    if (videoMatches && videoMatches.length > 0) {
      const ids = videoMatches.map(m => m.replace(/"videoId":"|"/g, ''));
      const uniqueIds = [...new Set(ids)];
      console.log('Found video IDs:', uniqueIds);
    } else {
      console.log('No videoId regex match. Searching watch links...');
      const watchMatches = html.match(/\/watch\?v=([a-zA-Z0-9_-]{11})/g);
      if (watchMatches) {
        const ids = watchMatches.map(m => m.replace(/\/watch\?v=/, ''));
        console.log('Found watch IDs:', [...new Set(ids)]);
      }
    }
  } catch (err) {
    console.error('Error fetching YouTube:', err);
  }
}

testYouTube();
