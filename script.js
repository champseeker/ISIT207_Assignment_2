const app = document.getElementById('main');
let route = window.location.hash;

// Initialize localStorage data
function initLocalStorage() {

    if (!localStorage.getItem('users')) {
        localStorage.setItem('users', JSON.stringify([
            {username: 'user1', password: 'pass1'}
        ]));
    }

    if (!localStorage.getItem('admin')) {
        localStorage.setItem('admin', JSON.stringify([
            {username: 'admin1', password: 'admin1'}
        ]));
    }
    
    if (!localStorage.getItem('cars')) {
        localStorage.setItem('cars', JSON.stringify([
            { id: 1, type: 'Compact Electric', model: 'Tesla Model 3', pricePerDay: 80, pricePerWeek: 500, pricePerMonth: 1800, available: true, range: '350km', image: 'https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=400' },
            { id: 2, type: 'SUV Electric', model: 'Tesla Model X', pricePerDay: 120, pricePerWeek: 750, pricePerMonth: 2800, available: true, range: '450km', image: 'https://images.unsplash.com/photo-1617788138017-80ad40651399?w=400' },
            { id: 3, type: 'Sedan Electric', model: 'BMW i4', pricePerDay: 100, pricePerWeek: 650, pricePerMonth: 2400, available: true, range: '400km', image: 'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?w=400' },
            { id: 4, type: 'Luxury Electric', model: 'Porsche Taycan', pricePerDay: 150, pricePerWeek: 950, pricePerMonth: 3500, available: true, range: '380km', image: 'https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?w=400' }
        ]));
    }
    
    if (!localStorage.getItem('bookings')) {
        localStorage.setItem('bookings', JSON.stringify([]));
    }
}

// Get data from localStorage
function getUsers() {
    return JSON.parse(localStorage.getItem('users') || '[]');
}

function getAdmins() {
    return JSON.parse(localStorage.getItem('admin') || '[]');
}

function getCars() {
    return JSON.parse(localStorage.getItem('cars') || '[]');
}

function getBookings() {
    return JSON.parse(localStorage.getItem('bookings') || '[]');
}

function getCurrentUser() {
    return localStorage.getItem('currentUser');
}

function getCurrentUserRole() {
    const username = getCurrentUser();
    const users = getUsers();
    const user = users.find(u => u.username === username);
    if (user) {
        return 'user';
    }else if(getAdmins().find(a => a.username === username)) {
        return 'admin';
    }
    return null;
}

function setCurrentUser(username) {
    localStorage.setItem('currentUser', username);
}

function clearCurrentUser() {
    localStorage.removeItem('currentUser');
}

// Save data to localStorage
function saveUsers(users) {
    localStorage.setItem('users', JSON.stringify(users));
}

function saveCars(cars) {
    localStorage.setItem('cars', JSON.stringify(cars));
}

function saveBookings(bookings) {
    localStorage.setItem('bookings', JSON.stringify(bookings));
}

initLocalStorage();

function formatCardNumber(input) {
    // Remove all non-digit characters
    let value = input.value.replace(/\D/g, '');

    // Add spaces every 4 digits
    value = value.replace(/(.{4})/g, '$1 ').trim();
    input.value = value;
}

// Format expiry date as user types
function formatExpiryDate(input) {
    // Remove all non-digit characters
    let value = input.value.replace(/\D/g, '');
    
    // Add slash after 2 digits
    if (value.length >= 2) {
        value = value.substring(0, 2) + '/' + value.substring(2, 4);
    }
    
    input.value = value;
}

// Validate expiry date when user leaves the field
function checkExpiryDate(input) {
    const value = input.value;
    
    // Check format
    if (!value) return; // Allow empty if not yet filled
    
    const parts = value.split('/');

    if (parts.length !== 2 || parts[0].length !== 2 || parts[1].length !== 2) {
        alert('Please enter a valid expiry date in MM/YY format.');
        input.value = '';
        return;
    }

    const month = parseInt(parts[0], 10);
    const year = parseInt(parts[1], 10);
    
    // Validate month range
    if (month < 1 || month > 12) {
        alert('Please enter a valid month (01-12).');
        input.value = '';
        return;
    }
    
    // Validate year range
    if (year < 0 || year > 99) {
        alert('Please enter a valid year (00-99).');
        input.value = '';
        return;
    }
    
    // Check if date is in the past
    const currentDate = new Date();
    const currentYear = currentDate.getFullYear();
    const currentMonth = currentDate.getMonth() + 1; // getMonth() is 0-indexed
    
    // Convert YY to full year (assuming 20XX)
    const fullYear = 2000 + year;
    
    // Check if card is expired
    if (fullYear < currentYear || (fullYear === currentYear && month < currentMonth)) {
        alert('The expiry date cannot be in the past.');
        input.value = '';
        return;
    }
}

function navigate(route) {
    window.location.hash = route;
    render(route);
}

function render(route) {
    const currentUser = getCurrentUser();
    const userRole = getCurrentUserRole();
    
    // Update header login/logout buttons
    if (currentUser) {
        document.getElementById('login').hidden = true;
        document.getElementById('logout').hidden = false;
        
        // Show/hide navigation based on role
        if (userRole === 'admin') {
            document.getElementById('nav-cars').hidden = true;
            document.getElementById('nav-mybookings').hidden = true;
            document.getElementById('nav-admin').hidden = false;
        } else {
            document.getElementById('nav-cars').hidden = false;
            document.getElementById('nav-mybookings').hidden = false;
            document.getElementById('nav-admin').hidden = true;
        }
    } else {
        document.getElementById('login').hidden = false;
        document.getElementById('logout').hidden = true;
        document.getElementById('nav-cars').hidden = false;
        document.getElementById('nav-mybookings').hidden = false;
        document.getElementById('nav-admin').hidden = true;
    }
    
    switch (route) {
        case '#home':
        default:
            renderHome();
            break;
        case '#cars':
            if (userRole === 'admin') {
                alert('Admin accounts cannot book cars.');
                navigate('#admin');
                return;
            }
            renderRent();
            break;
        case '#book':
            if (!currentUser) {
                alert('Please login to book a car.');
                navigate('#login');
                return;
            }
            if (userRole === 'admin') {
                alert('Admin accounts cannot book cars.');
                navigate('#admin');
                return;
            }
            renderBooking();
            break;
        case '#mybookings':
            if (!currentUser) {
                alert('Please login to view your bookings.');
                navigate('#login');
                return;
            }
            if (userRole === 'admin') {
                navigate('#admin');
                return;
            }
            renderMyBookings();
            break;
        case '#admin':
            if (!currentUser || userRole !== 'admin') {
                alert('Access denied. Admin only.');
                navigate('#home');
                return;
            }
            renderAdminPanel();
            break;
        case '#inspect':
            if (!currentUser || userRole !== 'admin') {
                alert('Access denied. Admin only.');
                navigate('#home');
                return;
            }
            renderInspection();
            break;
        case '#contact':
            renderContact();
            break;
        case '#about':
            renderAbout();
            break;
        case '#login':
            renderLogin();
            break;
        case '#logout':
            logout();
            break;
        case '#signup':
            renderSignup();
            break;
    }
}

function renderHome() {
    app.innerHTML = `
        <section class="hero">
            <h1>⚡ Rent Electric Cars, Go Green</h1>
            <p>Eco-friendly electric vehicles for daily, weekly, or monthly rental</p>
            <button onclick="navigate('#cars')">Book Your Electric Car Now</button>
        </section>

        <div class="card-grid">
            <div class="card promo-card">🎉 Weekend Special: 15% Off</div>
            <div class="card promo-card">🎓 Student Discount Available</div>
            <div class="card promo-card">📅 Monthly Rental Bonus</div>
        </div>

        <div class="card-grid">
            <div class="card">
                <h3>⚡ 100% Electric</h3>
                <p>All our vehicles are electric - zero emissions, maximum savings</p>
            </div>
            <div class="card">
                <h3>📍 Two Convenient Locations</h3>
                <p>Downtown Branch & Airport Branch for easy pickup and return</p>
            </div>
            <div class="card">
                <h3>💳 Easy Online Booking</h3>
                <p>Book and pay with credit card - simple and secure</p>
            </div>
        </div>

        <div class="card-grid">
            <div class="card">⭐⭐⭐⭐⭐<br><br>Great electric cars!</div>
            <div class="card">⭐⭐⭐⭐⭐<br><br>Clean and eco-friendly</div>
            <div class="card">⭐⭐⭐⭐⭐<br><br>Affordable green transport</div>
        </div>
    `;
}

function renderRent() {
    const cars = getCars();
    const availableCars = cars.filter(car => car.available);
    
    app.innerHTML = `
        <section class="content-section">
            <h2>⚡ Book Your Electric Car</h2>
            <p>Choose from our range of eco-friendly electric vehicles</p>
            
            ${availableCars.length === 0 ? 
                '<p style="text-align: center; font-size: 1.2rem;">No cars currently available. Please check back later.</p>' :
                `<div class="card-grid">
                    ${availableCars.map(car => `
                        <div class="card car-card" onclick="selectCar(${car.id})">
                            <h4>${car.model}</h4>
                            <img src="${car.image}" alt="${car.model}" onerror="this.src='https://via.placeholder.com/250x150?text=Electric+Car'">
                            <p><strong>Type:</strong> ${car.type}</p>
                            <p><strong>Range:</strong> ${car.range} per charge</p>
                            <div class="price">
                                <p>$${car.pricePerDay}/day</p>
                                <p>$${car.pricePerWeek}/week</p>
                                <p>$${car.pricePerMonth}/month</p>
                            </div>
                            <button>Book This Car</button>
                        </div>
                    `).join('')}
                </div>`
            }
        </section>
    `;
}

function selectCar(carId) {
    const currentUser = getCurrentUser();
    if (!currentUser) {
        alert('Please login to book a car.');
        navigate('#login');
        return;
    }

    sessionStorage.setItem('selectedCarId', carId);
    navigate('#book');
}

function renderBooking() {
    const carId = parseInt(sessionStorage.getItem('selectedCarId'));
    const cars = getCars();
    const car = cars.find(c => c.id === carId);
    
    if (!car) {
        alert('Car not found');
        navigate('#cars');
        return;
    }
    
    app.innerHTML = `
        <section class="content-section">
            <h2>Complete Your Reservation</h2>
            
            <div class="booking-summary">
                <h3>Selected Vehicle</h3>
                <p><strong>Model:</strong> ${car.model}</p>
                <p><strong>Type:</strong> ${car.type}</p>
                <p><strong>Range:</strong> ${car.range}</p>
            </div>
            
            <div class="info-box">
                <strong>📋 Two-Step Process</strong>
                <p>Step 1: Reserve the car online</p>
                <p>Step 2: Confirm pickup at the branch in "My Bookings"</p>
            </div>
            
            <form id="bookingForm">
                <div class="form-group">
                    <label>Rental Period *</label>
                    <select id="rentalPeriod" required onchange="updatePrice()">
                        <option value="">Select period</option>
                        <option value="daily" data-price="${car.pricePerDay}">Daily - $${car.pricePerDay}</option>
                        <option value="weekly" data-price="${car.pricePerWeek}">Weekly - $${car.pricePerWeek}</option>
                        <option value="monthly" data-price="${car.pricePerMonth}">Monthly - $${car.pricePerMonth}</option>
                    </select>
                </div>
                
                <div class="form-group">
                    <label>Pickup Branch *</label>
                    <select id="pickupBranch" required>
                        <option value="">Select branch</option>
                        <option value="downtown">Downtown Branch</option>
                        <option value="airport">Airport Branch</option>
                    </select>
                </div>
                
                <div class="form-group">
                    <label>Pickup Date *</label>
                    <input type="date" id="pickupDate" required min="${new Date().toISOString().split('T')[0]}">
                </div>
                
                <div class="form-group">
                    <label>Return Branch *</label>
                    <select id="returnBranch" required>
                        <option value="">Select branch</option>
                        <option value="downtown">Downtown Branch</option>
                        <option value="airport">Airport Branch</option>
                    </select>
                </div>
                
                <div class="info-box">
                    <strong>💳 Credit Card Payment Required</strong>
                    <p>Payment must be made by credit card only</p>
                </div>
                
                <h3 style="margin-top: 2rem; margin-bottom: 1rem;">Credit Card Information</h3>
                
                <div class="form-group">
                    <label>Card Number *</label>
                    <input type="text" id="cardNumber" placeholder="1234 5678 9012 3456" maxlength="19" required oninput="formatCardNumber(this)">
                </div>
                
                <div class="form-group">
                    <label>Cardholder Name *</label>
                    <input type="text" id="cardName" placeholder="Name on card" required>
                </div>
                
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                    <div class="form-group">
                        <label>Expiry Date *</label>
                        <input type="text" id="cardExpiry" placeholder="MM/YY" maxlength="5" required 
                            oninput="formatExpiryDate(this)" 
                            onblur="checkExpiryDate(this)">
                    </div>
                    
                    <div class="form-group">
                        <label>CVV *</label>
                        <input type="text" id="cardCVV" placeholder="123" maxlength="3" required>
                    </div>
                </div>
                
                <div class="booking-summary">
                    <h3>Payment Summary</h3>
                    <p id="priceDisplay">Select rental period to see price</p>
                    <div class="total-price" id="totalPrice">$0.00</div>
                </div>
                
                <button type="submit" class="btn-primary">Reserve Car</button>
                <button type="button" class="btn-secondary" onclick="navigate('#cars')">Cancel</button>
            </form>
        </section>
    `;
    
    document.getElementById('bookingForm').addEventListener('submit', confirmBooking);
}

function updatePrice() {
    const select = document.getElementById('rentalPeriod');
    const selectedOption = select.options[select.selectedIndex];
    const price = selectedOption.getAttribute('data-price');
    
    if (price) {
        document.getElementById('priceDisplay').textContent = `Rental: $${price}`;
        document.getElementById('totalPrice').textContent = `Total: $${price}`;
    }
}

function confirmBooking(e) {
    e.preventDefault();
    
    const carId = parseInt(sessionStorage.getItem('selectedCarId'));
    const cars = getCars();
    const car = cars.find(c => c.id === carId);
    
    const booking = {
        id: Date.now(),
        carId: carId,
        carModel: car.model,
        carType: car.type,
        username: getCurrentUser(),
        rentalPeriod: document.getElementById('rentalPeriod').value,
        pickupBranch: document.getElementById('pickupBranch').value,
        pickupDate: document.getElementById('pickupDate').value,
        returnBranch: document.getElementById('returnBranch').value,
        cardNumber: '****' + document.getElementById('cardNumber').value.slice(-4),
        price: document.getElementById('rentalPeriod').options[document.getElementById('rentalPeriod').selectedIndex].getAttribute('data-price'),
        status: 'reserved', // Changed from 'active' to 'reserved'
        bookingDate: new Date().toISOString()
    };
    
    // Save booking
    const bookings = getBookings();
    bookings.push(booking);
    saveBookings(bookings);
    
    // Update car availability
    car.available = false;
    saveCars(cars);
    
    sessionStorage.removeItem('selectedCarId');
    alert('Reservation confirmed! Please go to "My Bookings" to confirm pickup at the branch.');
    navigate('#mybookings');
}

function renderMyBookings() {
    const currentUser = getCurrentUser();
    const bookings = getBookings();
    const userBookings = bookings.filter(b => b.username === currentUser);
    const reservedBookings = userBookings.filter(b => b.status === 'reserved');
    const activeBookings = userBookings.filter(b => b.status === 'active');
    const returningBookings = userBookings.filter(b => b.status === 'returning');
    const awaitingPayment = userBookings.filter(b => b.status === 'awaiting_payment');
    
    app.innerHTML = `
        <section class="content-section">
            <h2>My Bookings</h2>
            
            ${reservedBookings.length > 0 ? `
                <h3 style="margin-top: 2rem; color: #667eea;">Reserved (Awaiting Pickup)</h3>
                <div class="card-grid">
                    ${reservedBookings.map(booking => `
                        <div class="card">
                            <h4>${booking.carModel}</h4>
                            <p><strong>Type:</strong> ${booking.carType}</p>
                            <p><strong>Period:</strong> ${booking.rentalPeriod}</p>
                            <p><strong>Pickup:</strong> ${booking.pickupBranch} - ${booking.pickupDate}</p>
                            <p><strong>Return:</strong> ${booking.returnBranch}</p>
                            <p><strong>Price:</strong> $${booking.price}</p>
                            <p style="color: orange; font-weight: bold;">Status: Reserved</p>
                            <button onclick="confirmPickup(${booking.id})" class="btn-primary">Confirm Pickup at Branch</button>
                            <button onclick="cancelReservation(${booking.id})" class="btn-secondary">Cancel Reservation</button>
                        </div>
                    `).join('')}
                </div>
            ` : ''}
            
            ${activeBookings.length > 0 ? `
                <h3 style="margin-top: 2rem; color: #667eea;">Active Rentals</h3>
                <div class="card-grid">
                    ${activeBookings.map(booking => `
                        <div class="card">
                            <h4>${booking.carModel}</h4>
                            <p><strong>Type:</strong> ${booking.carType}</p>
                            <p><strong>Period:</strong> ${booking.rentalPeriod}</p>
                            <p><strong>Pickup:</strong> ${booking.pickupBranch} - ${booking.pickupDate}</p>
                            <p><strong>Return:</strong> ${booking.returnBranch}</p>
                            <p><strong>Price:</strong> $${booking.price}</p>
                            <p style="color: green; font-weight: bold;">Status: Active</p>
                            <button onclick="initiateReturn(${booking.id})" class="btn-danger">Return Car to Branch</button>
                        </div>
                    `).join('')}
                </div>
            ` : ''}
            
            ${returningBookings.length > 0 ? `
                <h3 style="margin-top: 2rem; color: #667eea;">Pending Inspection</h3>
                <div class="card-grid">
                    ${returningBookings.map(booking => `
                        <div class="card">
                            <h4>${booking.carModel}</h4>
                            <p><strong>Type:</strong> ${booking.carType}</p>
                            <p><strong>Period:</strong> ${booking.rentalPeriod}</p>
                            <p><strong>Price:</strong> $${booking.price}</p>
                            <p style="color: orange; font-weight: bold;">Status: Awaiting Admin Inspection</p>
                        </div>
                    `).join('')}
                </div>
            ` : ''}

            ${awaitingPayment.length > 0 ? `
                <h3 style="margin-top: 2rem; color: #667eea;">Awaiting Payment Confirmation</h3>
                <div class="card-grid">
                    ${awaitingPayment.map(booking => `
                        <div class="card">
                            <h4>${booking.carModel}</h4>
                            <p><strong>Type:</strong> ${booking.carType}</p>
                            <p><strong>Rental Cost:</strong> $${booking.price}</p>
                            ${booking.damageCost > 0 ? `
                                <p><strong>Damage Cost:</strong> $${booking.damageCost.toFixed(2)}</p>
                                <p><strong>Damage Details:</strong> ${booking.damageDescription}</p>
                            ` : ''}
                            <p><strong>Final Amount:</strong> $${booking.finalAmount.toFixed(2)}</p>
                            <p style="color: red; font-weight: bold;">Status: Payment Required</p>
                            <button onclick="confirmPayment(${booking.id})" class="btn-primary">Confirm Payment</button>
                        </div>
                    `).join('')}
                </div>
            ` : ''}
            
            ${reservedBookings.length === 0 && activeBookings.length === 0 && returningBookings.length === 0 && awaitingPayment.length === 0 ? 
                '<p style="text-align: center; font-size: 1.2rem;">You have no bookings</p>' : ''
            }
        </section>
    `;
}

function confirmPickup(bookingId) {
    const bookings = getBookings();
    const bookingIndex = bookings.findIndex(b => b.id === bookingId);
    
    if (bookingIndex !== -1) {
        bookings[bookingIndex].status = 'active';
        bookings[bookingIndex].pickupConfirmedDate = new Date().toISOString();
        saveBookings(bookings);
        alert('Pickup confirmed! Your rental is now active. Enjoy your ride!');
        navigate('#mybookings');
    }
}

function cancelReservation(bookingId) {
    if (!confirm('Are you sure you want to cancel this reservation?')) {
        return;
    }
    
    const bookings = getBookings();
    const booking = bookings.find(b => b.id === bookingId);
    
    if (booking) {
        // Make car available again
        const cars = getCars();
        const car = cars.find(c => c.id === booking.carId);
        if (car) {
            car.available = true;
            saveCars(cars);
        }
        
        // Remove booking
        const newBookings = bookings.filter(b => b.id !== bookingId);
        saveBookings(newBookings);
        
        alert('Reservation cancelled successfully.');
        navigate('#mybookings');
    }
}

function initiateReturn(bookingId) {
    const bookings = getBookings();
    const bookingIndex = bookings.findIndex(b => b.id === bookingId);
    
    if (bookingIndex !== -1) {
        bookings[bookingIndex].status = 'returning';
        bookings[bookingIndex].returnInitiatedDate = new Date().toISOString();
        saveBookings(bookings);
        alert('Car returned to branch. Awaiting admin inspection.');
        navigate('#mybookings');
    }
}

function confirmPayment(bookingId) {
    const bookings = getBookings();
    const bookingIndex = bookings.findIndex(b => b.id === bookingId);
    const booking = bookings[bookingIndex];
    
    if (bookingIndex !== -1) {
        bookings[bookingIndex].status = 'completed';
        bookings[bookingIndex].paymentConfirmedDate = new Date().toISOString();
        saveBookings(bookings);
        
        alert(`Payment confirmed!\n\nThank you for your payment of $${booking.finalAmount.toFixed(2)}\n\nTransaction completed.`);
        navigate('#mybookings');
    }
}

function renderAdminPanel() {
    const bookings = getBookings();
    const returningBookings = bookings.filter(b => b.status === 'returning');
    const allReservations = bookings.filter(b => b.status === 'reserved');
    const allActive = bookings.filter(b => b.status === 'active');
    const awaitingPayment = bookings.filter(b => b.status === 'awaiting_payment');
    
    app.innerHTML = `
        <section class="content-section">
            <h2>🔧 Admin Panel</h2>
            
            <h3 style="margin-top: 2rem; color: #667eea;">Current Reservations (${allReservations.length})</h3>
            ${allReservations.length === 0 ? 
                '<p style="text-align: center;">No pending reservations</p>' :
                `<div class="card-grid">
                    ${allReservations.map(booking => `
                        <div class="card">
                            <h4>${booking.carModel}</h4>
                            <p><strong>Customer:</strong> ${booking.username}</p>
                            <p><strong>Pickup:</strong> ${booking.pickupBranch} - ${booking.pickupDate}</p>
                            <p style="color: orange; font-size: 20px;"><b>Awaiting customer pickup confirmation</b></p>
                        </div>
                    `).join('')}
                </div>`
            }
            
            <h3 style="margin-top: 2rem; color: #667eea;">Active Rentals (${allActive.length})</h3>
            ${allActive.length === 0 ? 
                '<p style="text-align: center;">No active rentals</p>' :
                `<div class="card-grid">
                    ${allActive.map(booking => `
                        <div class="card">
                            <h4>${booking.carModel}</h4>
                            <p><strong>Customer:</strong> ${booking.username}</p>
                            <p><strong>Return:</strong> ${booking.returnBranch}</p>
                            <p style="color: green; font-size: 20px;"><b>Currently rented</b></p>
                        </div>
                    `).join('')}
                </div>`
            }

            <h3 style="margin-top: 2rem; color: #667eea;">Vehicles Awaiting Inspection (${returningBookings.length})</h3>
            ${returningBookings.length === 0 ? 
                '<p style="text-align: center;">No vehicles awaiting inspection</p>' :
                `<div class="card-grid">
                    ${returningBookings.map(booking => `
                        <div class="card">
                            <h4>${booking.carModel}</h4>
                            <p><strong>Customer:</strong> ${booking.username}</p>
                            <p><strong>Type:</strong> ${booking.carType}</p>
                            <p><strong>Period:</strong> ${booking.rentalPeriod}</p>
                            <p><strong>Return Branch:</strong> ${booking.returnBranch}</p>
                            <p><strong>Rental Cost:</strong> $${booking.price}</p>
                            <button onclick="startInspection(${booking.id})" class="btn-primary">Start Inspection</button>
                        </div>
                    `).join('')}
                </div>`
            }
            
            <h3 style="margin-top: 2rem; color: #667eea;">Vehicles Awaiting Payment (${awaitingPayment.length})</h3>
            ${awaitingPayment.length === 0 ? 
                '<p style="text-align: center;">No vehicles awaiting inspection</p>' :
                `<div class="card-grid">
                    ${awaitingPayment.map(booking => `
                        <div class="card">
                            <h4>${booking.carModel}</h4>
                            <p><strong>Customer:</strong> ${booking.username}</p>
                            <p><strong>Type:</strong> ${booking.carType}</p>
                            <p><strong>Period:</strong> ${booking.rentalPeriod}</p>
                            <p><strong>Return Branch:</strong> ${booking.returnBranch}</p>
                            <p><strong>Rental Cost:</strong> $${booking.price}</p>
                            <p style="color: red; font-size: 20px;"><b>Awaiting customer payment confirmation</b></p>
                        </div>
                    `).join('')}
                </div>`
            }
        </section>
    `;
}

function startInspection(bookingId) {
    sessionStorage.setItem('inspectBookingId', bookingId);
    navigate('#inspect');
}

function renderInspection() {
    const bookingId = parseInt(sessionStorage.getItem('inspectBookingId'));
    const bookings = getBookings();
    const booking = bookings.find(b => b.id === bookingId);
    
    if (!booking) {
        alert('Booking not found');
        navigate('#admin');
        return;
    }
    
    app.innerHTML = `
        <section class="content-section">
            <h2>Vehicle Inspection</h2>
            
            <div class="booking-summary">
                <h3>Booking Details</h3>
                <p><strong>Customer:</strong> ${booking.username}</p>
                <p><strong>Vehicle:</strong> ${booking.carModel}</p>
                <p><strong>Rental Period:</strong> ${booking.rentalPeriod}</p>
                <p><strong>Rental Cost:</strong> $${booking.price}</p>
            </div>
            
            <div class="info-box">
                <strong>⚠️ Admin Inspection</strong>
                <p>Inspect the vehicle for damages and enter repair costs if applicable</p>
            </div>
            
            <form id="inspectionForm">
                <h3>Inspection Report</h3>
                
                <div class="form-group">
                    <label>Vehicle Condition *</label>
                    <select id="vehicleCondition" required onchange="updateDamagesInspection()">
                        <option value="">Select condition</option>
                        <option value="excellent">Excellent - No issues</option>
                        <option value="good">Good - Minor wear</option>
                        <option value="damaged">Damaged - Issues found</option>
                    </select>
                </div>
                
                <div id="damagesSectionInspect" style="display: none;">
                    <div class="form-group">
                        <label>Damage Description *</label>
                        <textarea id="damageDescription" rows="3" required></textarea>
                    </div>
                    
                    <div class="form-group">
                        <label>Damage Repair Cost ($) *</label>
                        <input type="number" id="damageCost" min="0" step="0.01" placeholder="0" required oninput="updateFinalBillInspection()">
                    </div>
                </div>
                
                <div class="form-group">
                    <label>Inspector Name *</label>
                    <input type="text" id="inspectorName" placeholder="Your name" value="${getCurrentUser()}" required>
                </div>
                
                <div class="form-group">
                    <label>Inspection Date *</label>
                    <input type="date" id="inspectionDate" required value="${new Date().toISOString().split('T')[0]}">
                </div>
                
                <div class="booking-summary">
                    <h3>Final Bill</h3>
                    <p>Rental Cost: $${booking.price}</p>
                    <p id="damagesCostDisplay">Damage Cost: $0.00</p>
                    <div class="total-price" id="finalTotal">Total: $${booking.price}</div>
                </div>
                
                <div class="info-box">
                    <strong>💳 Payment Processing</strong>
                    <p>Final charges will be applied to customer's card: ${booking.cardNumber}</p>
                </div>
                
                <button type="submit" class="btn-primary">Complete Inspection & Process Payment</button>
                <button type="button" class="btn-secondary" onclick="navigate('#admin')">Cancel</button>
            </form>
        </section>
    `;
    
    document.getElementById('inspectionForm').addEventListener('submit', processInspection);
}

function updateDamagesInspection() {
    const condition = document.getElementById('vehicleCondition').value;
    const damagesSection = document.getElementById('damagesSectionInspect');
    
    if (condition === 'damaged') {
        damagesSection.style.display = 'block';
        document.getElementById('damageDescription').required = true;
        document.getElementById('damageCost').required = true;
    } else {
        damagesSection.style.display = 'none';
        document.getElementById('damageDescription').required = false;
        document.getElementById('damageCost').required = false;
        document.getElementById('damageCost').value = 0;
        document.getElementById('damageDescription').value = '';
        updateFinalBillInspection();
    }
}

function updateFinalBillInspection() {
    const bookingId = parseInt(sessionStorage.getItem('inspectBookingId'));
    const bookings = getBookings();
    const booking = bookings.find(b => b.id === bookingId);
    
    if (!booking) return;
    
    const rentalCost = parseFloat(booking.price);
    const damageCost = parseFloat(document.getElementById('damageCost').value) || 0;
    const total = rentalCost + damageCost;
    
    document.getElementById('damagesCostDisplay').textContent = `Damage Cost: $${damageCost.toFixed(2)}`;
    document.getElementById('finalTotal').textContent = `Total: $${total.toFixed(2)}`;
}

function processInspection(e) {
    e.preventDefault();
    
    const bookingId = parseInt(sessionStorage.getItem('inspectBookingId'));
    const bookings = getBookings();
    const bookingIndex = bookings.findIndex(b => b.id === bookingId);
    const booking = bookings[bookingIndex];
    
    const damageCost = parseFloat(document.getElementById('damageCost').value) || 0;
    const finalAmount = parseFloat(booking.price) + damageCost;
    
    // Update booking status
    bookings[bookingIndex].status = 'awaiting_payment';
    bookings[bookingIndex].returnDate = new Date().toISOString();
    bookings[bookingIndex].vehicleCondition = document.getElementById('vehicleCondition').value;
    bookings[bookingIndex].damageDescription = document.getElementById('damageDescription').value;
    bookings[bookingIndex].damageCost = damageCost;
    bookings[bookingIndex].finalAmount = finalAmount;
    bookings[bookingIndex].inspectorName = document.getElementById('inspectorName').value;
    bookings[bookingIndex].inspectionDate = document.getElementById('inspectionDate').value;
    
    saveBookings(bookings);
    
    // Make car available again
    const cars = getCars();
    const car = cars.find(c => c.id === booking.carId);
    if (car) {
        car.available = true;
        saveCars(cars);
    }
    
    sessionStorage.removeItem('inspectBookingId');
    alert(`Inspection completed! Customer needs to confirm payment.`);
    navigate('#admin');
}

function renderContact() {
    app.innerHTML = `
        <section class="hero">
            <h1>Contact AZoom</h1>
            <p>Get in touch with our team</p>
        </section>
        
        <section class="content-section">
            <div class="card-grid">
                <div class="card">
                    <h3>📍 Downtown Branch</h3>
                    <p><strong>Address:</strong></p>
                    <p>123 Main Street</p>
                    <p>Downtown District</p>
                    <p>Singapore 123456</p>
                    <p style="margin-top: 1rem;"><strong>Operating Hours:</strong></p>
                    <p>Mon-Fri: 8:00 AM - 8:00 PM</p>
                    <p>Sat-Sun: 9:00 AM - 6:00 PM</p>
                </div>
                
                <div class="card">
                    <h3>✈️ Airport Branch</h3>
                    <p><strong>Address:</strong></p>
                    <p>Terminal 2, Level 1</p>
                    <p>Changi Airport</p>
                    <p>Singapore 918000</p>
                    <p style="margin-top: 1rem;"><strong>Operating Hours:</strong></p>
                    <p>Mon-Sun: 24 Hours</p>
                    <p>(24/7 Service)</p>
                </div>
                
                <div class="card">
                    <h3>📞 Customer Service</h3>
                    <p><strong>Phone:</strong></p>
                    <p>+65 1234 5678</p>
                    <p style="margin-top: 1rem;"><strong>Email:</strong></p>
                    <p>info@azoom.com</p>
                    <p>support@azoom.com</p>
                    <p style="margin-top: 1rem;"><strong>Hotline:</strong></p>
                    <p>24/7 Emergency Support</p>
                </div>
            </div>
        </section>
    `;
}

function renderAbout() {
    app.innerHTML = `
        <section class="hero">
            <h1>About AZoom</h1>
            <p>Your trusted electric car rental partner</p>
        </section>
        
        <section class="content-section">
            <h2>Who We Are</h2>
            <p class="text-content">
                AZoom Car Rental is a local car rental company that specializes in renting electric cars 
                for the public. With our focus on environmental sustainability, we offer an attractive 
                option for eco-conscious customers who want to reduce their carbon footprint while 
                enjoying the convenience of personal transportation.
            </p>
            
            <div class="card-grid">
                <div class="card">
                    <h3>⚡ 100% Electric Fleet</h3>
                    <p>All our vehicles are electric, providing zero-emission transportation for a cleaner environment.</p>
                </div>
                
                <div class="card">
                    <h3>📍 Two Convenient Locations</h3>
                    <p>With branches at Downtown and Airport, we make it easy to pick up and return your rental.</p>
                </div>
                
                <div class="card">
                    <h3>💳 Secure Online Booking</h3>
                    <p>Book and pay securely online with your credit card - quick, easy, and convenient.</p>
                </div>
                
                <div class="card">
                    <h3>📅 Flexible Rental Periods</h3>
                    <p>Choose from daily, weekly, or monthly rental options to suit your needs and budget.</p>
                </div>
                
                <div class="card">
                    <h3>🔧 Professional Service</h3>
                    <p>Our trained staff inspect every vehicle to ensure your safety and satisfaction.</p>
                </div>
                
                <div class="card">
                    <h3>🌱 Environmental Commitment</h3>
                    <p>Join us in making a difference - every rental helps reduce carbon emissions.</p>
                </div>
            </div>
        </section>
    `;
}

function renderLogin() {
    app.innerHTML = `
        <div class="login-box">
            <h2>Login</h2>
            <form id="loginForm">
                <div class="form-group">
                    <label>Username</label>
                    <input type="text" id="l_username" placeholder="Enter username" required>
                </div>
                <div class="form-group">
                    <label>Password</label>
                    <input type="password" id="l_password" placeholder="Enter password" required>
                </div>
                <button type="submit" class="btn-primary">Login</button>
                <div class="form-footer">
                    Don't have an account? <a href="#signup">Sign up here</a>
                </div>
            </form>
        </div>
    `;
    
    document.getElementById('loginForm').addEventListener('submit', login);
}

function login(e) {
    e.preventDefault();
    
    const username = document.getElementById('l_username').value;
    const password = document.getElementById('l_password').value;

    if (!username || !password) {
        alert('Please enter both username and password.');
        return;
    }
    
    const users = getUsers();
    const user = users.find(u => u.username === username && u.password === password);

    const admins = getAdmins();
    const admin = admins.find(a => a.username === username && a.password === password);

    const bookings = getBookings();
    const userBookings = bookings.filter(b => b.username === username);
    const awaitingPayment = userBookings.filter(b => b.status === 'awaiting_payment');
    
    if(user){
        if(awaitingPayment.length > 0){
            setCurrentUser(username);
            navigate('#mybookings');
        }else{
            setCurrentUser(username);
            navigate('#home');
        }
    }else if(admin){
        setCurrentUser(username);
        navigate('#admin');
    }else{
        alert('Invalid username or password. Please try again.');
    }
}

function renderSignup() {
    app.innerHTML = `
        <div class="login-box">
            <h2>Sign Up</h2>
            <form id="signupForm">
                <div class="form-group">
                    <label>Username</label>
                    <input type="text" id="su_username" placeholder="Choose username" required>
                </div>
                <div class="form-group">
                    <label>Password</label>
                    <input type="password" id="su_password" placeholder="Choose password" required>
                </div>
                <div class="form-group">
                    <label>Confirm Password</label>
                    <input type="password" id="su_confirm-password" placeholder="Confirm password" required>
                </div>
                <button type="submit" class="btn-primary">Sign Up</button>
                <div class="form-footer">
                    Already have an account? <a href="#login">Login here</a>
                </div>
            </form>
        </div>
    `;
    
    document.getElementById('signupForm').addEventListener('submit', signup);
}

function signup(e) {
    e.preventDefault();
    
    const gUsername = document.getElementById('su_username').value;
    const gPassword = document.getElementById('su_password').value;
    const gConfirmPassword = document.getElementById('su_confirm-password').value;

    if(!gUsername || !gPassword || !gConfirmPassword){
        alert('Please fill in all fields.');
        return;
    }

    const users = getUsers();
    if (users.some(u => u.username === gUsername)) {
        alert('Username already exists. Please choose a different username.');
        return;
    }
    
    if (gPassword !== gConfirmPassword) {
        alert('Passwords do not match. Please try again.');
        return;
    }

    users.push({ username: gUsername, password: gPassword });
    saveUsers(users);
    alert('Signup successful! You can now login.');
    navigate('#login');
}

function logout() {
    clearCurrentUser();
    navigate('#home');
}

// Initialize app
window.addEventListener('hashchange', () => render(window.location.hash));
render(route);
if (!window.location.hash) {
    navigate('#home');
}