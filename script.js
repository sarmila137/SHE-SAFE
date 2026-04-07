const status = document.getElementById("status");

let tapCount = 0;

/* OPEN APP */
document.body.addEventListener("click", () => {
  tapCount++;
  if (tapCount === 3) {
    document.getElementById("fakeScreen").style.display = "none";
    document.getElementById("realApp").style.display = "block";

    setTimeout(() => {
      map.invalidateSize(); // 🔥 FIX MAP ISSUE
    }, 500);
  }
});

/* SOS */
document.getElementById("sosBtn").addEventListener("click", () => {
  status.innerText = "SOS in 5 seconds...";
  setTimeout(sendLocation, 5000);
});

/* LOCATION */
function sendLocation() {
  navigator.geolocation.getCurrentPosition(pos => {
    let link = `https://maps.google.com/?q=${pos.coords.latitude},${pos.coords.longitude}`;
    status.innerText = "🚨 SOS ACTIVE";
    alert("SOS Sent: " + link);
  });
}

/* BASIC */
function startTrip(){ status.innerText="Trip started"; }
function addRide(){ let v=prompt("Vehicle no"); status.innerText="Ride: "+v; }
function fakeCall(){ setTimeout(()=>alert("📞 Mom Calling"),2000); }
function markSafe(){ status.innerText="You are safe"; }

/* ================= MAP ================= */

let map = L.map('map').setView([13.0827, 80.2707], 13);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png')
.addTo(map);

let incidents = [];
let markerLayer = L.layerGroup().addTo(map);
let heatLayer;
let heatVisible = false;

/* ALERT */
function reportAlert() {
  navigator.geolocation.getCurrentPosition(pos => {
    let lat = pos.coords.latitude;
    let lon = pos.coords.longitude;

    incidents.push({ lat, lon, time: Date.now() });

    updateMap();

    alert("Reported!");
  });
}

/* UPDATE MAP */
function updateMap() {
  markerLayer.clearLayers();

  let heatData = [];
  let now = Date.now();

  incidents = incidents.filter(i => now - i.time < 48*60*60*1000);

  incidents.forEach(i => {
    L.marker([i.lat, i.lon]).addTo(markerLayer);

    heatData.push([i.lat, i.lon, 1]);
  });

  if (heatLayer) map.removeLayer(heatLayer);

  heatLayer = L.heatLayer(heatData, {
    radius: 25,
    blur: 20
  });

  if (heatVisible) map.addLayer(heatLayer);
}

/* TOGGLE */
function toggleHeatmap() {
  if (!heatLayer) return;

  if (!heatVisible) {
    map.addLayer(heatLayer);
    map.removeLayer(markerLayer);
    heatVisible = true;
  } else {
    map.removeLayer(heatLayer);
    map.addLayer(markerLayer);
    heatVisible = false;
  }
}