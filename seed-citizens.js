const fs = require('fs');
const path = require('path');

const CITIZEN_DB_PATH = path.join(__dirname, 'data', 'citizens.json');

const names = ['John Doe', 'Alice Smith', 'Bob Johnson', 'Sarah Connor', 'Michael Scott', 'Jim Halpert', 'Pam Beesly', 'Dwight Schrute', 'Angela Martin', 'Kevin Malone', 'Stanley Hudson', 'Phyllis Vance', 'Meredith Palmer', 'Creed Bratton', 'Oscar Martinez', 'Kelly Kapoor', 'Ryan Howard', 'Toby Flenderson', 'Darryl Philbin', 'Roy Anderson'];

const locations = ['Downtown District', 'Westside Neighborhood', 'North Hills', 'Southside', 'East End', 'Business District', 'Suburbs', 'Lakeview', 'Old Town', 'Arts District'];

const citizens = [];

for (let i = 0; i < names.length; i++) {
  const name = names[i];
  const email = name.toLowerCase().replace(' ', '.') + '@example.com';
  const phone = '+1 (555) ' + Math.floor(100 + Math.random() * 900) + '-' + Math.floor(1000 + Math.random() * 9000);
  const location = locations[Math.floor(Math.random() * locations.length)];
  const registeredAt = new Date(Date.now() - Math.floor(Math.random() * 1000 * 60 * 60 * 24 * 365)).toISOString(); // Up to 1 year ago
  const status = Math.random() > 0.2 ? 'Active' : 'Inactive'; // 80% active

  citizens.push({
    id: 'c' + (i + 1).toString(),
    name: name,
    email: email,
    phone: phone,
    location: location,
    registeredAt: registeredAt,
    status: status
  });
}

// Sort by registeredAt descending
citizens.sort((a, b) => new Date(b.registeredAt) - new Date(a.registeredAt));

fs.writeFileSync(CITIZEN_DB_PATH, JSON.stringify(citizens, null, 2), 'utf-8');
console.log('Successfully generated ' + citizens.length + ' unique citizens to match the applications.');
