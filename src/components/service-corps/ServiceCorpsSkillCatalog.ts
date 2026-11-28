import type { SkillCategoryGroup } from '../../types/serviceCorps';

export const SERVICE_CORPS_SKILL_GROUPS: SkillCategoryGroup[] = [
  {
    id: 'artisans_home_trades',
    name: 'Home Building & Hand Work',
    section: 'ARTISAN',
    regionTag: 'Urban & Rural',
    skills: [
      'Plumber',
      'Bricklayer',
      'Electrician',
      'Carpenter',
      'Painter',
      'Welder',
      'Tiler & POP Installer',
      'Roofer & Aluminum Fabricator',
      'Solar & Inverter Technician',
      'AC & Fridge Technician',
      'Generator Repair Mechanic',
      'Cleaner'
    ]
  },
  {
    id: 'artisans_auto_transport',
    name: 'Auto, Transport & Marine Craft',
    section: 'ARTISAN',
    regionTag: 'Local & Highway',
    skills: [
      'Mechanic',
      'Auto Electrician',
      'Panel Beater & Spray Painter',
      'Driver',
      'Dispatch Rider',
      'Boat & Engine Technician',
      'Vulcanizer & Wheel Alignment'
    ]
  },
  {
    id: 'artisans_rural_agri',
    name: 'Farming, Fishing & Rural Livelihoods',
    section: 'ARTISAN',
    regionTag: 'Rural & Riverine',
    skills: [
      'Farmer',
      'Fisherman',
      'Fish Pond & Aquaculture Expert',
      'Poultry & Livestock Caretaker',
      'Gardener',
      'Tractor & Farm Machine Operator',
      'Palm Oil & Crop Processor',
      'Borehole Driller'
    ]
  },
  {
    id: 'artisans_personal_care',
    name: 'Fashion, Catering & Domestic Services',
    section: 'ARTISAN',
    regionTag: 'Urban & Local',
    skills: [
      'Tailor',
      'Barber',
      'Hair Stylist & Braider',
      'Cook',
      'Caterer & Small Chops Chef',
      'Nanny & Home Caregiver',
      'Laundry & Dry Cleaner',
      'Shoemaker & Cobbler',
      'Security Guard'
    ]
  },
  {
    id: 'freelancers_digital_tech',
    name: 'Web, Software & Creative Digital',
    section: 'FREELANCER',
    regionTag: 'Local & Global Remote',
    skills: [
      'Graphic Designer',
      'Web Developer',
      'Video Editor',
      'Writer',
      'Mobile App Developer',
      'UI/UX Product Designer',
      'Social Media Manager',
      'Digital Marketer & SEO',
      'Photographer & Drone Pilot',
      'Audio & Podcast Producer'
    ]
  },
  {
    id: 'freelancers_business_global',
    name: 'Admin, Finance, Tutoring & Consulting',
    section: 'FREELANCER',
    regionTag: 'Worldwide Remote',
    skills: [
      'Virtual Assistant',
      'Accountant & Tax Consultant',
      'Data Analyst & Excel Expert',
      'Translator & Language Tutor',
      'Academic & Exam Tutor',
      'Sales & Lead Closer',
      'CV & Career Coach',
      'Legal & Business Registration Agent'
    ]
  }
];

export const ALL_DEFAULT_SKILLS: Array<{ skill: string; section: 'ARTISAN' | 'FREELANCER'; group: string; regionTag: string }> =
  SERVICE_CORPS_SKILL_GROUPS.flatMap((g) =>
    g.skills.map((skill) => ({
      skill,
      section: g.section,
      group: g.name,
      regionTag: g.regionTag
    }))
  );

export const SERVICE_CORPS_LOCATIONS_SUGGESTIONS = [
  'Warri, Delta State',
  'Asaba, Delta State',
  'Ughelli, Delta State',
  'Bonny Island, Rivers State',
  'Port Harcourt, Rivers State',
  'Lagos (Ikeja / Lekki / Mainland)',
  'Abuja (Wuse / Garki / Maitama)',
  'Benin City, Edo State',
  'Enugu, Enugu State',
  'Ibadan, Oyo State',
  'Kano, Kano State',
  'Kaduna, Kaduna State',
  'Onitsha, Anambra State',
  'Uyo, Akwa Ibom State',
  'Calabar, Cross River State',
  'Remote / Worldwide'
];
