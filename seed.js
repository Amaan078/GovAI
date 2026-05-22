const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, 'data', 'applications.json');

const statuses = ['Open', 'In Progress', 'Resolved'];

// 45 completely unique templates mapped to appropriate departments and priorities
const templates = [
  { s: 'Small pothole on main street.', desc: 'There is a small pothole forming on the right lane of main street.', d: 'Infrastructure', p: 'Low' },
  { s: 'Deep pothole damaging cars.', desc: 'Multiple cars have blown tires on a deep pothole near the highway exit.', d: 'Infrastructure', p: 'Medium' },
  { s: 'Massive sinkhole opening up.', desc: 'A massive sinkhole is expanding in the middle of downtown, swallowing the road.', d: 'Infrastructure', p: 'Critical' },
  { s: 'Broken streetlight.', desc: 'Streetlight is burnt out in front of my house.', d: 'Public Safety', p: 'Low' },
  { s: 'Intersection lights flashing red.', desc: 'Traffic lights at 4th and King are malfunctioning and flashing red all ways.', d: 'Infrastructure', p: 'Medium' },
  { s: 'Downed power line in backyard.', desc: 'Live power line fell in my backyard during the storm. Extremely dangerous.', d: 'Public Safety', p: 'Critical' },
  { s: 'Stray dog pack near school.', desc: 'A pack of stray dogs is roaming near the elementary school aggressively.', d: 'Public Safety', p: 'High' },
  { s: 'Lost cat wandering.', desc: 'Friendly stray cat wandering around the neighborhood.', d: 'General Administration', p: 'Low' },
  { s: 'Missing stop sign.', desc: 'The stop sign at the corner was knocked down overnight.', d: 'Infrastructure', p: 'High' },
  { s: 'Graffiti on park bench.', desc: 'Someone spray painted tags all over the newly installed park benches.', d: 'General Administration', p: 'Low' },
  { s: 'Vandalized playground equipment.', desc: 'Playground slide was smashed and has sharp edges exposed.', d: 'Infrastructure', p: 'Medium' },
  { s: 'Broken park swing.', desc: 'The chains on the toddler swing are completely rusted and broken.', d: 'Infrastructure', p: 'Low' },
  { s: 'Tree branch fell on road.', desc: 'Large branch blocking the left lane of the suburban road.', d: 'Infrastructure', p: 'Medium' },
  { s: 'Tree root breaking sidewalk.', desc: 'Roots are causing a tripping hazard on the public sidewalk.', d: 'Infrastructure', p: 'Low' },
  { s: 'Missed garbage collection.', desc: 'Our whole street was skipped for garbage day yesterday.', d: 'Sanitation', p: 'Low' },
  { s: 'Dumpster overflowing.', desc: 'The public dumpster at the beach is overflowing and attracting seagulls.', d: 'Sanitation', p: 'Low' },
  { s: 'Illegal dumping of tires.', desc: 'Someone dumped 20 old tires in the alleyway behind the shops.', d: 'Sanitation', p: 'Medium' },
  { s: 'Illegal dumping of toxic chemicals.', desc: 'Barrels leaking green sludge dumped in the forest reserve.', d: 'Sanitation', p: 'Critical' },
  { s: 'Chemical spill at factory.', desc: 'Workers exposed to unknown toxic chemicals, need immediate emergency medical response.', d: 'Healthcare', p: 'Critical' },
  { s: 'Strange odor in drinking water.', desc: 'The tap water smells heavily of bleach and sulfur.', d: 'Sanitation', p: 'High' },
  { s: 'Brown tap water.', desc: 'Water is coming out completely brown from all faucets in the building.', d: 'Sanitation', p: 'High' },
  { s: 'No water pressure.', desc: 'Barely any water pressure in our apartment complex for the last 3 hours.', d: 'Infrastructure', p: 'Medium' },
  { s: 'Water main break.', desc: 'Geyser of water shooting up from the street, flooding the road.', d: 'Infrastructure', p: 'High' },
  { s: 'Flooded street after rain.', desc: 'The storm drains are blocked and the street is under 2 feet of water.', d: 'Sanitation', p: 'Medium' },
  { s: 'Clogged storm drain.', desc: 'Leaves are blocking the storm drain grate, causing large puddles.', d: 'Sanitation', p: 'Low' },
  { s: 'Dead animal on road.', desc: 'There is a dead deer on the side of the highway.', d: 'Sanitation', p: 'Low' },
  { s: 'Noise complaint (loud music).', desc: 'Neighbors throwing a massive party with loud music past 2 AM.', d: 'Public Safety', p: 'Low' },
  { s: 'Construction noise at night.', desc: 'Construction crew jackhammering at midnight without a night permit.', d: 'General Administration', p: 'Medium' },
  { s: 'Building without permits.', desc: 'Neighbor is building a massive two-story extension right on the property line.', d: 'General Administration', p: 'Low' },
  { s: 'Suspected gas leak.', desc: 'Overwhelming smell of natural gas coming from the apartment below.', d: 'Public Safety', p: 'Critical' },
  { s: 'Fire hydrant spraying water.', desc: 'A car hit a fire hydrant and water is blasting everywhere.', d: 'Infrastructure', p: 'High' },
  { s: 'Armed robbery at gas station.', desc: 'Masked man holding up the cashier at the local gas station.', d: 'Public Safety', p: 'Critical' },
  { s: 'Suspicious package at transit hub.', desc: 'Unattended briefcase left at the main bus terminal.', d: 'Public Safety', p: 'Critical' },
  { s: 'Hostage situation reported.', desc: 'Multiple people held inside the bank by armed suspects.', d: 'Public Safety', p: 'Critical' },
  { s: 'Voter fraud allegation.', desc: 'Witnessed someone dropping off dozens of ballots at a drop box.', d: 'General Administration', p: 'Medium' },
  { s: 'Broken voting machine.', desc: 'Machine #4 at the library polling place keeps freezing.', d: 'General Administration', p: 'Medium' },
  { s: 'Overcrowded hospital ER.', desc: 'Wait times exceed 12 hours at the main public hospital ER.', d: 'Healthcare', p: 'High' },
  { s: 'Food poisoning outbreak.', desc: 'Dozens of people reported sick after eating at the downtown buffet.', d: 'Healthcare', p: 'High' },
  { s: 'Unsanitary public restroom.', desc: 'The restrooms at the public park are completely destroyed and unsanitary.', d: 'Sanitation', p: 'Low' },
  { s: 'Abandoned vehicle blocking driveway.', desc: 'Someone parked a rusty car blocking my driveway 3 days ago.', d: 'Public Safety', p: 'Low' },
  { s: 'Abandoned vehicle on highway.', desc: 'Car left on the narrow shoulder of the highway creating a hazard.', d: 'Public Safety', p: 'Medium' },
  { s: 'Raccoons in public trash cans.', desc: 'Aggressive raccoons living in the park trash cans attacking people.', d: 'General Administration', p: 'Low' },
  { s: 'Bear sighted in neighborhood.', desc: 'Large black bear wandering through backyards near the woods.', d: 'Public Safety', p: 'High' },
  { s: 'Severe mold in public housing.', desc: 'Black mold covering the walls of the public housing unit, causing asthma.', d: 'Healthcare', p: 'High' },
  { s: 'Malfunctioning crosswalk signal.', desc: 'The walk signal is not turning green for pedestrians on the busy avenue.', d: 'Infrastructure', p: 'Medium' }
];

const names = ['John Doe', 'Alice Smith', 'Bob Johnson', 'Sarah Connor', 'Michael Scott', 'Jim Halpert', 'Pam Beesly', 'Dwight Schrute', 'Angela Martin', 'Kevin Malone', 'Stanley Hudson', 'Phyllis Vance', 'Meredith Palmer', 'Creed Bratton', 'Oscar Martinez', 'Kelly Kapoor', 'Ryan Howard', 'Toby Flenderson', 'Darryl Philbin', 'Roy Anderson'];

const apps = [];

for (let i = 0; i < templates.length; i++) {
  const t = templates[i];
  
  // Random time between now and 14 days ago
  const timeOffset = Math.floor(Math.random() * 1000 * 60 * 60 * 24 * 14);
  
  let status = statuses[Math.floor(Math.random() * statuses.length)];

  apps.push({
    id: (i + 1).toString(),
    name: names[Math.floor(Math.random() * names.length)],
    description: t.desc,
    priority: t.p,
    department: t.d,
    summary: t.s,
    createdAt: new Date(Date.now() - timeOffset).toISOString(),
    status: status
  });
}

// Sort by createdAt descending
apps.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

fs.writeFileSync(DB_PATH, JSON.stringify(apps, null, 2), 'utf-8');
console.log('Successfully generated ' + apps.length + ' unique applications.');
