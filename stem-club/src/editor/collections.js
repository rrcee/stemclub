import { projects } from '../data/projects.js';
import { achievements } from '../data/achievements.js';
import { stemAreas } from '../data/stemData.js';

// Only the confirmed past event from the existing milestone archive is seeded.
const recentEvents = [{
  id: 'logo-design-competition',
  title: 'Logo Design Competition',
  category: 'Competition',
  description: achievements[0].description,
  date: '',
  location: 'Greets Public School',
  photos: []
}];

export const defaults = { projects, achievements, stemAreas, recentEvents };
export const schemas = {
  projects: {
    label: 'Projects', fields: {
      title: 'text', category: 'text', status: 'text', summary: 'long',
      description: 'long', problem: 'long', solution: 'long', technologies: 'lines',
      howItWorks: 'lines', results: 'lines', futureImprovements: 'lines', image: 'image'
    },
    make: () => ({ id: crypto.randomUUID(), color: '#2596be', title: 'New project', category: 'Robotics', status: 'In Progress', summary: '', description: '', problem: '', solution: '', technologies: [], howItWorks: [], results: [], futureImprovements: [], image: null })
  },
  achievements: {
    label: 'Achievements', fields: { title: 'text', category: 'text', description: 'long', date: 'date', image: 'image' },
    make: () => ({ id: crypto.randomUUID(), title: 'New achievement', category: 'Awards', description: '', date: '', icon: 'Zap', color: '#2596be', image: null })
  },
  stemAreas: {
    label: 'STEM areas', fields: { title: 'text', description: 'long', details: 'long', image: 'image' },
    make: () => ({ id: crypto.randomUUID(), title: 'New STEM area', description: '', details: '', icon: 'Cpu', color: '#2596be', image: null })
  },
  recentEvents: {
    label: 'Recent events', fields: { title: 'text', category: 'text', date: 'date', location: 'text', description: 'long', photos: 'photos' },
    make: () => ({ id: crypto.randomUUID(), title: 'New event', category: 'Workshop', date: '', location: '', description: '', photos: [] })
  }
};
export const emptyContent = () => ({ revision: 0, text: {}, images: {}, collections: {} });
