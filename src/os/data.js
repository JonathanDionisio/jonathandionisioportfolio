// All portfolio content lives here. Edit this file to update the site.
import cvUrl from '../assets/Jonathan_Dionisio_CV.pdf?url';

const shots = (name, count, ext = 'webp') =>
  Array.from({ length: count }, (_, i) => `/media/shots/${name}${i + 1}.${ext}`);

export const me = {
  name: 'Jonathan Dionisio',
  headline: 'Game and software developer',
  location: 'Manila, Philippines',
  status: 'Open to full-time and internship roles',
  portrait: '/media/photos/portrait.webp',
  email: 'jonathandionisiooo@gmail.com',
  phone: '+63 969 565 6213',
  linkedin: 'https://www.linkedin.com/in/jonathan-dionisio-0845392ab/',
  github: 'https://github.com/JonathanDionisio',
  cv: cvUrl,
  intro: [
    'I make games, mobile apps and websites. I studied Information Technology at National University Manila, specializing in mobile and web applications, and graduated cum laude in 2026.',
    'During my internships I worked as a full-stack developer and project lead at Nexvision Innovations, and before that in IT support at Concentrix, troubleshooting hardware and helping in the server room.',
    'Outside of work I build small games in Unity and in the browser, and draw most of the art for them myself.',
  ],
  interests: [
    ['Game development', 'Building games in Unity, Godot and plain JavaScript, and drawing the 2D art.'],
    ['Mobile development', 'Cross-platform apps with Flutter and Dart.'],
    ['Web development', 'Interactive, responsive sites with React, Vite and Three.js.'],
    ['UI/UX design', 'Interfaces that make sense at first glance, planned in Figma.'],
    ['IT support', 'Finding out why something broke, then fixing it for the person who needs it.'],
  ],
};

// embed: true lets the site run inside the portfolio's browser window.
export const projects = [
  {
    id: 'plop-a-seat', name: 'Plop A Seat', sub: 'Seat everyone. Mind the juice boxes.', cat: 'games',
    icon: '/media/icons/plop.webp', color: '#3355d8', shots: shots('plop', 5),
    link: 'https://plopaseat.vercel.app/', embed: true,
    meta: { Genre: 'Puzzle', Platform: 'Browser', Players: 'Single player', Status: 'Released' },
    text: [
      'A puzzle game about putting every character in the seat they asked for. The twist is that they also want things nearby, like juice boxes, chocolates and pillows.',
      'I built it to try out Plopui, a UI library, and gave it a hand-drawn look that feels like a page from a kid’s notebook.',
    ],
    tech: ['JavaScript', 'HTML', 'CSS', 'Vite', 'Plopui'],
  },
  {
    id: 'not-a-parasite', name: 'Not A Parasite', sub: 'Somebody in this house is lying.', cat: 'games',
    icon: '/media/icons/parasite.webp', color: '#8e1519', shots: shots('np', 4),
    link: 'https://not-a-parasite.netlify.app/', embed: true,
    meta: { Genre: 'Card, deduction', Platform: 'Browser', Players: 'Online multiplayer', Status: 'In development' },
    text: [
      'A multiplayer card game about teamwork and deception. Players work together to find every parasite hiding in a household while keeping the humans alive. Online, one player can secretly be a parasite and work against the group.',
      'This is my experiment in online multiplayer for the web with Unity. I drew the cards and the house in Aseprite.',
    ],
    tech: ['Unity', 'C#', 'Aseprite'],
  },
  {
    id: 'utusan', name: 'Utusan', sub: 'Run errands around the barangay.', cat: 'games',
    icon: '/media/icons/utusan.webp', color: '#d9553f', shots: shots('ut', 5),
    link: 'https://utusan-seven.vercel.app/', embed: true,
    meta: { Genre: 'Memory, adventure', Platform: 'Browser', Players: 'Single player', Status: 'In development' },
    text: [
      'If you grew up in the Philippines, you know the feeling of being sent to the sari-sari store and repeating the list in your head the whole way there. Utusan turns that into a game.',
      'Remember what each neighbor asked for, then get it done while avoiding stray dogs, bullies and traffic. Some roads are blocked, so you have to find another way. It mixes 2D and 3D, and I made most of the art.',
    ],
    tech: ['JavaScript', 'HTML', 'CSS'],
  },
  {
    id: 'memento-amori', name: 'Memento Amori: Summer Fair', sub: 'They chose to forget each other.', cat: 'games',
    icon: '/media/icons/memento.webp', color: '#2f3b63', shots: shots('memento', 4),
    link: 'https://togebisu.itch.io/memento-amori-summer-fair', linkLabel: 'View on itch.io',
    meta: { Genre: 'Visual novel', Platform: 'itch.io', Players: 'Single player', Status: 'Game jam release' },
    text: [
      'After an accident and a painful goodbye, two lovers erase each other from memory. They meet again as strangers at a summer fair, and the memories start coming back.',
      'As the past returns, they have to choose between holding on to it and letting each other go again. A romantic visual novel made in Unity for a game jam.',
    ],
    tech: ['Unity', 'C#'],
  },
  {
    id: 'starburts-blitz', name: 'Starburts Blitz', sub: 'Everything on screen is chasing you.', cat: 'games',
    icon: '/media/icons/starburts.webp', color: '#16204a', shots: shots('sp', 4),
    link: 'https://starburtsblitz.vercel.app/', embed: true,
    meta: { Genre: 'Arcade shooter', Platform: 'Browser', Players: 'Single player', Status: 'Released' },
    text: [
      'A spaceship shooter with waves of colorful spheres that home in on you. Grab power-ups to improve your shots and try to beat the high score.',
      'It started from a tutorial that I customized and expanded, including my own ship and cursor art. I used it to sharpen my HTML5, CSS and JavaScript.',
    ],
    tech: ['JavaScript', 'HTML', 'CSS'],
  },
  {
    id: 'greenconnect-mobile', name: 'GreenConnect Mobile', sub: 'Food waste pickup and a zero-waste market.', cat: 'mobile',
    icon: '/media/icons/gcmobile.webp', color: '#3c7a4e', portrait: true, shots: shots('greenconnectmobile', 10),
    meta: { Type: 'Capstone', Platform: 'Mobile', Team: '4 people', Status: 'Completed' },
    text: [
      'The mobile side of our capstone, a food waste management system that connects food waste providers with composting sites and gardeners.',
      'People can request a food waste pickup, follow routes and locations in real time, chat, and buy from an eco-friendly marketplace.',
    ],
    tech: ['Flutter', 'Dart', 'MongoDB', 'Twilio API', 'Mapbox API', 'Xendit API'],
  },
  {
    id: 'bloggy', name: 'Bloggy', sub: 'Share your blogs with us.', cat: 'mobile',
    icon: '/media/icons/bloggy.webp', color: '#8b2ba3', portrait: true, shots: shots('bloggy', 8),
    meta: { Type: 'School project', Platform: 'Mobile', Database: 'MongoDB Atlas', Status: 'Completed' },
    text: ['A mobile blogging app with social features, built with Flutter and connected to MongoDB Atlas.'],
    tech: ['Flutter', 'Dart', 'MongoDB'],
  },
  {
    id: 'connectgreen-web', name: 'ConnectGreen Web', sub: 'The command center for our capstone.', cat: 'web',
    icon: '/media/icons/connectgreen.webp', color: '#4b6b3c', shots: shots('connectgreenimage', 5),
    meta: { Type: 'Capstone', Platform: 'Web', Team: '4 people', Status: 'Completed' },
    text: [
      'The web side of our capstone. It handles accounts, location services, real-time chat and food waste collection requests.',
      'It also gives clients and admins the tools to manage the system’s data.',
    ],
    tech: ['React', 'Node.js', 'MongoDB'],
  },
  {
    id: 'greenconnect-market', name: 'GreenConnect Market', sub: 'Circular shopping for a greener barangay.', cat: 'web',
    icon: '/media/icons/market.webp', color: '#0f8a5f', shots: shots('greenconnectmarket', 8),
    meta: { Type: 'Team project', Platform: 'Web', Category: 'E-commerce', Status: 'Completed' },
    text: ['An online store for eco-friendly products, made with my capstone team. It covers product listings, a shopping cart, user reviews and checkout.'],
    tech: ['React', 'Node.js', 'MongoDB'],
  },
  {
    id: 'portfolio', name: 'Portfolio, first edition', sub: 'Where this site started.', cat: 'web',
    icon: '/media/icons/portfolio.webp', color: '#3d5a73', shots: shots('portfolio', 5),
    meta: { Type: 'Personal', Platform: 'Web', Graphics: 'Three.js', Status: 'Replaced by this one' },
    text: ['My first portfolio, a 3D room you could look around and click on. You are using its next version now. The room is still there behind the windows.'],
    tech: ['JavaScript', 'Three.js', 'GSAP', 'Vite'],
  },
];

export const jobs = [
  {
    role: 'Full-stack developer intern and project lead', org: 'Nexvision Innovations Inc.', when: 'March to May 2026',
    photos: ['nexgroup2', 'nextitle', 'nexgroup'],
    points: [
      'Built features for mobile and web projects, on both the frontend and the backend.',
      'Onboarded and led other interns, assigned their tasks and tracked the project’s progress.',
      'Presented the project and its features to the team and to the client.',
    ],
  },
  {
    role: 'IT support intern', org: 'Concentrix', when: 'November 2025 to February 2026',
    photos: ['concentrixwork', 'concentrixgroup', 'concentrixbuilding'],
    points: [
      'Helped agents solve technical issues with the devices they use every day.',
      'Assisted with network configuration in data centers and server rooms.',
      'Troubleshot hardware used by agents and staff across the building.',
    ],
  },
];

export const schools = [
  {
    role: 'BS Information Technology, Mobile and Web Applications', org: 'National University Manila', when: '2022 to 2026',
    photos: ['nugradgroup', 'nugroup', 'nubuilding'],
    points: ['Graduated cum laude.', 'Dean’s Lister, 2023 to 2024.', 'Member of Google Developer Student Clubs.'],
  },
  {
    role: 'TVL, Information and Communication Technology', org: 'PHINMA Saint Jude College Manila', when: '2020 to 2022',
    photos: ['sjgroup', 'sjbuilding'],
    points: ['Graduated with high honors.'],
  },
];

export const certs = [
  ['Unity C# Mobile Game Development', 'Make 3 games from scratch', '2026'],
  ['Unity 2.5D Turn-Based RPG', 'Turn-based battles and environments', '2026'],
  ['Google Network Architecture', 'Google, through Coursera', '2026'],
  ['Labor Laws and Tax Essentials', 'AIPO Clearance Webinars', '2026'],
  ['Skills to Succeed Academy', 'Accenture, 61 learning modules', '2025'],
  ['Data Privacy Orientation', 'National University Manila', '2024'],
];

export const skillGroups = { languages: 'Languages', tools: 'Frameworks and tools', data: 'Databases', other: 'Other skills' };

// uses: matched against each project's tech list to show "Used in".
export const skills = [
  { name: 'C#', g: 'languages', icon: 'csharp', note: 'My main language for Unity. I taught myself by building small systems, and that is how I got into game development.' },
  { name: 'JavaScript', g: 'languages', icon: 'js', note: 'What I use for browser games and interactive sites, including this one.' },
  { name: 'Dart', g: 'languages', icon: 'dart', note: 'The language behind all my mobile apps. I know it well.' },
  { name: 'HTML5', g: 'languages', icon: 'html', uses: 'HTML', note: 'I have been writing it since senior high school. Centering a div still keeps me humble.' },
  { name: 'CSS3', g: 'languages', icon: 'css', uses: 'CSS', note: 'Learned in senior high school. It is what made me care about design.' },
  { name: 'Java', g: 'languages', icon: 'java', note: 'My first programming language, and where I learned the fundamentals.' },
  { name: 'C++', g: 'languages', icon: 'cplus', note: 'I have used it while working on games.' },
  { name: 'Python', g: 'languages', icon: 'python', note: 'I know the basics from college. It also made Godot’s scripting easy to pick up.' },
  { name: 'TypeScript', g: 'languages', glyph: 'TS', color: '#2f74c0', note: 'JavaScript with types, for web projects.' },
  { name: 'Unity', g: 'tools', icon: 'unity', note: 'My choice for 3D and multiplayer. I use it for school work, game jams and my own projects.' },
  { name: 'Godot', g: 'tools', icon: 'godot', note: 'Light, friendly and great for 2D games.' },
  { name: 'Flutter', g: 'tools', icon: 'flutter', note: 'My favorite way to build mobile apps, because one codebase covers every platform.' },
  { name: 'React', g: 'tools', icon: 'reactjs', note: 'What I use for web apps, including our capstone and its online store.' },
  { name: 'Vite', g: 'tools', icon: 'vite', note: 'The build tool for my recent web projects and this site.' },
  { name: 'Git', g: 'tools', icon: 'git', note: 'Version control for solo and team work. Our capstone team worked through GitHub.' },
  { name: 'Figma', g: 'tools', icon: 'figma', note: 'Where I plan interfaces, alone or with a team.' },
  { name: 'Canva', g: 'tools', icon: 'canva', note: 'The first design tool I learned. Still handy for quick graphics.' },
  { name: 'Android Studio', g: 'tools', icon: 'androidstudio', note: 'My first mobile IDE. I have built both apps and a game with it.' },
  { name: 'VS Code', g: 'tools', icon: 'vscode', note: 'My everyday editor.' },
  { name: 'Cisco', g: 'tools', icon: 'cisco', note: 'I used Cisco tools to study networking in college.' },
  { name: 'MongoDB', g: 'data', icon: 'mongodb', note: 'The database I know best. It ran our capstone.' },
  { name: 'Firebase', g: 'data', icon: 'firebase', note: 'The first database I used, for a personal project.' },
  { name: 'Supabase', g: 'data', glyph: 'S', color: '#249a68', note: 'A hosted Postgres backend for web and mobile apps.' },
  { name: 'Troubleshooting', g: 'other', glyph: 'fix', color: '#e0693f', note: 'Tracking down problems in code and in hardware. I did this daily at Concentrix, and on my own PC long before that.' },
  { name: 'Basic networking', g: 'other', glyph: 'net', color: '#2b87a8', note: 'Learned in college, then used in real server rooms during my IT support internship.' },
  { name: 'UI/UX design', g: 'other', glyph: 'pen', color: '#c4457a', note: 'Something I have practiced since senior high school and keep getting better at.' },
];

export const photos = [
  ['nugradgroup', 'Graduation, National University'],
  ['nexgroup2', 'Signing ceremony at Nexvision'],
  ['concentrixwork', 'In the server room at Concentrix'],
  ['nugroup', 'Classmates at National University'],
  ['concentrixgroup', 'The IT support team at Concentrix'],
  ['nexgroup', 'The Nexvision team'],
  ['sjgroup', 'Senior high graduation'],
  ['nubuilding', 'National University Manila'],
  ['concentrixbuilding', 'Concentrix'],
  ['sjbuilding', 'Saint Jude College Manila'],
  ['nextitle', 'Nexvision Innovations'],
].map(([f, label]) => ({ src: `/media/photos/${f}.webp`, label }));
