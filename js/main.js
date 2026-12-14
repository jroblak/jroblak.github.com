const clock = document.getElementById('ny-time');
if (clock) {
  const localTime = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York',
    hourCycle: 'h23',
    hour: '2-digit',
    minute: '2-digit',
    timeZoneName: 'short'
  });
  function updateClock() {
    const now = new Date();
    clock.dateTime = now.toISOString();
    clock.textContent = localTime.format(now);
  }
  updateClock();
  setInterval(updateClock, 10000);
}
