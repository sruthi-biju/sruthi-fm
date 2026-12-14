import { site } from './index'

export interface Story {
  /** Permanent ID, shared by the profile post and its shop on the walk. */
  id: string
  when: string
  title: string
  caption: string
  tag: string
  image: string
  /** true for a real photo, false for an illustration. */
  photo: boolean
  alt: string
  shop?: { name: string; slot: number }
  link?: { label: string; href: string }
  /** CSS object-position for the square grid crop. */
  focus?: string
}

const T = Object.fromEntries(site.timeline.map((t) => [t.label, t]))
const from = (label: string) => ({ when: T[label].when, title: T[label].label, caption: T[label].detail })

/** Newest first, like a feed. Shops run in walking order (slot 0 is the first shop on the street). */
export const stories: Story[] = [
  { id: 'ai-engineering', ...from('AI engineering'), tag: 'AI lab', image: '/art/sruthi-photo.webp?v=2', photo: true, alt: 'Sruthi smiling beside a glowing AI Lab sign', shop: { name: 'AI Arcade', slot: 7 }, link: { label: 'See the tech work', href: '/tech' } },
  { id: 'joining-tcs', ...from('Joining TCS'), tag: 'First day', image: '/lane/first-day.webp', photo: false, alt: 'Illustration of Sruthi holding up a new office badge in a bright lobby', shop: { name: 'First Fit', slot: 6 } },
  { id: 'graduation', ...from('Graduation'), tag: 'Grad', image: '/lane/graduation.webp', photo: false, alt: 'Illustration of Sruthi in a graduation gown and cap holding a scroll at sunset', shop: { name: 'Photo Studio', slot: 5 } },
  { id: 'drdo-cair', ...from('DRDO CAIR'), tag: 'Bengaluru', image: '/lane/sim-lab.webp', photo: false, alt: 'Illustration of Sruthi at a desk of screens showing swarms of moving points', shop: { name: 'Travel Desk', slot: 4 } },
  { id: 'design-leadership', ...from('Design leadership'), tag: 'Design', image: '/lane/design.webp', photo: false, alt: 'Illustration of Sruthi drawing a sunset backwater scene on a tablet', shop: { name: 'Print House', slot: 3 }, link: { label: 'See the branding work', href: '/branding' } },
  { id: 'humanoid-face', ...from('A face that responds'), tag: 'Robots', image: '/lane/robot.webp', photo: false, alt: 'Illustration of Sruthi resting her chin on her hands beside a white robot head', shop: { name: 'Robot Repair', slot: 2 }, link: { label: 'Open the robot project', href: '/tech/humanoid-robot' } },
  { id: 'community', ...from('Community work'), tag: 'IEEE', image: '/lane/community.webp', photo: false, alt: 'Illustration of Sruthi speaking into a microphone on a lit stage', shop: { name: 'Chaya Club', slot: 1 } },
  { id: 'asiet', ...from('Robotics at ASIET'), tag: 'College', image: '/lane/circuit.webp', photo: false, alt: 'Illustration of Sruthi soldering LEDs on a breadboard', shop: { name: 'Circuit Shop', slot: 0 } },
  { id: 'after-hours', when: 'Kochi · 88.4 FM', title: 'After hours', caption: 'If my portfolio had a window, this would be the view. A rooftop, a mic and the lights across the water. Welcome to my corner of Kochi.', tag: 'On air', image: '/lane/rooftop.webp', photo: false, alt: 'Illustration of Sruthi at a rooftop radio desk at night, with Chinese fishing nets across the water' },
]

export const shops = stories.filter((s) => s.shop).sort((a, b) => a.shop!.slot - b.shop!.slot)
export const findStory = (id?: string | null) => stories.find((s) => s.id === id)

/** Real photos Sruthi shared. They only appear in the profile grid; the timeline and the walk keep the illustrations. */
export const photoPosts: Story[] = [
  { id: 'joined-tcs', when: T['Joining TCS'].when, title: 'Joined TCS', caption: 'I joined Tata Consultancy Services as a Systems Engineer on 23 July 2026. My role is now AI Engineer.', tag: 'TCS', image: '/photos/tcs.webp', photo: true, alt: 'Sruthi in a red kurta standing beside the Tata Consultancy Services sign on a sunny day', focus: '80% 70%' },
  { id: 'graduation-day', when: T['Graduation'].when, title: 'Graduation day', caption: 'Robotics and Automation, 2022 to 2026 batch, Adi Shankara Institute of Engineering and Technology.', tag: 'Grad', image: '/photos/graduation.webp', photo: true, alt: 'Sruthi in a red and gold turban giving a thumbs up and holding a congratulations memento', focus: 'center 30%' },
  { id: 'akrasc-team', when: 'Jan 2026', title: 'AKRASC 2025 wrap-up', caption: 'With the student leadership team of IEEE RAS Kerala Chapter at the grand wrap-up of the All Kerala Robotics and Automation Society Conclave.', tag: 'IEEE RAS', image: '/photos/akrasc.webp', photo: true, alt: 'Sruthi sitting on a stage with nine teammates, each holding a rose, under two AKRASC 2025 screens' },
  { id: 'drdo-interns', when: T['DRDO CAIR'].when, title: 'Internship days at DRDO CAIR', caption: 'Six months in Bengaluru with my fellow interns.', tag: 'Bengaluru', image: '/photos/drdo.webp', photo: true, alt: 'Sruthi with three fellow interns wearing CAIR intern lanyards' },
  { id: 'robot-lab', when: 'Robotics lab', title: 'Robotics lab days', caption: 'In the lab with a robot head, all eyes and wires.', tag: 'Robots', image: '/photos/robot-lab.webp', photo: true, alt: 'Sruthi smiling in a lab, holding an animatronic robot head with exposed servos and wiring', focus: 'center 25%' },
  { id: 'hack-club-talk', when: 'Hack Club', title: 'Speaker at a Hack Club event', caption: 'Speaking at a Hack Club event.', tag: 'Hack Club', image: '/photos/hack-club.webp', photo: true, alt: 'Sruthi smiling in a computer lab full of students', focus: '60% center' },
  { id: 'makeathon', when: T['Community work'].when, title: 'Assistive Technology Makeathon', caption: 'Volunteering at the Assistive Technology Makeathon by IEEE RAS Kerala Chapter.', tag: 'IEEE', image: '/photos/makeathon.webp', photo: true, alt: 'Sruthi with four others in front of an Assistive Technology Makeathon banner' },
]

/** The profile grid: real photos only, newest first. The illustrations stay on the Memory Lane walk. */
export const posts: Story[] = [stories[0], ...photoPosts]
