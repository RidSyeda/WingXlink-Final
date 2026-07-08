import { db } from './db.js'
import { hashPassword } from './lib/password.js'

const DEMO_PASSWORD = 'password123'

interface SeedPinnedWork {
  id: string
  title: string
  type: string
  description: string
  mediaKind: string
}
interface SeedActivity {
  id: string
  content: string
  createdAt: string
  likes: number
  comments: number
}
interface SeedExperience {
  id: string
  role: string
  production: string
  startDate: string
  endDate: string
  experienceType: string
}
interface SeedEducation {
  id: string
  institution: string
  qualification: string
  yearsAttended: string
}
interface SeedCredential {
  id: string
  title: string
  issuer: string
  year: string
}

interface SeedProfile {
  id: string
  role: 'talent' | 'hiring-manager'
  fullName: string
  email: string
  phone: string
  location: string
  headline: string
  discipline: string
  interests: string[]
  coverColor: string
  verified: boolean
  profileViews: number
  connections: number
  credits: number
  organisation?: string
  jobTitle?: string
  companyId?: string
  bio: string
  pinnedWork: SeedPinnedWork[]
  activity: SeedActivity[]
  experience: SeedExperience[]
  skills: string[]
  education: SeedEducation[]
  credentials: SeedCredential[]
}

const talentProfiles: SeedProfile[] = [
  {
    id: 't1',
    role: 'talent',
    fullName: 'Amara Okafor',
    email: 'amara.okafor@example.com',
    phone: '+44 7700 900123',
    location: 'London, UK',
    headline: 'Screen Actor & Voice Artist',
    discipline: 'Acting',
    interests: ['Drama', 'Period Pieces', 'Voice Over', 'Theatre'],
    coverColor: 'bg-plum',
    verified: true,
    profileViews: 1284,
    connections: 342,
    credits: 12,
    bio: 'Screen and stage actor trained at RADA with a focus on character-driven drama. Recently seen in independent features and regional theatre. Fluent in three accents, comfortable on camera and behind the mic.',
    pinnedWork: [
      { id: 'pw1', title: 'Salt & Ember — Showreel', type: 'Showreel', description: 'A two-minute reel spanning drama and dark comedy roles from 2023–2025.', mediaKind: 'video' },
      { id: 'pw2', title: 'The Long Corridor', type: 'Feature Film', description: 'Lead role in a psychological drama screened at three regional festivals.', mediaKind: 'video' },
      { id: 'pw3', title: 'Voice Reel — Commercial & Narration', type: 'Audio Reel', description: 'Warm, conversational narration style for advertising and documentary.', mediaKind: 'audio' },
    ],
    activity: [
      { id: 'ap1', content: 'Wrapped filming on an independent short this week — grateful for a crew that trusted the material. More soon.', createdAt: '2026-06-28T10:00:00Z', likes: 48, comments: 6 },
      { id: 'ap2', content: 'Back in the audition room after a short break. Booked two callbacks this month, feeling good about the pipeline.', createdAt: '2026-06-14T09:30:00Z', likes: 31, comments: 3 },
    ],
    experience: [
      { id: 'ex1', role: 'Lead Actor', production: 'The Long Corridor', startDate: '2025-01', endDate: '2025-04', experienceType: 'Feature Film' },
      { id: 'ex2', role: 'Supporting Actor', production: 'Harbour Lights (Theatre Royal)', startDate: '2024-06', endDate: '2024-09', experienceType: 'Theatre' },
      { id: 'ex3', role: 'Voice Artist', production: 'Northwind Insurance — National Campaign', startDate: '2024-02', endDate: '2024-02', experienceType: 'Commercial Voice Over' },
    ],
    skills: ['Method Acting', 'Stage Combat', 'Received Pronunciation', 'Improvisation', 'Voice Over', 'Cold Reading'],
    education: [{ id: 'ed1', institution: 'RADA', qualification: 'BA (Hons) Acting', yearsAttended: '2019 – 2022' }],
    credentials: [
      { id: 'cr1', title: 'Equity Membership', issuer: 'UK Equity', year: '2022' },
      { id: 'cr2', title: 'Stage Combat Certification', issuer: 'British Academy of Stage & Screen Combat', year: '2023' },
    ],
  },
  {
    id: 't2',
    role: 'talent',
    fullName: 'Kenji Watanabe',
    email: 'kenji.watanabe@example.com',
    phone: '+1 415 555 0142',
    location: 'Los Angeles, CA',
    headline: 'Cinematographer & Camera Operator',
    discipline: 'Cinematography',
    interests: ['Documentary', 'Music Videos', 'Natural Light', 'Anamorphic'],
    coverColor: 'bg-midnight',
    verified: true,
    profileViews: 956,
    connections: 218,
    credits: 27,
    bio: 'Cinematographer with a decade of experience across documentary and narrative work. Known for naturalistic lighting and a fast, low-footprint approach on location.',
    pinnedWork: [
      { id: 'pw4', title: 'Coastline — Documentary Feature', type: 'Documentary', description: 'Director of Photography for a feature documentary on coastal erosion.', mediaKind: 'video' },
      { id: 'pw5', title: 'Wilder Hearts — Music Video', type: 'Music Video', description: 'Anamorphic-shot music video for an emerging indie-folk act.', mediaKind: 'video' },
    ],
    activity: [{ id: 'ap3', content: 'Testing a new vintage anamorphic set this week ahead of a feature prep. Loving the flare character.', createdAt: '2026-06-30T15:00:00Z', likes: 62, comments: 9 }],
    experience: [
      { id: 'ex4', role: 'Director of Photography', production: 'Coastline', startDate: '2024-03', endDate: '2024-11', experienceType: 'Documentary Feature' },
      { id: 'ex5', role: 'Camera Operator', production: 'Northline Studios (Various Commercials)', startDate: '2021-01', endDate: '2023-12', experienceType: 'Commercial' },
    ],
    skills: ['Lighting Design', 'ARRI Alexa', 'Steadicam', 'Colour Grading', 'Anamorphic Lenses'],
    education: [{ id: 'ed2', institution: 'American Film Institute', qualification: 'MFA Cinematography', yearsAttended: '2016 – 2018' }],
    credentials: [{ id: 'cr3', title: 'IATSE Local 600', issuer: 'International Cinematographers Guild', year: '2019' }],
  },
  {
    id: 't3',
    role: 'talent',
    fullName: 'Priya Nair',
    email: 'priya.nair@example.com',
    phone: '+91 98200 12345',
    location: 'Mumbai, India',
    headline: 'Screenwriter & Story Editor',
    discipline: 'Writing',
    interests: ['Limited Series', 'Adaptation', 'Thriller', 'Room Writing'],
    coverColor: 'bg-luster',
    verified: false,
    profileViews: 512,
    connections: 134,
    credits: 8,
    bio: 'Screenwriter focused on limited series and psychological thrillers. Former staff writer on two streaming originals, now developing an original pitch slate.',
    pinnedWork: [{ id: 'pw6', title: 'Undertow — Pilot Script', type: 'Pilot Script', description: 'A six-part thriller pilot optioned by an independent production company.', mediaKind: 'document' }],
    activity: [{ id: 'ap4', content: 'Submitted the second draft of my pitched project deck today. Fingers crossed for the room next week.', createdAt: '2026-06-20T12:00:00Z', likes: 22, comments: 4 }],
    experience: [{ id: 'ex6', role: 'Staff Writer', production: 'Signal Fires (Season 2)', startDate: '2023-05', endDate: '2024-01', experienceType: 'Streaming Series' }],
    skills: ['Story Structure', 'Dialogue', 'Final Draft', 'Room Writing', 'Adaptation'],
    education: [{ id: 'ed3', institution: 'FTII Pune', qualification: 'PG Diploma, Screenwriting', yearsAttended: '2018 – 2020' }],
    credentials: [],
  },
  {
    id: 't4',
    role: 'talent',
    fullName: 'Diego Fuentes',
    email: 'diego.fuentes@example.com',
    phone: '+34 611 223 344',
    location: 'Madrid, Spain',
    headline: 'Voice Artist — Animation & Games',
    discipline: 'Voice Artistry',
    interests: ['Animation', 'Video Games', 'ADR', 'Character Voices'],
    coverColor: 'bg-aspire-dark',
    verified: true,
    profileViews: 730,
    connections: 190,
    credits: 34,
    bio: 'Bilingual voice artist specialising in animated character work and video game localisation. Home studio with broadcast-standard treatment.',
    pinnedWork: [{ id: 'pw7', title: 'Character Reel — Animation', type: 'Voice Reel', description: 'Range reel covering comedic, villainous and heroic archetypes.', mediaKind: 'audio' }],
    activity: [],
    experience: [{ id: 'ex7', role: 'Voice Actor', production: 'Starforged Legacy (Video Game)', startDate: '2024-09', endDate: '2025-02', experienceType: 'Video Game' }],
    skills: ['Character Voices', 'Spanish/English Bilingual', 'ADR', 'Home Studio Recording'],
    education: [],
    credentials: [{ id: 'cr4', title: 'SAG-AFTRA', issuer: 'Screen Actors Guild', year: '2021' }],
  },
  {
    id: 't5',
    role: 'talent',
    fullName: 'Naledi Dube',
    email: 'naledi.dube@example.com',
    phone: '+27 82 123 4567',
    location: 'Cape Town, South Africa',
    headline: 'Costume Designer',
    discipline: 'Costume & Wardrobe',
    interests: ['Period Drama', 'Sustainable Fashion', 'Textile Art'],
    coverColor: 'bg-plum-light',
    verified: false,
    profileViews: 341,
    connections: 97,
    credits: 6,
    bio: 'Costume designer building a practice around sustainable sourcing and locally made textiles for independent film and theatre.',
    pinnedWork: [{ id: 'pw8', title: 'Dust & Gold — Lookbook', type: 'Lookbook', description: 'Full costume lookbook for an independent period feature.', mediaKind: 'image' }],
    activity: [],
    experience: [{ id: 'ex8', role: 'Costume Designer', production: 'Dust & Gold', startDate: '2024-01', endDate: '2024-06', experienceType: 'Independent Feature' }],
    skills: ['Pattern Cutting', 'Period Research', 'Sustainable Sourcing', 'Fittings'],
    education: [{ id: 'ed4', institution: 'AFDA Cape Town', qualification: 'BA Costume Design', yearsAttended: '2017 – 2020' }],
    credentials: [],
  },
  {
    id: 't6',
    role: 'talent',
    fullName: 'Owen Marsh',
    email: 'owen.marsh@example.com',
    phone: '+44 7700 900456',
    location: 'Manchester, UK',
    headline: 'Editor & Colourist',
    discipline: 'Editing',
    interests: ['Narrative Editing', 'Colour Grading', 'Documentary'],
    coverColor: 'bg-midnight-light',
    verified: true,
    profileViews: 645,
    connections: 156,
    credits: 19,
    bio: 'Freelance editor and colourist working across narrative shorts, documentary and branded content. DaVinci Resolve certified.',
    pinnedWork: [],
    activity: [],
    experience: [{ id: 'ex9', role: 'Editor', production: 'Northline Studios (Various)', startDate: '2022-01', endDate: '2025-06', experienceType: 'Freelance' }],
    skills: ['DaVinci Resolve', 'Premiere Pro', 'Colour Grading', 'Sound Sync'],
    education: [],
    credentials: [{ id: 'cr5', title: 'DaVinci Resolve Certified Colourist', issuer: 'Blackmagic Design', year: '2023' }],
  },
]

const companies = [
  { id: 'co1', name: 'Meridian Pictures' },
  { id: 'co2', name: 'Harborline Films' },
  { id: 'co3', name: 'Sandstone Agency' },
  { id: 'co4', name: 'Northlight Animation' },
]

const hiringManagerProfiles: SeedProfile[] = [
  {
    id: 'hm1',
    role: 'hiring-manager',
    fullName: 'Sofia Bianchi',
    email: 'sofia.bianchi@meridianpictures.example',
    phone: '+39 02 1234 5678',
    location: 'Milan, Italy',
    headline: 'Casting Director, Meridian Pictures',
    discipline: 'Directing',
    interests: ['Feature Casting', 'Ensemble Drama', 'Emerging Talent'],
    coverColor: 'bg-midnight',
    verified: true,
    profileViews: 2140,
    connections: 480,
    credits: 0,
    organisation: 'Meridian Pictures',
    jobTitle: 'Head of Casting',
    companyId: 'co1',
    bio: 'Leading casting for feature and limited-series drama at Meridian Pictures. Passionate about giving emerging talent a genuine route into leading roles.',
    pinnedWork: [{ id: 'pw9', title: 'Meridian Slate 2026', type: 'Reel', description: 'A look at the productions currently in development at Meridian.', mediaKind: 'video' }],
    activity: [{ id: 'ap5', content: 'Casting is officially open for our winter feature. Looking for bold, unexpected choices — apply directly through WingXLink.', createdAt: '2026-06-29T08:00:00Z', likes: 89, comments: 14 }],
    experience: [{ id: 'ex10', role: 'Head of Casting', production: 'Meridian Pictures', startDate: '2021-01', endDate: 'Present', experienceType: 'Studio' }],
    skills: ['Casting Strategy', 'Talent Negotiation', 'Ensemble Building'],
    education: [{ id: 'ed5', institution: 'Università di Bologna', qualification: 'BA Performing Arts', yearsAttended: '2010 – 2013' }],
    credentials: [{ id: 'cr6', title: 'Casting Society of America, Associate', issuer: 'CSA', year: '2018' }],
  },
  {
    id: 'hm2',
    role: 'hiring-manager',
    fullName: 'Marcus Webb',
    email: 'marcus.webb@harborlinefilms.example',
    phone: '+1 212 555 0198',
    location: 'New York, NY',
    headline: 'Executive Producer, Harborline Films',
    discipline: 'Crew & Production',
    interests: ['Independent Film', 'Documentary', 'Co-Productions'],
    coverColor: 'bg-plum',
    verified: true,
    profileViews: 1875,
    connections: 390,
    credits: 0,
    organisation: 'Harborline Films',
    jobTitle: 'Executive Producer',
    companyId: 'co2',
    bio: 'Executive producer building a slate of independent narrative and documentary features. Actively scouting crew, cast and pitched projects worth backing.',
    pinnedWork: [],
    activity: [],
    experience: [{ id: 'ex11', role: 'Executive Producer', production: 'Harborline Films', startDate: '2019-01', endDate: 'Present', experienceType: 'Production Company' }],
    skills: ['Financing', 'Line Production', 'Distribution Strategy'],
    education: [],
    credentials: [],
  },
  {
    id: 'hm3',
    role: 'hiring-manager',
    fullName: 'Layla Haddad',
    email: 'layla.haddad@sandstoneagency.example',
    phone: '+971 50 123 4567',
    location: 'Dubai, UAE',
    headline: 'Talent Agent, Sandstone Agency',
    discipline: 'Acting',
    interests: ['Voice Talent', 'Commercial Casting', 'Regional Talent'],
    coverColor: 'bg-luster-dark',
    verified: true,
    profileViews: 1320,
    connections: 265,
    credits: 0,
    organisation: 'Sandstone Agency',
    jobTitle: 'Senior Talent Agent',
    companyId: 'co3',
    bio: 'Representing voice and on-camera talent across the Gulf region, connecting clients with regional and international commercial work.',
    pinnedWork: [],
    activity: [],
    experience: [{ id: 'ex12', role: 'Senior Talent Agent', production: 'Sandstone Agency', startDate: '2020-04', endDate: 'Present', experienceType: 'Agency' }],
    skills: ['Talent Representation', 'Contract Negotiation', 'Regional Casting'],
    education: [],
    credentials: [],
  },
  {
    id: 'hm4',
    role: 'hiring-manager',
    fullName: 'Tobias Lindqvist',
    email: 'tobias.lindqvist@northlightstudio.example',
    phone: '+46 70 123 45 67',
    location: 'Stockholm, Sweden',
    headline: 'Studio Head, Northlight Animation',
    discipline: 'Production Design',
    interests: ['Animation', 'Game Cinematics', 'Concept Art'],
    coverColor: 'bg-aspire',
    verified: false,
    profileViews: 890,
    connections: 178,
    credits: 0,
    organisation: 'Northlight Animation',
    jobTitle: 'Studio Head',
    companyId: 'co4',
    bio: 'Running a boutique animation studio producing series and game cinematics. Always looking for voice talent, riggers and concept artists.',
    pinnedWork: [],
    activity: [],
    experience: [{ id: 'ex13', role: 'Studio Head', production: 'Northlight Animation', startDate: '2018-01', endDate: 'Present', experienceType: 'Studio' }],
    skills: ['Studio Management', 'Pipeline Design', 'Art Direction'],
    education: [],
    credentials: [],
  },
  {
    id: 'hm5',
    role: 'hiring-manager',
    fullName: 'Priya Chandra',
    email: 'priya.chandra@meridianpictures.example',
    phone: '+39 02 1234 9012',
    location: 'Milan, Italy',
    headline: 'Casting Associate, Meridian Pictures',
    discipline: 'Directing',
    interests: ['Feature Casting', 'Ensemble Drama', 'Emerging Talent'],
    coverColor: 'bg-aspire-dark',
    verified: true,
    profileViews: 640,
    connections: 210,
    credits: 0,
    organisation: 'Meridian Pictures',
    jobTitle: 'Casting Associate',
    companyId: 'co1',
    bio: 'Casting associate supporting Meridian Pictures’ slate of feature and limited-series drama, working alongside the Head of Casting on shortlisting and scheduling.',
    pinnedWork: [],
    activity: [],
    experience: [{ id: 'ex14', role: 'Casting Associate', production: 'Meridian Pictures', startDate: '2023-03', endDate: 'Present', experienceType: 'Studio' }],
    skills: ['Candidate Shortlisting', 'Scheduling', 'Talent Sourcing'],
    education: [],
    credentials: [],
  },
]

const projects = [
  {
    id: 'proj1',
    title: 'Meridian Winter Feature',
    description: 'An ensemble drama following three generations of a coastal family across a single winter. Currently in pre-production with principal photography scheduled for autumn.',
    fundingRequest: null as string | null,
    attachments: [
      { name: 'treatment.pdf', url: '' },
      { name: 'lookbook.pdf', url: '' },
    ],
    creatorId: 'hm1',
    startDate: '2026-09-01',
    endDate: '2027-01-15',
    allocateCapitalEnabled: false,
    coverColor: 'bg-midnight-gradient',
  },
  {
    id: 'proj2',
    title: 'Harborline Doc Slate — "Between Tides"',
    description: 'A feature documentary following independent fishing communities adapting to changing coastlines. Seeking crew and a co-producer with regional access.',
    fundingRequest: '$45,000 gap financing',
    attachments: [{ name: 'sizzle-reel-link.txt', url: '' }],
    creatorId: 'hm2',
    startDate: '2026-08-01',
    endDate: '2027-03-01',
    allocateCapitalEnabled: true,
    coverColor: 'bg-plum-gradient',
  },
  {
    id: 'proj3',
    title: 'Northlight Cinematic Trailer — "Starforged Legacy II"',
    description: 'Cinematic trailer production for an upcoming game sequel. Needs voice cast, riggers and a concept artist to finish key art.',
    fundingRequest: null,
    attachments: [],
    creatorId: 'hm4',
    startDate: '2026-07-15',
    endDate: '2026-10-30',
    allocateCapitalEnabled: false,
    coverColor: 'bg-midnight-gradient',
  },
]

const jobs = [
  { id: 'j1', title: 'Lead Role — Coastal Drama Feature', productionType: 'Feature Film', roleDescription: 'Seeking an actor to lead an ensemble family drama spanning three generations. The role demands emotional range across quiet, dialogue-light scenes.', requirements: ['Age 40–55', 'Available for 12-week shoot', 'Based in or able to relocate to the UK'], disciplineRequirements: ['Acting'], applicationType: 'audition', auditionSkills: ['Naturalistic drama', 'Regional accent (Northern English)'], auditionRequirements: 'Submit a 90-second self-tape reading the provided sides.', openingDate: '2026-06-01', deadline: '2026-07-20', projectId: 'proj1', hiringManagerId: 'hm1', location: 'London, UK', remote: false, compensation: 'Union scale + backend points', status: 'open', createdAt: '2026-06-01T09:00:00Z' },
  { id: 'j2', title: 'Supporting Role — Estranged Sibling', productionType: 'Feature Film', roleDescription: 'A supporting role portraying the estranged adult sibling who returns for one pivotal week.', requirements: ['Age 30–45', 'Available for 4-week shoot'], disciplineRequirements: ['Acting'], applicationType: 'audition', auditionSkills: ['Dramatic monologue', 'Improvisation'], auditionRequirements: 'Submit a self-tape performing the sides plus a 30-second improvised reaction.', openingDate: '2026-06-01', deadline: '2026-07-20', projectId: 'proj1', hiringManagerId: 'hm1', location: 'London, UK', remote: false, compensation: 'Union scale', status: 'open', createdAt: '2026-06-01T09:05:00Z' },
  { id: 'j3', title: "Voice Over Artist — Animated Children's Series", productionType: 'Animated Series', roleDescription: 'Recurring character voice for a new animated series aimed at ages 6–10. Warm, expressive, comedic timing required.', requirements: ['Home studio setup', 'Available for weekly recording sessions'], disciplineRequirements: ['Voice Artistry'], applicationType: 'audition', auditionSkills: ['Character voice', 'Comedic timing'], auditionRequirements: 'Record the provided script excerpt in character and submit as audio.', openingDate: '2026-06-10', deadline: '2026-08-01', projectId: null, hiringManagerId: 'hm4', location: 'Remote', remote: true, compensation: '$450 per session', status: 'open', createdAt: '2026-06-10T09:00:00Z' },
  { id: 'j4', title: 'Documentary Camera Operator', productionType: 'Documentary Feature', roleDescription: 'Handheld and gimbal camera operator for on-location documentary shoots across coastal regions.', requirements: ['Own camera kit preferred', 'Comfortable with extended location travel'], disciplineRequirements: ['Cinematography'], applicationType: 'portfolio', auditionSkills: null, auditionRequirements: null, openingDate: '2026-06-05', deadline: '2026-07-15', projectId: 'proj2', hiringManagerId: 'hm2', location: 'Multiple (US East Coast)', remote: false, compensation: '$500/day', status: 'open', createdAt: '2026-06-05T11:00:00Z' },
  { id: 'j5', title: 'Assistant Editor — Documentary Feature', productionType: 'Documentary Feature', roleDescription: 'Support the lead editor with logging, syncing and assembling selects for a feature documentary.', requirements: ['Proficient in Premiere Pro or Resolve', 'Available part-time over 6 months'], disciplineRequirements: ['Editing'], applicationType: 'portfolio', auditionSkills: null, auditionRequirements: null, openingDate: '2026-06-05', deadline: '2026-07-25', projectId: 'proj2', hiringManagerId: 'hm2', location: 'Remote', remote: true, compensation: '$28/hr', status: 'open', createdAt: '2026-06-05T11:10:00Z' },
  { id: 'j6', title: 'Costume Designer — Independent Feature', productionType: 'Independent Feature', roleDescription: 'Lead costume designer for a low-budget period feature set in the 1970s.', requirements: ['Prior period design experience', 'Own or access to a sourcing network'], disciplineRequirements: ['Costume & Wardrobe'], applicationType: 'portfolio', auditionSkills: null, auditionRequirements: null, openingDate: '2026-06-12', deadline: '2026-08-05', projectId: null, hiringManagerId: 'hm2', location: 'Cape Town, South Africa', remote: false, compensation: '$3,200 flat rate', status: 'open', createdAt: '2026-06-12T10:00:00Z' },
  { id: 'j7', title: 'Voice Cast — Cinematic Game Trailer', productionType: 'Game Cinematic', roleDescription: 'Multiple voice roles needed for a cinematic trailer, including a commanding lead antagonist.', requirements: ['Studio-quality home recording setup', 'Fast turnaround (1 week)'], disciplineRequirements: ['Voice Artistry'], applicationType: 'audition', auditionSkills: ['Commanding delivery', 'Sci-fi tone'], auditionRequirements: 'Submit a recorded read of the provided villain monologue.', openingDate: '2026-06-15', deadline: '2026-07-10', projectId: 'proj3', hiringManagerId: 'hm4', location: 'Remote', remote: true, compensation: '$800 flat rate', status: 'open', createdAt: '2026-06-15T09:00:00Z' },
  { id: 'j8', title: 'Script Supervisor', productionType: 'Feature Film', roleDescription: 'Track continuity and scene coverage across a 6-week principal photography schedule.', requirements: ['3+ years script supervision experience', 'Familiarity with Scenechronize or similar'], disciplineRequirements: ['Crew & Production'], applicationType: 'standard', auditionSkills: null, auditionRequirements: null, openingDate: '2026-06-08', deadline: '2026-07-18', projectId: null, hiringManagerId: 'hm2', location: 'New York, NY', remote: false, compensation: '$450/day', status: 'open', createdAt: '2026-06-08T13:00:00Z' },
  { id: 'j9', title: 'Stunt Performer — Water Rescue Sequence', productionType: 'Feature Film', roleDescription: 'Stunt double for a water rescue sequence requiring open-water competency.', requirements: ['Open water certification', 'Prior stunt coordination experience preferred'], disciplineRequirements: ['Acting'], applicationType: 'audition', auditionSkills: ['Water stunts', 'Physical conditioning'], auditionRequirements: 'Submit a showreel of prior stunt or physical performance work.', openingDate: '2026-06-01', deadline: '2026-07-20', projectId: 'proj1', hiringManagerId: 'hm1', location: 'London, UK', remote: false, compensation: 'Union scale + hazard pay', status: 'open', createdAt: '2026-06-01T09:10:00Z' },
  { id: 'j10', title: 'Field Sound Recordist', productionType: 'Documentary Feature', roleDescription: 'Location sound recording for interviews and ambient capture across a multi-week shoot.', requirements: ['Own boom and lav kit', 'Available for travel'], disciplineRequirements: ['Sound Design'], applicationType: 'standard', auditionSkills: null, auditionRequirements: null, openingDate: '2026-06-05', deadline: '2026-07-25', projectId: 'proj2', hiringManagerId: 'hm2', location: 'Multiple (US East Coast)', remote: false, compensation: '$400/day', status: 'open', createdAt: '2026-06-05T11:20:00Z' },
  { id: 'j11', title: 'Production Coordinator', productionType: 'Commercial', roleDescription: 'Coordinate scheduling, logistics and vendor communication for a run of commercial shoots.', requirements: ['2+ years production office experience', 'Strong organisational skills'], disciplineRequirements: ['Crew & Production'], applicationType: 'standard', auditionSkills: null, auditionRequirements: null, openingDate: '2026-06-18', deadline: '2026-07-30', projectId: null, hiringManagerId: 'hm3', location: 'Dubai, UAE', remote: false, compensation: 'AED 12,000/month', status: 'open', createdAt: '2026-06-18T09:00:00Z' },
  { id: 'j12', title: 'Colourist — Freelance Feature', productionType: 'Independent Feature', roleDescription: 'Full grade for an independent feature, DaVinci Resolve workflow.', requirements: ['Portfolio of narrative feature grading', 'Calibrated monitor setup'], disciplineRequirements: ['Editing'], applicationType: 'portfolio', auditionSkills: null, auditionRequirements: null, openingDate: '2026-06-20', deadline: '2026-08-10', projectId: null, hiringManagerId: 'hm2', location: 'Remote', remote: true, compensation: '$6,000 flat rate', status: 'open', createdAt: '2026-06-20T10:00:00Z' },
  { id: 'j13', title: 'Concept Artist — Key Art', productionType: 'Game Cinematic', roleDescription: 'Finish key art and environment concepts for an upcoming cinematic trailer.', requirements: ['Strong portfolio in sci-fi environment design', 'Proficient in Photoshop and Procreate'], disciplineRequirements: ['Production Design'], applicationType: 'portfolio', auditionSkills: null, auditionRequirements: null, openingDate: '2026-06-15', deadline: '2026-07-10', projectId: 'proj3', hiringManagerId: 'hm4', location: 'Remote', remote: true, compensation: '$2,400 flat rate', status: 'open', createdAt: '2026-06-15T09:15:00Z' },
  { id: 'j14', title: 'Casting Assistant', productionType: 'Agency', roleDescription: 'Support the casting team with scheduling self-tapes, organising submissions and liaising with agents.', requirements: ['Detail-oriented', 'Familiarity with casting platforms'], disciplineRequirements: ['Crew & Production'], applicationType: 'standard', auditionSkills: null, auditionRequirements: null, openingDate: '2026-06-22', deadline: '2026-08-01', projectId: null, hiringManagerId: 'hm3', location: 'Dubai, UAE', remote: false, compensation: 'AED 8,000/month', status: 'open', createdAt: '2026-06-22T09:00:00Z' },
  { id: 'j15', title: 'Location Scout', productionType: 'Feature Film', roleDescription: 'Identify and secure filming locations along the coast matching the tone of the script.', requirements: ['Local knowledge of coastal UK regions', 'Valid driving licence'], disciplineRequirements: ['Crew & Production'], applicationType: 'standard', auditionSkills: null, auditionRequirements: null, openingDate: '2026-06-01', deadline: '2026-07-05', projectId: 'proj1', hiringManagerId: 'hm1', location: 'South West England', remote: false, compensation: '$350/day', status: 'open', createdAt: '2026-06-01T09:20:00Z' },
]

const pitchedProjects = [
  { id: 'pp1', title: 'Undertow', description: 'A six-part psychological thriller limited series about a coastal town unraveling after a decades-old disappearance resurfaces. Seeking a producing partner and development funding.', fundingRequest: '$120,000 development funding', attachment: { name: 'undertow-pilot-script.pdf', url: '' }, creatorId: 't3', createdAt: '2026-05-18T10:00:00Z', interestedCount: 34, fundedAmount: 8500, category: 'Limited Series' },
  { id: 'pp2', title: 'Salt & Ember', description: "A micro-budget dark comedy feature about two estranged sisters running their late father's failing seaside arcade. Full cast attached, seeking finishing funds.", fundingRequest: '$18,000 finishing funds', attachment: null as { name: string; url: string } | null, creatorId: 't1', createdAt: '2026-06-02T14:30:00Z', interestedCount: 51, fundedAmount: 6200, category: 'Feature Film' },
  { id: 'pp3', title: 'Wilder Hearts — EP', description: 'A concept music video trilogy exploring migration and belonging, shot on anamorphic 35mm across three locations. Seeking creative collaborators and partial funding.', fundingRequest: '$9,000 production budget', attachment: null as { name: string; url: string } | null, creatorId: 't2', createdAt: '2026-06-20T09:00:00Z', interestedCount: 19, fundedAmount: 1400, category: 'Music Video' },
]

const applications = [
  { id: 'app1', jobId: 'j1', talentId: 't1', status: 'Shortlisted', appliedAt: '2026-06-05T10:00:00Z', withdrawn: false },
  { id: 'app2', jobId: 'j9', talentId: 't1', status: 'Applied', appliedAt: '2026-06-18T09:00:00Z', withdrawn: false },
  { id: 'app3', jobId: 'j2', talentId: 't1', status: 'Rejected', appliedAt: '2026-06-03T08:00:00Z', withdrawn: false },
  { id: 'app4', jobId: 'j15', talentId: 't1', status: 'Call back', appliedAt: '2026-06-04T08:00:00Z', withdrawn: false },
  { id: 'app5', jobId: 'j4', talentId: 't2', status: 'Reviewing', appliedAt: '2026-06-10T11:00:00Z', withdrawn: false },
  { id: 'app6', jobId: 'j12', talentId: 't2', status: 'Call back', appliedAt: '2026-06-22T13:00:00Z', withdrawn: false },
  { id: 'app7', jobId: 'j3', talentId: 't4', status: 'Hired', appliedAt: '2026-05-20T09:00:00Z', withdrawn: false },
  { id: 'app8', jobId: 'j7', talentId: 't4', status: 'Applied', appliedAt: '2026-06-16T10:00:00Z', withdrawn: false },
  { id: 'app9', jobId: 'j6', talentId: 't5', status: 'Reviewing', appliedAt: '2026-06-13T09:00:00Z', withdrawn: false },
  { id: 'app10', jobId: 'j5', talentId: 't6', status: 'Applied', appliedAt: '2026-06-08T10:00:00Z', withdrawn: true },
  // Extra pending applicants across hm1's roles so Casting Review has a real queue to swipe through.
  { id: 'app11', jobId: 'j1', talentId: 't2', status: 'Applied', appliedAt: '2026-06-06T09:00:00Z', withdrawn: false },
  { id: 'app12', jobId: 'j1', talentId: 't3', status: 'Applied', appliedAt: '2026-06-06T10:30:00Z', withdrawn: false },
  { id: 'app13', jobId: 'j1', talentId: 't5', status: 'Applied', appliedAt: '2026-06-07T08:15:00Z', withdrawn: false },
  { id: 'app14', jobId: 'j2', talentId: 't4', status: 'Applied', appliedAt: '2026-06-06T11:00:00Z', withdrawn: false },
  { id: 'app15', jobId: 'j2', talentId: 't6', status: 'Applied', appliedAt: '2026-06-07T13:45:00Z', withdrawn: false },
  { id: 'app16', jobId: 'j9', talentId: 't3', status: 'Applied', appliedAt: '2026-06-19T09:30:00Z', withdrawn: false },
  { id: 'app17', jobId: 'j9', talentId: 't6', status: 'Applied', appliedAt: '2026-06-19T14:00:00Z', withdrawn: false },
  { id: 'app18', jobId: 'j15', talentId: 't2', status: 'Applied', appliedAt: '2026-06-05T09:00:00Z', withdrawn: false },
  { id: 'app19', jobId: 'j15', talentId: 't4', status: 'Applied', appliedAt: '2026-06-05T15:20:00Z', withdrawn: false },
]

const savedJobs = [
  { talentId: 't1', jobId: 'j11', savedAt: '2026-06-24T10:00:00Z' },
  { talentId: 't1', jobId: 'j13', savedAt: '2026-06-25T15:00:00Z' },
  { talentId: 't2', jobId: 'j10', savedAt: '2026-06-19T12:00:00Z' },
]

const pipelineCandidates = [
  { id: 'pc1', applicationId: 'app1', talentId: 't1', jobId: 'j1', stage: 'Shortlisted', updatedAt: '2026-06-25T10:00:00Z' },
  { id: 'pc2', applicationId: 'app4', talentId: 't1', jobId: 'j15', stage: 'Callback', updatedAt: '2026-06-27T14:00:00Z' },
  { id: 'pc3', applicationId: 'app6', talentId: 't2', jobId: 'j12', stage: 'Callback', updatedAt: '2026-06-28T09:00:00Z' },
  { id: 'pc4', applicationId: 'app7', talentId: 't4', jobId: 'j3', stage: 'Hired', updatedAt: '2026-06-15T09:00:00Z' },
  { id: 'pc5', applicationId: 'app9', talentId: 't5', jobId: 'j6', stage: 'Shortlisted', updatedAt: '2026-06-20T10:00:00Z' },
]

const notifications = [
  { id: 'n1', userId: 't1', type: 'application-status', title: "You've been shortlisted", message: '"Lead Role — Coastal Drama Feature" moved you to Shortlisted.', read: false, createdAt: '2026-06-25T10:00:00Z', relatedId: 'j1' },
  { id: 'n2', userId: 't1', type: 'pipeline-update', title: 'Callback scheduled', message: 'Meridian Pictures has moved you to Callback for "Location Scout".', read: false, createdAt: '2026-06-27T14:00:00Z', relatedId: 'j15' },
  { id: 'n3', userId: 't1', type: 'application-status', title: 'Application update', message: 'Your application for "Supporting Role — Estranged Sibling" was not successful this time.', read: true, createdAt: '2026-06-10T09:00:00Z', relatedId: 'j2' },
  { id: 'n4', userId: 't1', type: 'connection', title: 'New connection', message: 'Kenji Watanabe followed you back — you can now message directly.', read: true, createdAt: '2026-06-08T08:30:00Z', relatedId: 't2' },
  { id: 'n5', userId: 't1', type: 'funding', title: 'Pitched project interest', message: '3 new hiring managers expressed interest in "Salt & Ember".', read: false, createdAt: '2026-06-30T12:00:00Z', relatedId: 'pp2' },
  { id: 'n6', userId: 'hm1', type: 'application-status', title: 'New application received', message: 'Amara Okafor applied for "Lead Role — Coastal Drama Feature".', read: false, createdAt: '2026-06-05T10:00:00Z', relatedId: 'j1' },
  { id: 'n7', userId: 'hm1', type: 'message', title: 'New message', message: 'Amara Okafor sent you a message about "Location Scout".', read: false, createdAt: '2026-06-29T16:00:00Z', relatedId: 't1' },
]

const conversations = [
  { id: 'conv1', participantA: 't1', participantB: 'hm1', lastMessagePreview: 'Looking forward to the callback next week!', lastMessageAt: '2026-06-29T16:05:00Z' },
  { id: 'conv2', participantA: 't2', participantB: 'hm2', lastMessagePreview: 'Sending over the updated portfolio reel now.', lastMessageAt: '2026-06-28T11:20:00Z' },
  { id: 'conv3', participantA: 't1', participantB: 't2', lastMessagePreview: 'Great catching up at the festival last month.', lastMessageAt: '2026-06-15T09:00:00Z' },
]

const messages = [
  { id: 'm1', conversationId: 'conv1', senderId: 't1', content: 'Hi Sofia, thank you for shortlisting me for the lead role — really excited about the material.', sentAt: '2026-06-25T11:00:00Z', read: true },
  { id: 'm2', conversationId: 'conv1', senderId: 'hm1', content: "Thanks Amara, your tape stood out. We'd like to schedule a callback for next week.", sentAt: '2026-06-26T09:00:00Z', read: true },
  { id: 'm3', conversationId: 'conv1', senderId: 't1', content: 'That works well for me, happy to send over some availability.', sentAt: '2026-06-29T16:00:00Z', read: true },
  { id: 'm4', conversationId: 'conv1', senderId: 'hm1', content: 'Looking forward to the callback next week!', sentAt: '2026-06-29T16:05:00Z', read: false },
  { id: 'm5', conversationId: 'conv2', senderId: 'hm2', content: 'Your reel for the Coastline follow-up looked strong — do you have anything more recent?', sentAt: '2026-06-27T10:00:00Z', read: true },
  { id: 'm6', conversationId: 'conv2', senderId: 't2', content: 'Sending over the updated portfolio reel now.', sentAt: '2026-06-28T11:20:00Z', read: false },
  { id: 'm7', conversationId: 'conv3', senderId: 't2', content: 'Great catching up at the festival last month.', sentAt: '2026-06-15T09:00:00Z', read: true },
]

const follows = [
  ['t1', 'hm1'], ['hm1', 't1'],
  ['t2', 'hm2'], ['hm2', 't2'],
  ['t1', 't2'], ['t2', 't1'],
  ['t3', 'hm1'], ['t5', 't1'], ['t1', 't4'], ['hm3', 't4'], ['hm4', 't4'],
]

function seedProfile(p: SeedProfile) {
  db.prepare(
    `INSERT INTO profiles (id, role, full_name, email, password_hash, phone, location, headline, discipline, interests, cover_color, verified, profile_views, connections, credits, bio, skills, organisation, job_title, company_id)
     VALUES (@id, @role, @fullName, @email, @passwordHash, @phone, @location, @headline, @discipline, @interests, @coverColor, @verified, @profileViews, @connections, @credits, @bio, @skills, @organisation, @jobTitle, @companyId)`,
  ).run({
    id: p.id,
    role: p.role,
    fullName: p.fullName,
    email: p.email,
    passwordHash: hashPassword(DEMO_PASSWORD),
    phone: p.phone,
    location: p.location,
    headline: p.headline,
    discipline: p.discipline,
    interests: JSON.stringify(p.interests),
    coverColor: p.coverColor,
    verified: p.verified ? 1 : 0,
    profileViews: p.profileViews,
    connections: p.connections,
    credits: p.credits,
    bio: p.bio,
    skills: JSON.stringify(p.skills),
    organisation: p.organisation ?? null,
    jobTitle: p.jobTitle ?? null,
    companyId: p.companyId ?? null,
  })

  for (const pw of p.pinnedWork) {
    db.prepare('INSERT INTO portfolio_items (id, profile_id, title, type, description, media_kind) VALUES (?, ?, ?, ?, ?, ?)').run(pw.id, p.id, pw.title, pw.type, pw.description, pw.mediaKind)
  }
  for (const a of p.activity) {
    db.prepare('INSERT INTO activity_posts (id, author_id, content, created_at, likes, comments) VALUES (?, ?, ?, ?, ?, ?)').run(a.id, p.id, a.content, a.createdAt, a.likes, a.comments)
  }
  for (const e of p.experience) {
    db.prepare('INSERT INTO experience (id, profile_id, role, production, start_date, end_date, experience_type) VALUES (?, ?, ?, ?, ?, ?, ?)').run(e.id, p.id, e.role, e.production, e.startDate, e.endDate, e.experienceType)
  }
  for (const ed of p.education) {
    db.prepare('INSERT INTO education (id, profile_id, institution, qualification, years_attended) VALUES (?, ?, ?, ?, ?)').run(ed.id, p.id, ed.institution, ed.qualification, ed.yearsAttended)
  }
  for (const c of p.credentials) {
    db.prepare('INSERT INTO credentials (id, profile_id, title, issuer, year) VALUES (?, ?, ?, ?, ?)').run(c.id, p.id, c.title, c.issuer, c.year)
  }
}

export function seedDatabase() {
  const { count } = db.prepare('SELECT COUNT(*) as count FROM profiles').get() as { count: number }
  if (count > 0) return

  db.exec('BEGIN')
  try {
    for (const c of companies) {
      db.prepare('INSERT INTO companies (id, name) VALUES (?, ?)').run(c.id, c.name)
    }

    for (const p of [...talentProfiles, ...hiringManagerProfiles]) seedProfile(p)

    for (const proj of projects) {
      db.prepare(
        `INSERT INTO projects (id, title, description, funding_request, attachments, creator_id, start_date, end_date, allocate_capital_enabled, cover_color)
         VALUES (@id, @title, @description, @fundingRequest, @attachments, @creatorId, @startDate, @endDate, @allocateCapitalEnabled, @coverColor)`,
      ).run({
        id: proj.id,
        title: proj.title,
        description: proj.description,
        fundingRequest: proj.fundingRequest,
        attachments: JSON.stringify(proj.attachments),
        creatorId: proj.creatorId,
        startDate: proj.startDate,
        endDate: proj.endDate,
        allocateCapitalEnabled: proj.allocateCapitalEnabled ? 1 : 0,
        coverColor: proj.coverColor,
      })
    }

    const hmCompany: Record<string, string> = { hm1: 'co1', hm2: 'co2', hm3: 'co3', hm4: 'co4', hm5: 'co1' }

    for (const job of jobs) {
      db.prepare(
        `INSERT INTO jobs (id, title, production_type, role_description, requirements, discipline_requirements, application_type, audition_skills, audition_requirements, opening_date, deadline, project_id, hiring_manager_id, company_id, location, remote, compensation, status, created_at)
         VALUES (@id, @title, @productionType, @roleDescription, @requirements, @disciplineRequirements, @applicationType, @auditionSkills, @auditionRequirements, @openingDate, @deadline, @projectId, @hiringManagerId, @companyId, @location, @remote, @compensation, @status, @createdAt)`,
      ).run({
        id: job.id,
        title: job.title,
        productionType: job.productionType,
        roleDescription: job.roleDescription,
        requirements: JSON.stringify(job.requirements),
        disciplineRequirements: JSON.stringify(job.disciplineRequirements),
        applicationType: job.applicationType,
        auditionSkills: job.auditionSkills ? JSON.stringify(job.auditionSkills) : null,
        auditionRequirements: job.auditionRequirements,
        openingDate: job.openingDate,
        deadline: job.deadline,
        projectId: job.projectId,
        hiringManagerId: job.hiringManagerId,
        companyId: hmCompany[job.hiringManagerId],
        location: job.location,
        remote: job.remote ? 1 : 0,
        compensation: job.compensation,
        status: job.status,
        createdAt: job.createdAt,
      })
    }

    for (const pp of pitchedProjects) {
      db.prepare(
        `INSERT INTO pitched_projects (id, title, description, funding_request, attachment, creator_id, created_at, interested_count, funded_amount, category)
         VALUES (@id, @title, @description, @fundingRequest, @attachment, @creatorId, @createdAt, @interestedCount, @fundedAmount, @category)`,
      ).run({ ...pp, attachment: pp.attachment ? JSON.stringify(pp.attachment) : null })
    }

    for (const app of applications) {
      db.prepare(
        `INSERT INTO applications (id, job_id, talent_id, status, applied_at, withdrawn) VALUES (@id, @jobId, @talentId, @status, @appliedAt, @withdrawn)`,
      ).run({ ...app, withdrawn: app.withdrawn ? 1 : 0 })
    }

    for (const s of savedJobs) {
      db.prepare('INSERT INTO saved_jobs (talent_id, job_id, saved_at) VALUES (?, ?, ?)').run(s.talentId, s.jobId, s.savedAt)
    }

    const callbackPlus = new Set(['Callback', 'Offer', 'Hired'])
    for (const pc of pipelineCandidates) {
      db.prepare(
        `INSERT INTO pipeline_candidates (id, application_id, talent_id, job_id, stage, reached_callback, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      ).run(pc.id, pc.applicationId, pc.talentId, pc.jobId, pc.stage, callbackPlus.has(pc.stage) ? 1 : 0, pc.updatedAt)
    }

    for (const n of notifications) {
      db.prepare(
        `INSERT INTO notifications (id, user_id, type, title, message, read, created_at, related_id) VALUES (@id, @userId, @type, @title, @message, @read, @createdAt, @relatedId)`,
      ).run({ ...n, read: n.read ? 1 : 0 })
    }

    for (const c of conversations) {
      db.prepare(
        `INSERT INTO conversations (id, participant_a, participant_b, last_message_preview, last_message_at) VALUES (@id, @participantA, @participantB, @lastMessagePreview, @lastMessageAt)`,
      ).run(c)
    }

    for (const m of messages) {
      db.prepare(
        `INSERT INTO messages (id, conversation_id, sender_id, content, sent_at, read) VALUES (@id, @conversationId, @senderId, @content, @sentAt, @read)`,
      ).run({ ...m, read: m.read ? 1 : 0 })
    }

    for (const [followerId, followingId] of follows) {
      db.prepare('INSERT INTO follows (follower_id, following_id) VALUES (?, ?)').run(followerId, followingId)
    }
    db.exec('COMMIT')
  } catch (err) {
    db.exec('ROLLBACK')
    throw err
  }

  // eslint-disable-next-line no-console
  console.log(`Seeded database with demo data. Demo login password for every seed account: "${DEMO_PASSWORD}"`)
}
