// Sample data for the proof of concept. Names are fictional.
export type Alumnus = {
  id: number; name: string; batch: number; school: "Adama" | "Bishoftu";
  profession: string; employer: string; city: string; country: string;
  field: string; mentor: boolean; bio: string;
  contact_email?: string; linkedin?: string; facebook?: string; telegram?: string; phone?: string; // shown only to approved members
  consent: boolean; // alumnus agreed to be visible in the directory and on the map
};
export type News = { id: number; slug: string; title: string; date: string; category: string; excerpt: string; body: string };
export type Event = { id: number; title: string; date: string; location: string; kind: string; blurb: string };
export type Job = { id: number; title: string; company: string; location: string; type: string; posted_by: string; link?: string; deadline?: string | null };

export const alumni: (Omit<Alumnus, "id" | "consent"> & { consent?: boolean })[] = [
  { name: "Hawi Tolesa", batch: 2018, school: "Adama", profession: "Cardiologist", employer: "Mayo Clinic", city: "Rochester", country: "United States", field: "Medicine", mentor: true, bio: "Medical doctor and research fellow. Happy to guide students toward medicine." },
  { name: "Kenna Gemechu", batch: 2021, school: "Bishoftu", profession: "Software Engineer", employer: "Google", city: "London", country: "United Kingdom", field: "Technology", mentor: true, bio: "Distributed systems engineer. Loves helping with CS applications." },
  { name: "Dinsa Bekele", batch: 2019, school: "Adama", profession: "Civil Engineer", employer: "Ethiopian Roads Authority", city: "Addis Ababa", country: "Ethiopia", field: "Engineering", mentor: true, bio: "Highway and bridge projects across Oromia." },
  { name: "Lalise Abdisa", batch: 2023, school: "Bishoftu", profession: "Policy Analyst", employer: "World Bank", city: "Washington, DC", country: "United States", field: "Development", mentor: false, bio: "Works on education financing in East Africa." },
  { name: "Gadaa Waqjira", batch: 2017, school: "Adama", profession: "Agricultural Economist", employer: "FAO", city: "Rome", country: "Italy", field: "Agriculture", mentor: true, bio: "Smallholder value chains and food security." },
  { name: "Sinqee Dugasa", batch: 2024, school: "Bishoftu", profession: "Data Scientist", employer: "Shopify", city: "Toronto", country: "Canada", field: "Technology", mentor: true, bio: "Machine learning for commerce. Open to resume reviews." },
  { name: "Boru Chala", batch: 2020, school: "Adama", profession: "Entrepreneur", employer: "Finfinne Foods", city: "Addis Ababa", country: "Ethiopia", field: "Business", mentor: true, bio: "Founder of a food processing startup employing 60 people." },
  { name: "Mulu Fayisa", batch: 2022, school: "Bishoftu", profession: "Pediatric Nurse", employer: "Charité", city: "Berlin", country: "Germany", field: "Medicine", mentor: false, bio: "Child health advocate and nursing educator." },
  { name: "Jaldessa Iyasu", batch: 2019, school: "Adama", profession: "Lawyer", employer: "Self-employed", city: "Adama", country: "Ethiopia", field: "Law", mentor: true, bio: "Business and land law practitioner." },
  { name: "Caaltuu Hunde", batch: 2026, school: "Bishoftu", profession: "Masters Student", employer: "University of Melbourne", city: "Melbourne", country: "Australia", field: "Engineering", mentor: false, bio: "Renewable energy systems. Chevening-style scholarship holder." },
  { name: "Roobaa Kebede", batch: 2021, school: "Adama", profession: "Journalist", employer: "Freelance", city: "Nairobi", country: "Kenya", field: "Media", mentor: false, bio: "Covers East African economy and culture." },
  { name: "Ifa Guutama", batch: 2023, school: "Bishoftu", profession: "Product Designer", employer: "Spotify", city: "Stockholm", country: "Sweden", field: "Design", mentor: true, bio: "Design systems and accessible UX." },
  { name: "Abiyyaa Lemmaa", batch: 2017, school: "Adama", profession: "University Lecturer", employer: "Addis Ababa University", city: "Addis Ababa", country: "Ethiopia", field: "Education", mentor: true, bio: "Teaches physics, supervises undergraduate research." },
  { name: "Sifan Jarso", batch: 2025, school: "Bishoftu", profession: "Accountant", employer: "Deloitte", city: "Dubai", country: "United Arab Emirates", field: "Business", mentor: false, bio: "Audit and advisory." },
];


// [name, batch, school, profession, employer, city, country, field, mentor]
type Row = [string, number, "Adama" | "Bishoftu", string, string, string, string, string, boolean];
const more: Row[] = [
  ["Tolera Dabala", 2016, "Adama", "Petroleum Engineer", "Schlumberger", "Dubai", "United Arab Emirates", "Engineering", true],
  ["Bilisee Ayana", 2021, "Adama", "Pharmacist", "Mayo Clinic", "Rochester", "United States", "Medicine", false],
  ["Dhaba Nagasa", 2023, "Bishoftu", "Software Engineer", "Microsoft", "Seattle", "United States", "Technology", true],
  ["Amantii Roba", 2025, "Bishoftu", "PhD Student", "MIT", "Boston", "United States", "Technology", false],
  ["Ebba Wakjira", 2020, "Adama", "Architect", "Self-employed", "Addis Ababa", "Ethiopia", "Engineering", true],
  ["Finfinnee Dida", 2022, "Bishoftu", "Surgeon", "Black Lion Hospital", "Addis Ababa", "Ethiopia", "Medicine", true],
  ["Galmaa Urgessa", 2019, "Adama", "Diplomat", "Ministry of Foreign Affairs", "Nairobi", "Kenya", "Public Service", false],
  ["Hundee Sori", 2021, "Bishoftu", "Music Producer", "Freelance", "Amsterdam", "Netherlands", "Media", false],
  ["Ijaarsaa Tafa", 2017, "Adama", "Climate Researcher", "ETH Zurich", "Zurich", "Switzerland", "Agriculture", true],
  ["Jiituu Bonsa", 2023, "Adama", "Investment Analyst", "Standard Bank", "Johannesburg", "South Africa", "Business", false],
  ["Kuusaa Ejeta", 2024, "Bishoftu", "UX Researcher", "Atlassian", "Sydney", "Australia", "Design", false],
  ["Leensaa Hirphaa", 2019, "Bishoftu", "Midwife", "Karolinska Hospital", "Stockholm", "Sweden", "Medicine", true],
  ["Mootii Kumsa", 2017, "Adama", "Professor of Economics", "University of Oslo", "Oslo", "Norway", "Education", true],
  ["Nafyad Qana'a", 2026, "Adama", "Undergraduate", "Tsinghua University", "Beijing", "China", "Engineering", false],
  ["Obsaa Mamo", 2021, "Bishoftu", "Cloud Architect", "Amazon Web Services", "Atlanta", "United States", "Technology", true],
  ["Qabsoo Tufaa", 2018, "Adama", "Public Health Specialist", "WHO", "Paris", "France", "Development", true],
  ["Rabbirraa Gudina", 2023, "Adama", "Civil Servant", "Oromia Regional Government", "Adama", "Ethiopia", "Public Service", false],
  ["Safuu Lencho", 2020, "Bishoftu", "Teacher", "ODA Special Boarding School", "Bishoftu", "Ethiopia", "Education", true],
  ["Tarreessaa Gari", 2022, "Adama", "Mechanical Engineer", "Siemens", "Vienna", "Austria", "Engineering", false],
  ["Ujulu Bayyana", 2025, "Bishoftu", "Master's Student", "University of Toronto", "Toronto", "Canada", "Technology", false],
  ["Waaqgaarii Dhugasa", 2015, "Adama", "Physician", "Cleveland Clinic", "Minneapolis", "United States", "Medicine", true],
  ["Xaafii Oljira", 2021, "Adama", "Lawyer", "Hawassa Legal Aid", "Hawassa", "Ethiopia", "Law", false],
  ["Yaadataa Gonfa", 2023, "Bishoftu", "Agronomist", "Jimma University", "Jimma", "Ethiopia", "Agriculture", true],
  ["Zeritu Kitila", 2024, "Adama", "Financial Analyst", "Citi", "London", "United Kingdom", "Business", false],
  ["Aadaa Beenyaa", 2019, "Bishoftu", "Photographer", "Reuters", "Nairobi", "Kenya", "Media", false],
  ["Bantii Hayilu", 2026, "Bishoftu", "Undergraduate", "National University of Singapore", "Singapore", "Singapore", "Technology", false],
  ["Caalaa Fufa", 2018, "Adama", "Telecom Engineer", "Ethio Telecom", "Addis Ababa", "Ethiopia", "Technology", true],
  ["Dureettii Ibsaa", 2021, "Adama", "Nurse Practitioner", "Mass General Hospital", "Boston", "United States", "Medicine", false],
  ["Eebbisaa Leggese", 2019, "Bishoftu", "Entrepreneur", "Oromia Coffee Exports", "Addis Ababa", "Ethiopia", "Business", true],
  ["Faayyisaa Daraje", 2023, "Adama", "Data Engineer", "Spotify", "Stockholm", "Sweden", "Technology", false],
  ["Guutuu Mekonnen", 2022, "Bishoftu", "Urban Planner", "UN-Habitat", "Nairobi", "Kenya", "Development", true],
];
for (const [name, batch, school, profession, employer, city, country, field, mentor] of more)
  alumni.push({ name, batch, school, profession, employer, city, country, field, mentor, bio: `${profession} at ${employer}. Class of ${batch}.` });

// A few alumni have not opted in: they exist in the records but never appear publicly.
const notVisible = new Set(["Roobaa Kebede", "Sifan Jarso", "Mulu Fayisa", "Hundee Sori"]);
for (const a of alumni) a.consent = !notVisible.has(a.name);

export const news: Omit<News, "id">[] = [
  {
    slug: "alumni-network-launches", title: "The ODASBS alumni network is live", date: "2026-12-15", category: "Announcement",
    excerpt: "A home for 1,500 graduates of ODA Special Boarding School, from Adama to Toronto.",
    body: "After months of planning, the ODASBS alumni network is open. Graduates of Grades 9 to 12 can now register, choose whether to appear in the directory and on the world map, and connect with classmates across the globe.\n\nThe network is run by volunteers from the alumni committee together with the Oromia Development Association. Every profile is verified, and nobody appears on the map without opting in.",
  },
  {
    slug: "global-reunion-2027", title: "Global reunion set for February 2027", date: "2026-12-10", category: "Events",
    excerpt: "Alumni from every batch will gather in Adama, with a live stream for those abroad.",
    body: "The first Global Alumni Reunion takes place on 20 February 2027 in Adama. The programme includes a dinner, a tour of the campus and conversations with current students.\n\nDiaspora alumni can join online. Registration opens on the events page.",
  },
  {
    slug: "back-to-school-volunteers", title: "Volunteers needed for Back to School Day", date: "2026-12-04", category: "Volunteering",
    excerpt: "Spend a day with Grade 11 and 12 students and help them plan their university applications.",
    body: "Current students told us what they want most: honest advice from people who recently sat in the same classrooms. Back to School Day pairs alumni with small groups of students for application workshops and career conversations.\n\nYou can volunteer in person at the Bishoftu campus or by video call from anywhere.",
  },
  {
    slug: "alumni-spotlight-medicine", title: "Spotlight: ODASBS graduates in medicine", date: "2026-11-27", category: "Spotlight",
    excerpt: "From Addis Ababa to Rochester, six alumni share how boarding school shaped their path.",
    body: "Discipline, study groups and teachers who pushed hard: the same themes came up in every conversation. Our alumni in medicine now work across four countries and many are open to mentoring students who want to follow the same path.\n\nFind them in the directory by filtering for the Medicine field and the mentor option.",
  },
  {
    slug: "class-reps-wanted", title: "Class representatives wanted", date: "2026-11-18", category: "Community",
    excerpt: "Each graduating year needs a class rep to keep classmates connected.",
    body: "Class representatives help classmates find each other, share news and organise local meetups. It takes about an hour a month. If you would like to represent your year, register and tick the volunteer option.",
  },
];

export const events: Omit<Event, "id">[] = [
  { title: "Global Alumni Reunion", date: "2027-02-20", location: "Adama + Online", kind: "Reunion", blurb: "Our founding gathering: dinner, awards for outstanding graduates and a live stream for diaspora." },
  { title: "Career Night: Technology", date: "2027-01-24", location: "Online", kind: "Career", blurb: "Alumni in tech talk through how they got there and answer student questions." },
  { title: "Back to School Day", date: "2027-03-14", location: "Bishoftu Campus", kind: "Service", blurb: "Alumni visit the school to mentor Grade 11 and 12 students on university applications." },
  { title: "Diaspora Meetup: Europe", date: "2027-04-03", location: "Berlin", kind: "Meetup", blurb: "Informal meetup for alumni across Europe." },
];

export const jobs: Omit<Job, "id">[] = [
  { title: "Junior Data Analyst", company: "Finfinne Foods", location: "Addis Ababa", type: "Job", posted_by: "Boru Chala" },
  { title: "Graduate Engineer Trainee", company: "Ethiopian Roads Authority", location: "Adama", type: "Fellowship", posted_by: "Dinsa Bekele" },
  { title: "Frontend Developer (Remote)", company: "Shopify", location: "Remote", type: "Job", posted_by: "Sinqee Dugasa" },
  { title: "Research Assistant", company: "Addis Ababa University", location: "Addis Ababa", type: "Internship", posted_by: "Abiyyaa Lemmaa" },
  { title: "Undergraduate Scholarship for ODASBS Graduates", company: "ODASBS Alumni Committee", location: "Open to all campuses", type: "Scholarship", posted_by: "Alumni committee", deadline: "2027-03-31" },
];
