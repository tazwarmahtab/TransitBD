const simulateApiCall = (data, success = true) => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (success) {
        resolve({ success: true, data: data });
      } else {
        const errResponse = typeof data?.error === 'string' ? data : { error: 'Simulated API error' };
        reject({ success: false, ...errResponse });
      }
    }, 200);
  });
};

// --- User Data Persistence with localStorage ---
const USERS_STORAGE_KEY = 'transitAppMockUsersDb';
const getInitialUsers = () => {
  try {
    const storedUsers = localStorage.getItem(USERS_STORAGE_KEY);
    if (storedUsers) return JSON.parse(storedUsers);
  } catch (e) { console.error('Failed to parse users from localStorage', e); }
  return [
    { id: 'user-1', name: 'Rider User', email: 'rider@example.com', password: 'password', role: 'Rider', phoneNumber: '+10000000001', language: 'en' },
    { id: 'user-2', name: 'Operator User', email: 'operator@example.com', password: 'password', role: 'Operator', phoneNumber: '+10000000002', language: 'en' },
    { id: 'user-3', name: 'Admin User', email: 'admin@example.com', password: 'password', role: 'Admin', phoneNumber: '+10000000003', language: 'en' },
  ];
};
let mockUsersDb = getInitialUsers();
const saveUsersToLocalStorage = () => {
  try {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(mockUsersDb));
  } catch (e) { console.error('Failed to save users to localStorage', e); }
};
// --- End User Data Persistence ---

// --- Other Mock Databases (Defined once at the top) ---
let mockRoutesDb = [
    { id: 'route-1', routeNumber: 'Route 101', origin: 'Mirpur 10', destination: 'Farmgate', duration: '30 min', price: '৳ 20', description: 'Direct route via main road.', status: 'On Time' },
    { id: 'route-2', routeNumber: 'Route 102', origin: 'Farmgate', destination: 'Mirpur 10', duration: '35 min', price: '৳ 25', description: 'Returns via link road.', status: 'Delayed' },
    { id: 'route-3', routeNumber: 'Route 103', origin: 'Uttara', destination: 'Dhanmondi', duration: '45 min', price: '৳ 30', description: 'Connects north to central.', status: 'On Time' },
    { id: 'route-4', routeNumber: 'Airport Express', origin: 'Airport', destination: 'Motijheel', duration: '60 min', price: '৳ 100', description: 'Dedicated airport service.', status: 'On Time' },
    { id: 'route-5', routeNumber: 'Azimpur Line', origin: 'Azimpur', destination: 'Gulistan', duration: '25 min', price: '৳ 15', description: 'Old city connector.', status: 'On Time' },
    { id: 'route-6', routeNumber: 'Baridhara Special', origin: 'Baridhara', destination: 'Airport Road', duration: '30 min', price: '৳ 20', description: 'Diplomatic zone route.', status: 'Cancelled' },
];

let mockVehiclesDb = [
    { id: 'vehicle-1', vehicleNumber: 'V-001', type: 'Bus', capacity: 50, assignedRouteId: 'route-1' },
    { id: 'vehicle-2', vehicleNumber: 'V-002', type: 'Minibus', capacity: 30, assignedRouteId: 'route-2' },
    { id: 'vehicle-3', vehicleNumber: 'V-003', type: 'Bus', capacity: 50, assignedRouteId: 'route-4' },
];

let mockSchedulesDb = [
    { id: 'schedule-1', routeId: 'route-1', vehicleId: 'vehicle-1', departureTime: '09:00', arrivalTime: '09:30', frequency: 'Daily' },
    { id: 'schedule-2', routeId: 'route-2', vehicleId: 'vehicle-2', departureTime: '10:00', arrivalTime: '10:35', frequency: 'Weekdays' },
    { id: 'schedule-3', routeId: 'route-4', vehicleId: 'vehicle-3', departureTime: '11:00', arrivalTime: '12:00', frequency: 'Daily' },
];

let mockWalletData = {
  balance: 500.75,
  currency: '৳',
  history: [
    { id: 'tx-1', type: 'Top Up', amount: 1000, date: '2023-10-26' },
    { id: 'tx-2', type: 'Trip Payment', amount: -20, date: '2023-10-26' },
    { id: 'tx-3', type: 'Trip Payment', amount: -25, date: '2023-10-25' },
  ],
};
// --- End Mock Databases ---

// OTP Simulation
let mockOtpStore = {}; 

export const sendOtp = (phoneNumber) => {
  console.log(`API: Simulating OTP send for phone: ${phoneNumber}`);
  if (!phoneNumber || !phoneNumber.match(/^\+?[1-9]\d{1,14}$/)) {
    return simulateApiCall({ error: 'Invalid phone number format.' }, false);
  }
  const generatedOtp = Math.floor(100000 + Math.random() * 900000).toString(); 
  mockOtpStore[phoneNumber] = generatedOtp;
  console.log(`API: OTP for ${phoneNumber}: ${generatedOtp}`); 
  return simulateApiCall({ message: 'OTP sent successfully.' });
};

export const verifyOtp = (phoneNumber, otp) => {
  console.log(`API: Simulating OTP verification for ${phoneNumber} with OTP: ${otp}`);
  if (mockOtpStore[phoneNumber] && mockOtpStore[phoneNumber] === otp) {
    delete mockOtpStore[phoneNumber]; 
    const existingUser = mockUsersDb.find(u => u.phoneNumber === phoneNumber);
    if (existingUser) {
      console.log('API: verifyOtp - Existing user found for phone:', existingUser);
      return simulateApiCall({ ...existingUser, isExistingUser: true }); 
    }
    console.log('API: verifyOtp - New phone number verified (for signup flow).');
    return simulateApiCall({ message: 'OTP verified for new signup.', isExistingUser: false, tempVerificationId: `temp-${Date.now()}`, phoneNumber: phoneNumber });
  } else {
    console.log('API: verifyOtp - Invalid or expired OTP.');
    return simulateApiCall({ error: 'Invalid or expired OTP.' }, false);
  }
};

export const signup = (userData) => { 
  console.log('API: Account finalization (signup) received data:', JSON.stringify(userData, null, 2));
  const { phoneNumber, name, password, email, language, role, userIdFromOtp } = userData;
  if (!phoneNumber || !name || !password) {
    return simulateApiCall({ error: 'Missing essential data for account setup.' }, false);
  }
  if (email) {
    const existingEmailUser = mockUsersDb.find(u => u.email === email && u.phoneNumber !== phoneNumber);
    if (existingEmailUser) {
      return simulateApiCall({ error: 'Email already in use by another account.' }, false);
    }
  }
  const existingPhoneUserIndex = mockUsersDb.findIndex(u => u.phoneNumber === phoneNumber);
  let userToSave;
  if (existingPhoneUserIndex !== -1) {
    const id = userIdFromOtp || mockUsersDb[existingPhoneUserIndex].id;
    userToSave = {
      ...mockUsersDb[existingPhoneUserIndex],
      id: id, name: name,
      email: email || mockUsersDb[existingPhoneUserIndex].email,
      password: password, phoneNumber: phoneNumber,
      language: language || mockUsersDb[existingPhoneUserIndex].language || 'en',
      role: role || mockUsersDb[existingPhoneUserIndex].role || 'Rider',
    };
    mockUsersDb[existingPhoneUserIndex] = userToSave;
  } else {
    userToSave = {
      id: userIdFromOtp || `user-${Date.now()}`,
      name: name, email: email || '', password: password, phoneNumber: phoneNumber,
      language: language || 'en', role: role || 'Rider',
    };
    mockUsersDb.push(userToSave);
  }
  saveUsersToLocalStorage();
  console.log('API: mockUsersDb after save:', JSON.stringify(mockUsersDb, null, 2));
  console.log('API: Signup - User account processed:', JSON.stringify(userToSave, null, 2));
  return simulateApiCall({ ...userToSave });
};

export const login = (credentials) => {
  console.log('API: Login attempt with credentials:', credentials);
  console.log('API: Current mockUsersDb for login:', JSON.parse(JSON.stringify(mockUsersDb)));
  let user;
  if (credentials.otpLogin && credentials.userId) { 
    console.log('API: Attempting direct user fetch for OTP login, userId:', credentials.userId);
    user = mockUsersDb.find(u => u.id === credentials.userId && u.phoneNumber === credentials.identifier);
  } else {
    user = mockUsersDb.find(u => 
      (u.email && credentials.identifier === u.email && u.password === credentials.password) ||
      (u.phoneNumber && credentials.identifier === u.phoneNumber && u.password === credentials.password)
    );
  }
  if (user) {
     console.log('API: Login successful for user:', user);
     return simulateApiCall({ ...user }, true); 
  } else {
     console.log('API: Login failed - Invalid credentials or user not found after OTP.');
     return simulateApiCall({ error: 'Invalid credentials or user not fully set up after OTP.' }, false);
  }
};

export const searchRoutes = (origin, destination) => {
  console.log('Simulating searchRoutes API call for ' + origin + ' to ' + destination);
  const filteredRoutes = mockRoutesDb.filter(route => 
    route.origin.toLowerCase().includes(origin.toLowerCase()) && 
    route.destination.toLowerCase().includes(destination.toLowerCase())
  );
  return simulateApiCall(filteredRoutes);
};

export const fetchWallet = (userId) => {
  console.log('API: Simulating fetchWallet API call for user: ' + userId);
  return simulateApiCall(mockWalletData);
};

export const topUpWallet = (userId, amount) => {
  console.log('Simulating topUpWallet API call for user: ' + userId + ' with amount: ' + amount);
  const numericAmount = parseFloat(amount);
  mockWalletData.balance = parseFloat((mockWalletData.balance + numericAmount).toFixed(2));
  const newHistoryEntry = { 
    id: `tx-${Date.now()}`,
    type: 'Top Up', 
    amount: numericAmount, 
    date: new Date().toISOString().slice(0, 10) 
  };
  mockWalletData.history.unshift(newHistoryEntry); 
  return simulateApiCall({ ...mockWalletData }); 
};

export const fetchTrips = (userId) => {
  console.log('Simulating fetchTrips API call for user: ' + userId);
  const mockTrips = [
    { id: 'trip-1', routeNumber: 'Route 101', date: '2023-11-01', time: '10:30 AM', status: 'Upcoming', origin: 'Mirpur 10', destination: 'Farmgate', price: '৳ 20' },
    { id: 'trip-2', routeNumber: 'Route 102', date: '2023-10-28', time: '08:00 AM', status: 'Completed', origin: 'Uttara', destination: 'Dhanmondi', price: '৳ 30' },
  ];
  return simulateApiCall(mockTrips);
};

export const bookTrip = (userId, tripDetails) => {
  console.log('Simulating bookTrip API call for user: ' + userId + ' with details: ' + JSON.stringify(tripDetails));
  const mockBookingResponse = {
    bookingId: `book-${Date.now()}`,
    userId: userId,
    tripDetails: tripDetails,
    status: 'Confirmed',
    bookingTime: new Date().toISOString(),
  };
  return simulateApiCall(mockBookingResponse);
};

export const fetchLiveTransitData = (routeId) => {
  console.log('Simulating fetchLiveTransitData API call for route: ' + routeId);
  const mockLiveLocations = ['Location A', 'Location B', 'Location C'];
  const randomLocation = mockLiveLocations[Math.floor(Math.random() * mockLiveLocations.length)];
  const mockLiveStatus = ['On Time', 'Delayed by 5 min', 'Early by 2 min'];
  const randomStatus = mockLiveStatus[Math.floor(Math.random() * mockLiveStatus.length)];
  const mockLiveETA = ['5 min', '10 min', 'Just arrived', 'Calculating...'];
  const randomETA = mockLiveETA[Math.floor(Math.random() * mockLiveETA.length)];
  const mockLiveData = { routeId: routeId, currentLocation: randomLocation, status: randomStatus, estimatedArrivalTime: randomETA };
  return simulateApiCall(mockLiveData);
};

export const fetchLiveNearbyRoutes = (locationData) => { 
  console.log('Simulating fetchLiveNearbyRoutes API call. LocationData (unused for now):', locationData);
  const liveRoutesData = mockRoutesDb.filter(r => r.id === 'route-4' || r.id === 'route-5' || r.id === 'route-6') // Simulate specific routes as nearby
    .map(route => ({
      id: route.id, 
      name: route.routeNumber, 
      direction: route.destination, 
      eta: `${Math.floor(Math.random() * 10) + 2} min`, 
      distance: `${(Math.random() * 3 + 0.5).toFixed(1)} km`,
      mapPreviewPlaceholder: `Map data for ${route.routeNumber}` // Placeholder for map data
    }));
  return simulateApiCall(liveRoutesData);
};

export const fetchAssignedRoutes = (operatorId) => { 
  console.log('Simulating fetchAssignedRoutes API call for operator: ' + operatorId);
  // Returns first few routes from mockRoutesDb for the operator
  return simulateApiCall(mockRoutesDb.slice(0,2).map(route => ({...route}))); 
};

export const fetchNotifications = (userId) => {
  console.log('Simulating fetchNotifications API call for user: ' + userId);
  const mockNotifications = [
    { id: 1, message: 'Your trip on Route 101 is scheduled for tomorrow.', timestamp: '2023-10-31T10:00:00Z', read: false },
    { id: 2, message: 'Wallet topped up successfully.', timestamp: '2023-10-26T15:30:00Z', read: true },
  ];
  return simulateApiCall(mockNotifications);
};

export const fetchAllUsers = () => {
  console.log('Simulating fetchAllUsers API call (Admin only)');
  return simulateApiCall(mockUsersDb);
};

export const createUser = (userData) => {
  console.log('Simulating createUser API call by Admin with data:', userData);
  if (userData.email) {
      const existingEmailUser = mockUsersDb.find(u => u.email === userData.email);
      if (existingEmailUser) {
        return simulateApiCall({ error: 'Email already exists' }, false);
      }
  }
  if (userData.phoneNumber) {
      const existingPhoneUser = mockUsersDb.find(u => u.phoneNumber === userData.phoneNumber);
      if (existingPhoneUser) {
        return simulateApiCall({ error: 'Phone number already exists' }, false);
      }
  }
  const newUser = { id: `user-${Date.now()}`, ...userData };
  mockUsersDb.push(newUser);
  saveUsersToLocalStorage();
  return simulateApiCall(newUser);
};

export const updateUser = (userId, updatedData) => {
  console.log('Simulating updateUser API call for user ' + userId + ' with data:', updatedData);
  const userIndex = mockUsersDb.findIndex(user => user.id === userId);
  if (userIndex !== -1) {
    if (updatedData.email && updatedData.email !== mockUsersDb[userIndex].email) {
        const existingEmailUser = mockUsersDb.find(u => u.email === updatedData.email && u.id !== userId);
        if (existingEmailUser) {
            return simulateApiCall({ error: 'Email already in use by another account.'}, false);
        }
    }
    if (updatedData.phoneNumber && updatedData.phoneNumber !== mockUsersDb[userIndex].phoneNumber) {
        const existingPhoneUser = mockUsersDb.find(u => u.phoneNumber === updatedData.phoneNumber && u.id !== userId);
        if (existingPhoneUser) {
            return simulateApiCall({ error: 'Phone number already in use by another account.'}, false);
        }
    }
    mockUsersDb[userIndex] = { ...mockUsersDb[userIndex], ...updatedData };
    saveUsersToLocalStorage();
    return simulateApiCall({ ...mockUsersDb[userIndex] });
  } else {
    return simulateApiCall({ error: 'User not found for update'}, false);
  }
};

export const deleteUser = (userId) => {
  console.log('Simulating deleteUser API call for user: ' + userId);
  const initialLength = mockUsersDb.length;
  mockUsersDb = mockUsersDb.filter(user => user.id !== userId);
  if (mockUsersDb.length < initialLength) {
    saveUsersToLocalStorage();
    return simulateApiCall({ message: 'User deleted successfully' });
  } else {
    return simulateApiCall({ error: 'User not found for deletion' }, false);
  }
};

export const fetchAllRoutes = () => {
  console.log('Simulating fetchAllRoutes API call (Admin only)');
  return simulateApiCall(mockRoutesDb);
};

export const createRoute = (routeData) => {
  console.log('Simulating createRoute API call with data:', routeData);
  const newRoute = { id: `route-${Date.now()}`, ...routeData };
  mockRoutesDb.push(newRoute);
  return simulateApiCall(newRoute);
};

export const updateRoute = (routeId, updatedData) => {
  console.log('Simulating updateRoute API call for route ' + routeId + ' with data:', updatedData);
  mockRoutesDb = mockRoutesDb.map(route => route.id === routeId ? { ...route, ...updatedData } : route);
  return simulateApiCall({ id: routeId, ...updatedData });
};

export const deleteRoute = (routeId) => {
  console.log('Simulating deleteRoute API call for route: ' + routeId);
  mockRoutesDb = mockRoutesDb.filter(route => route.id !== routeId);
  return simulateApiCall({ id: routeId });
};

export const fetchAllVehicles = () => {
  console.log('Simulating fetchAllVehicles API call (Admin only)');
  return simulateApiCall(mockVehiclesDb);
};

export const createVehicle = (vehicleData) => {
  console.log('Simulating createVehicle API call with data:', vehicleData);
  const newVehicle = { id: `vehicle-${Date.now()}`, ...vehicleData };
  mockVehiclesDb.push(newVehicle);
  return simulateApiCall(newVehicle);
};

export const updateVehicle = (vehicleId, updatedData) => {
  console.log('Simulating updateVehicle API call for vehicle ' + vehicleId + ' with data:', updatedData);
  mockVehiclesDb = mockVehiclesDb.map(vehicle => vehicle.id === vehicleId ? { ...vehicle, ...updatedData } : vehicle);
  return simulateApiCall({ id: vehicleId, ...updatedData });
};

export const deleteVehicle = (vehicleId) => {
  console.log('Simulating deleteVehicle API call for vehicle: ' + vehicleId);
  mockVehiclesDb = mockVehiclesDb.filter(vehicle => vehicle.id !== vehicleId);
  return simulateApiCall({ id: vehicleId });
};

export const fetchAllSchedules = () => {
  console.log('Simulating fetchAllSchedules API call (Admin only)');
  return simulateApiCall(mockSchedulesDb);
};

export const createSchedule = (scheduleData) => {
  console.log('Simulating createSchedule API call with data:', scheduleData);
  const newSchedule = { id: `schedule-${Date.now()}`, ...scheduleData };
  mockSchedulesDb.push(newSchedule);
  return simulateApiCall(newSchedule);
};

export const updateSchedule = (scheduleId, updatedData) => {
  console.log('Simulating updateSchedule API call for schedule ' + scheduleId + ' with data:', updatedData);
  mockSchedulesDb = mockSchedulesDb.map(schedule => schedule.id === scheduleId ? { ...schedule, ...updatedData } : schedule);
  return simulateApiCall({ id: scheduleId, ...updatedData });
};

export const deleteSchedule = (scheduleId) => {
  console.log('Simulating deleteSchedule API call for schedule: ' + scheduleId);
  mockSchedulesDb = mockSchedulesDb.filter(schedule => schedule.id !== scheduleId);
  return simulateApiCall({ id: scheduleId });
};

export const updateTripStatus = (tripId, newStatus) => {
  console.log('Simulating updateTripStatus for trip (route) ' + tripId + ' to status: ' + newStatus);
  const routeIndex = mockRoutesDb.findIndex(route => route.id === tripId);
  if (routeIndex !== -1) {
    mockRoutesDb[routeIndex].status = newStatus; // Directly update status
    return simulateApiCall({ ...mockRoutesDb[routeIndex] }); 
  } else {
    return simulateApiCall({ error: 'Trip (Route) not found for status update' }, false);
  }
};
