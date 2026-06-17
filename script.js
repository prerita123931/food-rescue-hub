let map;
let markers = [];
let userLat = null;
let userLng = null;

/* =========================
   TOAST SYSTEM
========================= */
function showToast(message) {
    let toast = document.getElementById("toast");

    if (!toast) return;

    toast.innerText = message;
    toast.classList.add("show");

    setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}

/* =========================
   ADD FOOD
========================= */
function addFood() {

    fetch("http://localhost:3000/add-food", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            food_name: document.getElementById("food_name").value,
            quantity: document.getElementById("quantity").value,
            location: document.getElementById("location").value,
            expiry_time: document.getElementById("expiry_time").value,
            expiry_time: new Date(document.getElementById("expiry_time").value).toISOString().slice(0,19).replace("T"," "),
            donor_id: 1
        })
    })
    .then(res => res.json())
    .then(data => {

        showToast("🍛 Food Added Successfully!");
        loadFood();

    })
    .catch(err => {
        console.log(err);
        showToast("❌ Error adding food");
    });
}

/* =========================
   LOAD FOOD (DASHBOARD)
========================= */
function loadFood() {

    fetch("http://localhost:3000/food")
    .then(res => res.json())
    .then(data => {

        let foodList = document.getElementById("foodList");
        if (!foodList) return;

        foodList.innerHTML = "";

        data.forEach(food => {

            foodList.innerHTML += `
                <div class="food-card">
                    <h3>🍛 ${food.food_name}</h3>
                    <p>📦 Quantity: ${food.quantity}</p>
                    <p>📍 Location: ${food.location}</p>
                    <p>⏰ Expiry: ${food.expiry_time}</p>
                </div>
            `;
        });

        loadMapFood(data);
    })
    .catch(err => {
        console.log(err);
    });
}

/* =========================
   MAP INIT
========================= */
function initMap() {

    if (!document.getElementById("map")) return;

    map = L.map("map").setView([28.61, 77.20], 11);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "© OpenStreetMap"
    }).addTo(map);

    getUserLocation();
}

/* =========================
   LOAD FOOD ON MAP
========================= */
function loadMapFood(data) {

    if (!map) return;

    markers.forEach(m => map.removeLayer(m));
    markers = [];

    data.forEach(food => {

        let lat = 28.61 + Math.random() * 0.2;
        let lng = 77.20 + Math.random() * 0.2;

        let marker = L.marker([lat, lng])
            .addTo(map)
            .bindPopup(`
                <b>${food.food_name}</b><br>
                Quantity: ${food.quantity}
            `);

        markers.push(marker);
    });
}

/* =========================
   GPS LOCATION
========================= */
function getUserLocation() {

    if (!navigator.geolocation) return;

    navigator.geolocation.getCurrentPosition(pos => {

        userLat = pos.coords.latitude;
        userLng = pos.coords.longitude;

        map.setView([userLat, userLng], 13);

        L.marker([userLat, userLng])
            .addTo(map)
            .bindPopup("📍 You are here")
            .openPopup();

    }, err => {
        console.log(err);
    });
}

/* =========================
   INIT PAGE
========================= */
window.onload = function () {

    loadFood();

    setTimeout(() => {
        initMap();
    }, 500);

};